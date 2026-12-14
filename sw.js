const C='isobar-v6',DATA='isobar-data',A=['./','index.html','config.js','account.html','delete-account.html','manifest.webmanifest','icon.svg','privacy.html','support.html','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(A)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==DATA).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// App files: network first, offline from cache. Pressure data: network first, last good copy when offline.
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  if(/(^|\.)(supabase\.co|stripe\.com|stripe\.network)$/.test(u.hostname))return; // accounts and payments: never cached
  if(u.origin===location.origin){e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))));return}
  if(u.hostname.endsWith('open-meteo.com')){e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(DATA).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request)))}});
// Background check (installed app on Android Chrome/Edge/Windows): looks for a big pressure swing and alerts.
async function cfg(){const r=await caches.open(DATA).then(c=>c.match('/__isobar_cfg'));return r?r.json():null}
async function check(){const s=await cfg();if(!s||!s.notif||!s.lat)return;
  const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${s.lat}&longitude=${s.lon}&hourly=pressure_msl&forecast_days=2&timezone=GMT`);if(!r.ok)return;
  const j=await r.json(),t=j.hourly.time.map(x=>Date.parse(x+':00Z')),m=j.hourly.pressure_msl,now=Date.now(),i=t.findIndex(x=>x>=now);if(i<0)return;
  const end=Math.min(m.length-1,i+(s.lead||3)),d=m[end]-m[i],h=new Date().getHours(),q=s.qs>s.qe?(h>=s.qs||h<s.qe):(h>=s.qs&&h<s.qe);
  if(Math.abs(d)<(s.thrHpa||6.8)||q)return;if(s.last&&now-s.last<6*36e5)return;
  s.last=now;await caches.open(DATA).then(c=>c.put('/__isobar_cfg',new Response(JSON.stringify(s))));
  return self.registration.showNotification(d<0?'Pressure drop ahead':'Pressure rise ahead',{body:`${d>0?'+':''}${d.toFixed(1)} hPa in the next ${s.lead||3} h · ${s.name||''}`,icon:'icons/icon-192.png',tag:'isobar-swing'})}
self.addEventListener('periodicsync',e=>{if(e.tag==='isobar-check')e.waitUntil(check())});
self.addEventListener('sync',e=>{if(e.tag==='isobar-check')e.waitUntil(check())});
self.addEventListener('message',e=>{if(e.data==='check')e.waitUntil(check())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(w=>w.length?w[0].focus():clients.openWindow('./')))});
