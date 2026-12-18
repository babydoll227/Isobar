// Isobar weather proxy. Forecast: MET Norway Locationforecast 2.0 (CC BY 4.0, commercial use allowed with credit).
// City search runs on the device (Photon by komoot), since geocoders block cloud servers.
// Requests are cached in memory and by browsers, identify Isobar to the providers, and keep users' IPs away from them.
const UA = "Isobar/1.2 (+https://isobar-9bu.pages.dev; gwynnllc@proton.me)";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Allow-Headers": "*" };
const mem = new Map<string, { exp: number; body: unknown }>();

function out(body: unknown, maxAge = 900, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": `public, max-age=${maxAge}` } });
}

async function met(lat: number, lon: number) {
  const la = lat.toFixed(2), lo = lon.toFixed(2), key = `met:${la},${lo}`, hit = mem.get(key);
  if (hit && hit.exp > Date.now()) return hit.body as { el: number; t: number[]; m: number[] };
  const r = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${la}&lon=${lo}`, { headers: { "User-Agent": UA, "Accept-Encoding": "gzip" } });
  if (!r.ok) throw new Error("met " + r.status);
  const j = await r.json();
  const pts = (j.properties?.timeseries || []).map((x: any) => [Date.parse(x.time), x.data?.instant?.details?.air_pressure_at_sea_level])
    .filter((p: any) => typeof p[1] === "number");
  // Hourly series: MET gives hourly steps for about 2.5 days, then 6-hourly; fill the gaps linearly.
  const t: number[] = [], m: number[] = [];
  for (let i = 0; i < pts.length; i++) {
    const [a, va] = pts[i];
    t.push(a); m.push(+va.toFixed(1));
    if (i + 1 < pts.length) {
      const [b, vb] = pts[i + 1];
      for (let h = a + 36e5; h < b; h += 36e5) { t.push(h); m.push(+(va + (vb - va) * (h - a) / (b - a)).toFixed(1)); }
    }
  }
  const body = { el: j.geometry?.coordinates?.[2] ?? 0, t, m };
  const exp = Date.parse(r.headers.get("expires") || "") || Date.now() + 30 * 6e4;
  mem.set(key, { exp: Math.max(exp, Date.now() + 15 * 6e4), body });
  if (mem.size > 5000) mem.clear();
  return body;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  const u = new URL(req.url), p = u.searchParams;
  try {
    const lat = +p.get("lat")!, lon = +p.get("lon")!;
    if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return out({ error: "lat/lon required" }, 0, 400);
    if (p.get("map")) {
      // 7x7 grid, about 900 km across, next 49 hours.
      const grid: [number, number][] = [];
      for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) grid.push([+(lat + 4 - i * 4 / 3).toFixed(1), +(lon - 5 + j * 5 / 3).toFixed(1)]);
      const all = [];
      for (let k = 0; k < grid.length; k += 7) all.push(...await Promise.all(grid.slice(k, k + 7).map(([a, b]) => met(Math.max(-89.9, Math.min(89.9, a)), ((b + 540) % 360) - 180))));
      const now = Date.now() - 36e5, t0 = all[0].t.findIndex((x) => x >= now), t = all[0].t.slice(t0, t0 + 49);
      const v = all.map((s) => t.map((h) => { const i = s.t.indexOf(h); return i >= 0 ? s.m[i] : s.m[0]; }));
      return out({ t, v }, 1800);
    }
    return out(await met(lat, lon), 900);
  } catch (e) {
    return out({ error: String(e) }, 0, 502);
  }
});
