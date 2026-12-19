"""Montagem do trailer de gameplay D-04, 42 s a 30 fps."""
import sys
import subprocess
from functools import lru_cache
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageChops
import numpy as np

root=Path(__file__).resolve().parents[2]
work=root/"dist/d04"
store=root/"steam-store-kit"
lang=sys.argv[1]
hd=work/("hd-"+lang)
en=lang=="en"
W,H=1920,1080
fps=30
size=(W,H)
black=(4,8,10)
amber=(251,187,94)
white=(251,245,223)
red=(255,109,72)
face=root/"client/public/fonts/BarlowCondensed-SemiBold.ttf"
mono="C:/Windows/Fonts/consolab.ttf"

def sat(t):
    return max(0,min(t,1))

def smooth(t):
    t=sat(t)
    return t*t*(3-2*t)

def ease(t):
    return 1-(1-sat(t))**3

@lru_cache(32)
def font(n,f=face):
    return ImageFont.truetype(str(f),n)

@lru_cache(5)
def load(file):
    return Image.open(file).convert("RGB")

@lru_cache(None)
def files(shot):
    if shot in ("dock","grid","beacon"):
        return sorted((work/"flight").glob(shot+"*.jpg"))
    return sorted((hd/shot).glob("*.jpg"))

def shot(name,t):
    seq=files(name)
    if not seq:
        raise FileNotFoundError(name)
    return load(seq[round((len(seq)-1)*sat(t))])

# Mesmas coordenadas da janela lógica da build. O recorte é contínuo, mesmo em subpixels.
def crop(im,a,b,u):
    k=im.width/1440
    x,y,w=[(i+(j-i)*u)*k for i,j in zip(a,b)]
    x=min(max(0,x),im.width-w)
    y=min(max(0,y),im.height-w*9/16)
    return im.transform(size,Image.Transform.EXTENT,(x,y,x+w,y+w*9/16),Image.Resampling.BILINEAR)

def frame(name,u,a,b,progress=None):
    return crop(shot(name,u if progress is None else progress),a,b,u)

def grade(im):
    lut=[]
    for gamma,offset in [(1.16,0),(1.12,4),(1.13,8)]:
        lut.extend(min(255,round(248*(i/255)**gamma)+offset) for i in range(256))
    return im.point(lut)

def dim(im,amount):
    if amount<=0: return im
    return Image.blend(im,Image.new("RGB",size,black),sat(amount))

@lru_cache(8)
def shade(top):
    t=np.linspace(0,1,H)
    if top: t=t[::-1]
    line=np.interp(t,[0,.5,.78,1],[0,0,173,224]).astype('uint8')
    return Image.fromarray(line[:,None]).resize(size)

def caption(im,t,d,kicker,heading,top=False,signal=amber):
    # Tarja inspirada nas placas do mapa e no código das operações.
    a=min(ease(t/.23),ease((d-t)/.18))
    if a<=0:return
    mask=shade(top)
    im.paste(black,(0,0,W,H),mask if a==1 else mask.point(lambda j:j*a))
    g=ImageDraw.Draw(im)
    x=107
    y=108 if top else 782
    offset=int(45*(1-a))
    info=font(32,mono)
    label=font(90)
    while label.getlength(heading)>1640:label=font(label.size-2)
    layer=Image.new("RGBA",(1740,208))
    ld=ImageDraw.Draw(layer)
    ld.rectangle((0,10,8,164),signal)
    ld.text((37,14),kicker,fill=signal,font=info,anchor="lt")
    ld.text((34,65),heading,fill=white,font=label,anchor="lt",stroke_width=1)
    if a<1:layer.putalpha(layer.getchannel("A").point(lambda i:i*a))
    im.paste(layer,(x-offset,y if top else y+offset),layer)

def matte(im,t):
    h=int(61*sat(t))
    if h:
        im.paste(black,(0,0,W,h))
        im.paste(black,(0,H-h,W,H))

def text(pt,eng):
    return eng if en else pt

@lru_cache(1)
def logo():
    m=Image.open(store/"library/library_logo_1280x420.png").convert("RGBA")
    return m.crop(m.getbbox())

