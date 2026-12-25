// Netlify Serverless Function: CoinMetrics Community API v4 Proxy + Daily Cache
// Solves browser CORS and caches responses to keep the app instant & 100% free.

const ALLOWED_ASSETS = new Set([
  "btc", "eth", "xrp", "doge", "ada", "ltc", "link", "bch", "etc", "xlm",
  "algo", "aave", "uni", "qnt", "icp", "ldo", "dash", "zec", "comp", "crv",
  "snx", "sushi", "bat", "mana", "1inch", "bal", "dcr", "dgb", "gnt", "knc",
  "lpt", "omg", "ren", "uma", "wbtc", "xvg", "yfi", "zrx", "paxg", "xaut"
]);

exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
    // Cache at Netlify CDN edge for 4 hours (daily metric updates once/day)
    "Cache-Control": "public, s-maxage=14400, max-age=1800"
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  const rawAsset = (event.queryStringParameters?.asset || "btc").toLowerCase().trim();
  const asset = ALLOWED_ASSETS.has(rawAsset) ? rawAsset : "btc";
  const startTime = event.queryStringParameters?.start_time || "2015-01-01";

  try {
    // Paginate through CoinMetrics Community API v4 to fetch full daily history
    let allRows = [];
    let url = `https://community-api.coinmetrics.io/v4/timeseries/asset-metrics?assets=${asset}&metrics=CapMrktCurUSD,CapMVRVCur,PriceUSD&frequency=1d&start_time=${encodeURIComponent(startTime)}&page_size=10000`;
    let pages = 0;

    while (url && pages < 5) {
      const resp = await fetch(url, {
        headers: {
          "Accept": "application/json",
          "User-Agent": "VickyGrewalRebalanceStrategy/1.0"
        }
      });
      if (!resp.ok) {
        const errText = await resp.text();
        return {
          statusCode: resp.status,
          headers,
          body: JSON.stringify({ error: `CoinMetrics HTTP ${resp.status}`, details: errText.slice(0, 200) })
        };
      }
      const json = await resp.json();
      if (Array.isArray(json.data)) {
        for (const r of json.data) {
          const mcap = parseFloat(r.CapMrktCurUSD);
          const mvrv = parseFloat(r.CapMVRVCur);
          const price = parseFloat(r.PriceUSD);
          if (Number.isFinite(mcap) && mcap > 0 && Number.isFinite(mvrv) && mvrv > 0 && Number.isFinite(price) && price > 0) {
            allRows.push({
              t: r.time.slice(0, 10),
              p: price,
              m: mvrv,
              c: mcap
            });
          }
        }
      }
      url = json.next_page_url || null;
      pages += 1;
    }

    // Fetch free live USD -> INR FX rate (non-blocking fallback)
    let usdInr = 85.0;
    try {
      const fxResp = await fetch("https://open.er-api.com/v6/latest/USD");
      if (fxResp.ok) {
        const fxJson = await fxResp.json();
        if (fxJson?.rates?.INR && Number.isFinite(fxJson.rates.INR)) {
          usdInr = fxJson.rates.INR;
        }
      }
    } catch (_) {
      // Keep default fallback FX rate silently
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        asset: asset.toUpperCase(),
        usd_inr: usdInr,
        count: allRows.length,
        updated_at: new Date().toISOString(),
        data: allRows
      })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "Serverless fetch failed", message: String(err.message || err) })
    };
  }
};
