import asyncio,base64,sys,os
from playwright.async_api import async_playwright
CAP={'p':('Pressure,','live where you are.'),'f':('See pressure','10 days ahead.'),'l':('Alerts hours','before the swing.'),'m':('Highs and lows','all around you.'),'alt':('Every climb,','measured.'),'j':('Learn how pressure','shapes your days.')}
ORDER=['p','f','l','m','alt','j']
def b64(p): return 'data:image/png;base64,'+base64.b64encode(open(p,'rb').read()).decode()
CSS="""body{margin:0;background:linear-gradient(180deg,#FBFBFD 0%,#EEF3F7 60%,#DCE8F0 100%);font-family:-apple-system,'Inter','DejaVu Sans',sans-serif;color:#1D1D1F;overflow:hidden}
h1{font-weight:700;letter-spacing:-.035em;margin:0;line-height:1.04}h1 span{color:#007AA3;display:block}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        async def shot(html,w,h,out):
            pg=await b.new_page(viewport={'width':w,'height':h}); await pg.set_content(html); await pg.wait_for_timeout(300); await pg.screenshot(path=out); await pg.close()
        os.makedirs('store-assets/apple-6.9in',exist_ok=True);os.makedirs('store-assets/google-play',exist_ok=True);os.makedirs('store-assets/microsoft',exist_ok=True)
        for i,k in enumerate(ORDER,1):
            a,c=CAP[k]
            html=f"<style>{CSS}</style><div style='text-align:center;padding-top:210px'><h1 style='font-size:100px'>{a}<span>{c}</span></h1></div><img src='{b64(f'/tmp/shots/raw-{k}.png')}' style='position:absolute;left:175px;top:640px;width:940px;border-radius:90px;border:14px solid #1D1D1F;box-shadow:0 40px 100px rgba(0,40,70,.25)'>"
            await shot(html,1290,2796,f'store-assets/apple-6.9in/{i:02d}-{k}.png')
            html=f"<style>{CSS}</style><div style='text-align:center;padding-top:110px'><h1 style='font-size:76px'>{a}<span>{c}</span></h1></div><img src='{b64(f'/tmp/shotsA/raw-{k}.png')}' style='position:absolute;left:190px;top:400px;width:700px;border-radius:60px;border:10px solid #1D1D1F;box-shadow:0 30px 80px rgba(0,40,70,.22)'>"
            await shot(html,1080,1920,f'store-assets/google-play/{i:02d}-{k}.png')
            html=f"<style>{CSS}</style><div style='position:absolute;left:110px;top:250px;width:620px'><h1 style='font-size:72px'>{a}<span>{c}</span></h1><p style='color:#6E6E73;font-size:26px;margin-top:28px'>Isobar · Pressure &amp; Altitude</p></div><img src='{b64(f'/tmp/shots/raw-{k}.png')}' style='position:absolute;left:840px;top:60px;width:330px;border-radius:40px;border:8px solid #1D1D1F;box-shadow:0 24px 60px rgba(0,40,70,.22)'>"
            await shot(html,1366,768,f'store-assets/microsoft/{i:02d}-{k}.png')
        icon=b64('icons/icon-512.png')
        html=f"<style>{CSS}</style><img src='{icon}' style='position:absolute;left:70px;top:130px;width:240px;border-radius:52px'><div style='position:absolute;left:350px;top:150px'><h1 style='font-size:76px'>Isobar<span style='font-size:44px;margin-top:14px'>Pressure, forecast and alerts</span></h1></div>"
        await shot(html,1024,500,'store-assets/google-play/feature-graphic-1024x500.png')
        await b.close()
asyncio.run(main())
