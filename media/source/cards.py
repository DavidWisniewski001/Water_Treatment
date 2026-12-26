# still pictures and end cards, built from the lessons' own drawings
import base64,sys,os,subprocess
sys.argv=["x","none"];exec(open("./film.py").read().split('if __name__')[0])
A="./art/";os.makedirs(A,exist_ok=True);os.makedirs("out",exist_ok=True)
def arts(p):
    b=p.chromium.launch(channel="chrome",args=["--no-sandbox"])
    for page,items in(("ion-exchange",[("run",{"v":62},"",640,70),("blend",{},"",640,50),("plant",{"Q":250},"",640,40)]),("copper-leaching",[("p6",{"ore":0,"cycle":100,"vo":18,"i":300,"anode":1},"dk",640,30),("p2",{"ore":1,"seq":2,"day":2400},"",640,40),("p4",{"i":300},"",640,40),("p3",{},"",640,50)])):
        for id,st,dk,W,pad in items:
            pg=b.new_page(viewport={"width":W+160,"height":760},device_scale_factor=3,locale="en-US");pg.route("**fonts.g*/**",lambda r:r.fulfill(body=CSS,content_type="text/css"));pg.goto(R+page+"/index.html");pg.wait_for_timeout(500);pg.add_script_tag(path="film.js")
            pg.evaluate("""([id,s,W,dk])=>{FILM.put(id,s);const h=FILM.figHtml(id),f=document.getElementById('film');f.className=(window.LAB?'':'iso ')+dk;f.style.background='transparent';f.style.setProperty('--g','#ffffff');f.innerHTML='<div class="fg" style="left:80px;top:80px;width:'+W+'px">'+h+'</div>';document.documentElement.style.background=document.body.style.background='transparent';[...document.body.children].forEach(e=>{if(e!==f)e.style.visibility='hidden'});for(const a of document.getAnimations()){a.pause();a.currentTime=5300}}""",[id,st,W,dk]);pg.wait_for_timeout(200)
            pg.evaluate("document.querySelectorAll('#film .badge').forEach(e=>e.remove())")
            pg.screenshot(path=f"{A}{id}.png",omit_background=True);pg.close()
    b.close()
u=lambda n:"data:image/png;base64,"+base64.b64encode(open(A+n+".png","rb").read()).decode()
BASE="""<!doctype html><meta charset=utf-8><style>%s*{box-sizing:border-box;margin:0}body{width:%dpx;height:%dpx;overflow:hidden;font-family:Barlow;position:relative;background:%s;color:%s}
h1,h2{font-family:"Barlow Semi Condensed";font-weight:700;line-height:1.02;text-wrap:balance}img{position:absolute}.a{position:absolute}p{font-weight:600}</style><body>%s"""
G,K,T,W_="#f4b93a","#2a1c02","#0a4f63","#f3fbfc"
URL="github.com/DavidWisniewski001/Water_Treatment"
def split(w,h,s):  # two lessons side by side
    px=lambda v:f"{v*s:.0f}px";H=h/s;base=H-176;rw=930 if H>1000 else 800;rx=30 if H>1000 else 130;ry=742 if H>1000 else 622
    return BASE%(CSS,w,h,"#fff","#10242c",f"""
<div class=a style="left:0;top:0;width:50%;height:{px(base)};background:{G};color:{K}"><h2 style="position:absolute;left:{px(80)};top:{px(64)};font-size:{px(92)}">Ion exchange</h2><p style="position:absolute;left:{px(84)};top:{px(166)};font-size:{px(33)}">11 problems, from bead to plant</p></div>
<div class=a style="left:50%;top:0;width:50%;height:{px(base)};background:{T};color:{W_}"><h2 style="position:absolute;left:{px(80)};top:{px(64)};font-size:{px(92)}">Copper leaching</h2><p style="position:absolute;left:{px(84)};top:{px(166)};font-size:{px(33)}">10 problems and a plant to run</p></div>
<img src="{u('run')}" style="left:{px(rx)};top:{px(base-ry)};width:{px(rw)}"><img src="{u('p6')}" style="left:{px(908)};top:{px(base-640)};width:{px(1070)}">
<div class=a style="left:{px(84)};right:{px(84)};bottom:0;height:{px(176)};display:flex;align-items:center;justify-content:space-between"><h1 style="font-size:{px(76)}">Water Treatment</h1><div style="text-align:right;font-weight:600;font-size:{px(33)};line-height:1.4">Interactive lessons in English, Tagalog, Español and Português<br>{URL}</div></div>""")
def square(bg,fg,title,lines,art,ax,ay,aw):
    return BASE%(CSS,1080,1080,bg,fg,f"""<h1 class=a style="left:72px;top:64px;width:900px;font-size:112px">{title}</h1><img src="{u(art)}" style="left:{ax}px;top:{ay}px;width:{aw}px"><div class=a style="left:72px;bottom:60px;font-weight:600;font-size:32px;line-height:1.45">{'<br>'.join(lines)}<br>{URL}</div>""")
def one(w,h,s,bg,fg,title,lines,art,ax,ay,aw,url=URL):
    px=lambda v:f"{v*s:.0f}px"
    return BASE%(CSS,w,h,bg,fg,f"""<img src="{u(art)}" style="left:{px(ax)};top:{px(ay)};width:{px(aw)}"><h1 class=a style="left:{px(100)};top:{px(104)};width:{px(660)};font-size:{px(116)}">{title}</h1><div class=a style="left:{px(100)};bottom:{px(104)};font-weight:600;font-size:{px(36)};line-height:1.45">{'<br>'.join(lines)}<br><br>{url}</div>""")
L4="English, Tagalog, Español, Português"
CARDS=lambda:{
"end":(split(1920,1080,1),1920,1080),"end_i":(one(1920,1080,1,G,K,"Ion exchange, from bead to plant",["11 problems you work by moving the machine",L4,"One file. Open it in a browser."],"run",700,60,1230),1920,1080),
"end_c":(one(1920,1080,1,T,W_,"Copper, from ore to cathode",["10 problems and a whole plant to run",L4,"One file. Open it in a browser."],"p6",590,180,1400),1920,1080),
"square-ion":(square(G,K,"Ion exchange, from bead to plant",["11 interactive problems. "+L4],"run",70,235,940),1080,1080),
"square-copper":(square(T,W_,"Copper, from ore to cathode",["10 problems and a plant to run. "+L4],"p6",-55,270,1190),1080,1080),
"social-preview":(split(1280,640,1280/1920),1280,640),
}
if __name__=="__main__":
    with sync_playwright() as p:
        arts(p);b=p.chromium.launch(channel="chrome",args=["--no-sandbox"])
        for k,(h,w,hh) in CARDS().items():
            pg=b.new_page(viewport={"width":w,"height":hh});pg.set_content(h);pg.evaluate("document.fonts.ready");pg.wait_for_timeout(400);pg.screenshot(path=f"out/{k}.png");pg.close()
        b.close()
