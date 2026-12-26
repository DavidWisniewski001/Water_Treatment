import sys,json,base64,subprocess,os,time,glob
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__));os.chdir(H);os.makedirs("out",exist_ok=True)
R="file://"+os.path.dirname(os.path.dirname(H))+"/"; F=H+"/node_modules/@fontsource/"
def face():
    o=""
    for fam,name in(("barlow","Barlow"),("barlow-semi-condensed","Barlow Semi Condensed")):
        for w in(400,500,600,700):
            for sub in("latin","latin-ext"):
                b=base64.b64encode(open(f"{F}{fam}/files/{fam}-{sub}-{w}-normal.woff2","rb").read()).decode()
                ur="unicode-range:U+100-2AF,U+1E00-1EFF;" if sub=="latin-ext" else ""
                o+=f"@font-face{{font-family:'{name}';font-weight:{w};{ur}src:url(data:font/woff2;base64,{b})}}"
    return o
CSS=face()
exec(open("./scenes.py").read())
FPS=30
def run(names,mode,size=(1920,1080)):
    with sync_playwright() as p:
        b=p.chromium.launch(channel="chrome",args=["--no-sandbox","--force-color-profile=srgb"])
        for nm in names:
            S=dict(SC[nm]);pg=b.new_page(viewport={"width":size[0],"height":size[1]},locale="en-US")
            errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
            pg.route("**fonts.g*/**",lambda r:r.fulfill(body=CSS,content_type="text/css"))
            pg.clock.install(time=0);pg.goto(R+S.pop("page")+"/index.html");pg.clock.run_for(300)
            pg.evaluate("()=>Promise.all([400,500,600,700].flatMap(w=>[document.fonts.load(w+' 20px Barlow'),document.fonts.load(w+' 20px \"Barlow Semi Condensed\"')]))")
            pg.add_script_tag(path="./film.js")
            js=S.pop("js",{})
            pg.evaluate("([o,js])=>{for(const k in js)o[k]=eval(js[k]);window.__o=o}",[S,js])
            if S.get("pre"):pg.evaluate(S["pre"])
            pg.evaluate("()=>{FILM.scene(__o)}");c=pg.context.new_cdp_session(pg)
            n=round(S["d"]*FPS)
            shot=lambda:base64.b64decode(c.send("Page.captureScreenshot",{"format":"jpeg","quality":92,"optimizeForSpeed":True})["data"])
            if mode=="still":
                pg.clock.run_for(1200)
                for t in S["look"]:
                    pg.evaluate("t=>{FILM.frame(t)}",t);open(f"./st_{nm}_{t}.jpg","wb").write(shot())
            else:
                tmp=f"./out/{nm}.part.mp4";t0=time.time()
                ff=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","image2pipe","-c:v","mjpeg","-framerate","30","-i","-","-vf","scale=out_range=tv:out_color_matrix=bt709,format=yuv420p","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-color_range","tv","-c:v","libx264","-crf","18","-preset","veryfast","-threads","1",tmp],stdin=subprocess.PIPE)
                for i in range(n):
                    pg.clock.run_for(33 if i%3 else 34);pg.evaluate("t=>{FILM.frame(t)}",i/FPS);ff.stdin.write(shot())
                ff.stdin.close();assert ff.wait()==0;os.rename(tmp,f"./out/{nm}.mp4");print(nm,n,"frames",round(time.time()-t0),"s",flush=True)
            if errs:print(nm,"ERR",errs[:3])
            pg.close()
        b.close()
if __name__=="__main__":run(sys.argv[2:] or list(SC),sys.argv[1])
