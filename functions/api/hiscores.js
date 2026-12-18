/**
 * Cloudflare Pages Function: /api/hiscores?rsn=<name>&mode=main|ironman|hcim|uim
 * Proxies official Jagex OSRS Hiscores JSON API cleanly with zero CORS issues
 * and 5-minute edge caching.
 */
const MODE_ENDPOINTS = {
  main: "https://secure.runescape.com/m=hiscore_oldschool/index_lite.json",
  ironman: "https://secure.runescape.com/m=hiscore_oldschool_ironman/index_lite.json",
  hcim: "https://secure.runescape.com/m=hiscore_oldschool_hardcore_ironman/index_lite.json",
  uim: "https://secure.runescape.com/m=hiscore_oldschool_ultimate/index_lite.json",
};

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const rsn = (url.searchParams.get("rsn") || "").trim();
  const mode = (url.searchParams.get("mode") || "main").toLowerCase();

  if (!rsn || rsn.length > 16) {
    return new Response(JSON.stringify({ error: "Please enter a valid OSRS username (1-16 chars)." }), {
      status: 400,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
    });
  }

  const base = MODE_ENDPOINTS[mode] || MODE_ENDPOINTS.main;
  const target = `${base}?player=${encodeURIComponent(rsn)}`;

  try {
    const resp = await fetch(target, {
      headers: { "User-Agent": "OSRSNextUpgrade/1.0" },
      cf: { cacheTtl: 300, cacheEverything: true },
    });
    if (resp.status === 404) {
      return new Response(JSON.stringify({ error: `Player "${rsn}" not found on OSRS ${mode} Hiscores.` }), {
        status: 404,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      });
    }
    if (!resp.ok) {
      return new Response(JSON.stringify({ error: `Jagex Hiscores returned HTTP ${resp.status}` }), {
        status: 502,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      });
    }
    const data = await resp.json();
    return new Response(JSON.stringify({ rsn, mode, ...data }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=300",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: "Failed to reach Jagex Hiscores: " + err.message }), {
      status: 502,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
    });
  }
}