def badge(im,t):
    a=ease(t/.36)
    w=int(1320-102*a+25*t/4)
    h=round(w*logo().height/logo().width)
    mark=logo().resize((w,h),Image.Resampling.LANCZOS)
    if a<1:mark.putalpha(mark.getchannel("A").point(lambda i:i*a))
    im.paste(mark,((W-w)//2,int(484-h/2)),mark)
    g=ImageDraw.Draw(im)
    ln=int(540*ease((t-.22)/.63))
    g.rectangle((960-ln,651,960+ln,653),fill=(192,142,77))
    if t>.58:
        msg=text("ADICIONE À LISTA DE DESEJOS","ADD TO YOUR WISHLIST")
        g.text((960,720),msg,fill=white,font=font(51),anchor="mm")

def interference(im,n,power):
    # Curta perda de sincronismo exatamente nas quebras da transmissão.
    rng=np.random.default_rng(n+404)
    for _ in range(14):
        y=int(rng.integers(0,1070))
        h=min(H-y,int(rng.integers(4,56)))
        shift=int(rng.integers(-120,121)*power)
        strip=im.crop((0,y,W,y+h))
        im.paste(ImageChops.offset(strip,shift,0),(0,y))
    redc,g,b=im.split()
    return Image.merge("RGB",(ImageChops.offset(redc,int(12*power),0),g,ImageChops.offset(b,-int(8*power),0)))

@lru_cache(1)
def transmission():
    # O retrato e as palavras são os da transmissão do Oráculo no jogo.
    portrait=load(root/"client/public/avatars/aurora.webp")
    backdrop=Image.new("RGB",size,black)
    falloff=np.interp(np.arange(1080),[0,380,740,1000,1080],[193,255,150,0,0])
    mask=np.tile(falloff,(H,1))
    mask[::4]*=.81
    backdrop.paste(portrait.resize((1080,1080),Image.Resampling.LANCZOS), (0,0),Image.fromarray(mask.astype("uint8")))
    return backdrop

def intercepted(t):
    im=transmission().copy()
    g=ImageDraw.Draw(im)
    x=865
    g.rectangle((x,308,x+18,326),fill=red if int(t*4)%2 else amber)
    g.text((x+41,300),"AURORA  /  C-08",font=font(41,mono),fill=amber,anchor="lt")
    g.line((x,368,1798,368),fill=(97,79,59),width=2)
    lines = (["“IF YOU NEED A RECORD,","I CAN WRITE ONE","MYSELF.”"] if en else
             ["“SE PRECISAR DE UM","REGISTRO, EU MESMA","POSSO ESCREVÊ-LO.”"])
    for i,line in enumerate(lines):
        if t>=i*.27:
            g.text((x,424+i*111),line,font=font(86),fill=white if i!=2 else amber,anchor="lt")
    for j in range(104):
        size=1+int(13*abs(np.sin(5*t+.35*j)*np.cos(.21*j+9*t))**2)
        g.line((x+9*j,816-size,x+9*j,816+size),fill=(157,118,74),width=4)
    matte(im,1)
    return im

def compose(n):
    t=n/fps
    if t<2:
        im=grade(frame("dock",t/2,(0,0,1440),(0,0,1440)))
        caption(im,t+.08,2.08,text("DOCAS   /   REMESSA DE INSULINA","DOCKS   /   INSULIN SHIPMENT"),text("PORTÃO D-04 BLOQUEADO","GATE D-04 LOCKED"),signal=red)
        matte(im,1)
    elif t<4:
        u=(t-2)/2
        im=frame("lia",u,(198,221,1044),(302,340,836),.05+.53*u)
    elif t<5.5:
        u=(t-4)/1.5
        im=frame("map" if u<.68 else "go",.19*u+.81*smooth((u-.48)/.58),(0,0,1440),(498,340,835),u)
    elif t<8:
        u=(t-5.5)/2.5
        im=frame("first" if t<7.62 else "firstready",smooth(u),(152,18,906),(311,54,752),(t-5.63)/1.95)
        caption(im,t-5.5,2.5,"01   /   TERMINAL ALPHA",text("ESCREVA CÓDIGO EM PYTHON","WRITE REAL PYTHON"))
    elif t<10:
        u=(t-8)/2
        im=frame("firstrun" if u<.65 else "firstwin",ease(u),(647,0,793),(865,62,575),.03+u)
    elif t<13:
        u=(t-10)/3
        im=grade(frame("grid",u,(41,67,1358),(24,50,1392)))
        if u>.13:
            caption(im,t-10.4,2.6,text("16 SETORES   /   MAIS DE 400 DESAFIOS","16 SECTORS   /   400+ CHALLENGES"),text("RELIGUE A CIDADE","BRING THE CITY BACK ONLINE"))
        matte(im,1)
    elif t<14.5:
        u=(t-13)/1.5
        im=frame("lit",u,(173,68,902),(0,0,1440))
    elif t<17.5:
        u=(t-14.5)/3
        im=frame("pandas",u,(227,43,860),(292,64,774),.08+u*1.19)
        caption(im,t-14.5,3,text("02   /   REFINARIA DE DADOS","02   /   DATA REFINERY"),text("INVESTIGUE OS DADOS COM PANDAS","ANALYZE DATA WITH PANDAS"))
    elif t<19:
        u=(t-17.5)/1.5
        im=frame("pandaswin",ease(u),(799,2,641),(993,56,447),u)
    elif t<24:
        labs=[
            (19,1.5,"git","GIT",(79,298,910),(429,103,953)),
            (20.5,1.5,"docker","DOCKER",(37,194,1134),(227,93,1147)),
            (22,2,"network",text("REDES","NETWORKING"),(71,269,982),(77,0,944)),
        ]
        i=0 if t<20.5 else 1 if t<22 else 2
        start,d,name,lab,a,b=labs[i]
        u=(t-start)/d
        im=frame(name if u<.52 else name+"run",smooth((u-.36)/.45),a,b,u/.52 if u<.52 else (u-.52)/.48)
        caption(im,t-start,d,text("SIMULADOR","SIMULATOR")+"   /   0"+str(i+1),lab,top=True)
    elif t<25.5:
        u=(t-24)/1.5
        im=frame("intro",ease(u),(166,94,1108),(256,141,928))
    elif t<28.5:
        u=(t-25.5)/3
        im=frame("boss",u,(282,5,1125),(417,65,960),.02+u*1.13)
        caption(im,t-25.5,3,text("FILA DAS DOCAS   /   MINICHEFE","DOCKS QUEUE   /   MINI-BOSS"),text("RECUPERE OS PEDIDOS APAGADOS","RECOVER THE DELETED ORDERS"))
    elif t<29.2:
        u=(t-28.5)/.7
        im=frame("bossrun",u,(0,0,1440),(0,75,1305),.03+.16*u)
    elif t<30:
        u=(t-29.2)/.8
        im=frame("victory",ease(u),(145,79,1150),(228,126,984))
    elif t<32:
        u=(t-30)/2
        im=dim(grade(frame("beacon",u,(0,0,1440),(0,0,1440))),.12+.24*u)
        matte(im,1)
    elif t<33:
        u=t-32
        im=frame("aurora",u,(232,260,976),(303,341,834),.03+u*.24)
    elif t<36:
        im=intercepted(t-33)
    elif t<38:
        u=(t-36)/2
        im=dim(grade(frame("dock",u,(122,62,1178),(221,78,1115),.68+.32*u)),.78)
        g=ImageDraw.Draw(im)
        line=text("QUEM BLOQUEOU O PORTÃO?","WHO LOCKED THE GATE?")
        g.text((960,444),"D-04    /    "+text("ORIGEM DA ORDEM","ORDER SOURCE"),fill=red,font=font(35,mono),anchor="mm")
        g.text((960,561),line,fill=white,font=font(103),anchor="mm")
        matte(im,1)
    else:
        u=(t-38)/4
        im=dim(frame("grid",u,(0,55,1378),(65,71,1301),u),.81)
        matte(im,1)
        badge(im,t-38)
        im=dim(im,smooth((t-41.42)/.55))
    for cut in (2,4,8,19,24,30,32,33,36,38):
        dist=n-cut*fps
        if -2<=dist<2:
            im=interference(im,n,[.18,.62,.36,.13][dist+2])
    return im

def export():
    assert len(files("beacon"))==60 and len(files("dock"))==66 and len(files("grid"))==90
    target=store/"trailer"/("python-quest-d04-"+("en" if en else "pt-br")+".mp4")
    cmd=["ffmpeg","-loglevel","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s","1920x1080","-r","30","-i","-",
         "-i",str(work/"master.wav"),"-vf","scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
         "-c:v","libx264","-preset","fast","-threads","5","-b:v","16M","-minrate:v","16M","-maxrate:v","16M","-bufsize:v","32M",
         "-x264-params","nal-hrd=cbr:force-cfr=1","-g","60","-color_primaries","bt709","-color_trc","bt709","-colorspace","bt709",
         "-c:a","aac","-b:a","192k","-ar","48000","-ac","2","-af","volume=-0.8dB","-movflags","+faststart",str(target)]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as p:
        for n in range(42*fps):
            p.stdin.write(compose(n).tobytes())
            if n%150==0:print(lang,n,flush=True)
        p.stdin.close()
        if p.wait():raise RuntimeError("ffmpeg")
    print(target)

if __name__=="__main__":
    if "--preview" in sys.argv:
        for t in [1,3.4,4.5,5.4,7.5,9.4,10.3,12,13.5,16.8,18.7,20.1,21.7,23.5,25,27.9,28.95,29.7,31.3,34.6,37,40]:
            compose(round(t*fps)).resize((480,270)).save(work/f"check-{lang}-{round(t*10):03}.jpg",quality=94)
    else:
        export()

