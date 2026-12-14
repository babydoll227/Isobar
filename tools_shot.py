import asyncio,json,time,sys
from playwright.async_api import async_playwright
now=int(time.time()*1000)
J=[{"t":now-86400000*1,"p":1019.4,"k":"rising","f":2,"g":"Hike","n":"Clear and calm, legs felt great."},
   {"t":now-86400000*2,"p":1016.8,"k":"steady","f":1,"g":"Fishing","n":"Two rainbows before noon."},
   {"t":now-86400000*3,"p":1008.2,"k":"falling","f":0,"g":"Slept badly","n":"Wind picked up after dark."},
   {"t":now-86400000*4,"p":1021.0,"k":"rising","f":2,"g":"Outdoors","n":"Bright morning walk."},
   {"t":now-86400000*5,"p":1012.3,"k":"falling","f":1,"g":"Run","n":"Heavy air, slower pace."}]
ST={"places":[{"name":"Denver, Colorado","lat":39.74,"lon":-104.99}],"cur":0,"unit":"inHg","alt":"ft","thr":2,"lead":3,"qs":22,"qe":7,"j":J,"notif":True}
async def main(out,w,h,dpr,tabs):
    async with async_playwright() as p:
        b=await p.chromium.launch()
        c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr)
        await c.add_init_script(f"localStorage.isobar={json.dumps(json.dumps(ST))};")
        import math,datetime
        def series(n0,hours,phase=0,base=1015):
            st=datetime.datetime.utcnow().replace(minute=0,second=0,microsecond=0)-datetime.timedelta(hours=n0)
            t=[(st+datetime.timedelta(hours=i)).strftime('%Y-%m-%dT%H:%M') for i in range(hours)]
            v=[round(base+7*math.sin((i+phase)/38)+3*math.sin((i+phase)/9)+1.2*math.sin(i/3.1),1) for i in range(hours)]
            return t,v
        async def fc(route):
            u=route.request.url
            if 'latitude=' in u and ',' in u.split('latitude=')[1].split('&')[0]:
                out=[]
                for k in range(49):
                    i,j=divmod(k,7); t,v=series(1,49,phase=i*6+j*3,base=1012+ (3-abs(i-2))*2 - j*0.8); out.append({'hourly':{'time':t,'pressure_msl':v}})
                return await route.fulfill(json=out,headers={'access-control-allow-origin':'*'})
            t,v=series(92*24,102*24)
            return await route.fulfill(json={'elevation':1609,'hourly':{'time':t,'pressure_msl':v,'surface_pressure':[round(x-180.5,1) for x in v]}},headers={'access-control-allow-origin':'*'})
        await c.route('https://api.open-meteo.com/**',fc)
        pg=await c.new_page(); pg.on('console',lambda m:print('console',m.text)); pg.on('pageerror',lambda e:print('ERR',e))
        await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(4000)
        for t in tabs:
            if t=='alt':
                await pg.evaluate("tab='a';sess={on:false,t0:Date.now()-48*60000,s:Array.from({length:60},(_,i)=>[Date.now()-(60-i)*48000,1609+80*Math.sin(i/9)+i*2.6])};render()")
            elif t=='m': await pg.evaluate("go('m')"); await pg.wait_for_timeout(4000)
            else: await pg.evaluate(f"rng='7D';go('{t}')")
            await pg.wait_for_timeout(800)
            await pg.screenshot(path=f'{out}/raw-{t}.png')
        await b.close()
asyncio.run(main(sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4]),sys.argv[5].split(',')))
