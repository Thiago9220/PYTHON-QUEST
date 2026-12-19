"""Grava quadros da build Steam local, com saves de cena isolados (Playwright)."""
import base64
import json
import re
import sys
import threading
import traceback
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[2]
work = root / "dist/d04"
worlds = root / "client/src/lib/worlds"
ids = [cid for p in worlds.glob("*.ts") for cid in re.findall(r'^\s+id: "([a-z0-9-]+)",',p.read_text(encoding='utf8'),re.M) if cid[-1].isdigit()]
ach = re.findall(r'\bid: "([^"]+)", group:',(root / 'client/src/lib/achievements.ts').read_text(encoding='utf8'))

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

def session(mode):
    done = ids if mode=="lit" else [i for i in ids if i.startswith("ds-pandas-")] if mode=="boss" else []
    data = dict(playerName="Lia",hasStartedCampaign=mode!="lia",hasSeenTutorial=mode!="lia",hasSeenArenaTour=True,
                challengeProgress={i:dict(completed=True,attempts=1,hintsUsed=0) for i in done},
                totalXP=len(done)*100,achievements=[dict(id=i,unlocked=True) for i in ach])
    page=browser.new_page(viewport={"width":1440,"height":810},device_scale_factor=2)
    page.set_default_timeout(12000)
    page.add_init_script("""
      localStorage.setItem("python_quest_lang", "%s");
      for(const flag of ["python_quest_intro_seen_py-01","python_quest_intro_seen_ds-pandas-01",
        "git_sim_intro_seen","docker_sim_intro_seen","network_sim_intro_seen"]) localStorage.setItem(flag,"true");
      window.steamBridge={isSteamDesktop:true,
        getPlayerProfile:async()=>({id:"steam-local-player",displayName:"Lia",avatarEmoji:""}),
        loadSaveData:async()=>({state:%s,purchasedWorlds:[]}),writeSaveData:async()=>true,
        unlockAchievement:async()=>true,toggleFullscreen:async()=>true};
      """ % (lang,json.dumps(data)))
    page.goto(f"http://127.0.0.1:{server.server_port}/?lang={lang}")
    page.locator("main nav button").first.wait_for()
    page.add_style_tag(content="""
      .fixed:has(> button[title*='F11']),#tutorial-pomodoro,[data-sonner-toaster]{display:none!important}
      *{scrollbar-width:none!important}
    """)
    return page

def view(name,**extra):
    page.evaluate("""v=>{window.dispatchEvent(new PopStateEvent("popstate",{state:{pythonQuestView:v}}));window.scrollTo(0,0)}""",dict(name=name,**extra))

def snap(name, n=1, delay=0):
    folder = out / name
    folder.mkdir(exist_ok=True,parents=True)
    for i in range(n):
        if delay:
            page.wait_for_timeout(delay)
        data=cdp.send("Page.captureScreenshot",dict(format="jpeg",quality=95,optimizeForSpeed=True))
        (folder/f"{i:03}.jpg").write_bytes(base64.b64decode(data["data"]))
    print(lang,name,n,flush=True)

def typecode(name,el,txt,step):
    el.focus()
    el.select_text()
    page.keyboard.press('Backspace')
    page.wait_for_timeout(150)
    folder = out / name
    folder.mkdir(exist_ok=True,parents=True)
    for i in range(0,len(txt),step):
        page.keyboard.insert_text(txt[i:i+step])
        page.wait_for_timeout(28)
        data=cdp.send("Page.captureScreenshot",dict(format="jpeg",quality=95,optimizeForSpeed=True))
        (folder/f"{i//step:03}.jpg").write_bytes(base64.b64decode(data["data"]))
    print(lang,name,len(list(folder.glob('*.jpg'))),flush=True)

def film(shot):
    en=lang=="en"
    if shot=="lia":
        view("welcome")
        page.get_by_text("Start campaign" if en else "Começar campanha",exact=True).click()
        snap("lia",30,85)
        return
    if shot in ("map","lit"):
        view("map")
        page.locator(".city-marker button").first.wait_for()
        page.locator(".city-stage img").first.evaluate("img=>img.decode()")
        page.wait_for_timeout(1300)
        snap(shot,14)
        if shot=="map":
            page.locator("[data-sector=vale-condicoes] button").click()
            page.wait_for_timeout(500)
            snap("locked",5)
            page.locator("[data-sector=vila-variaveis] button").click()
            page.wait_for_timeout(400)
            page.locator(".city-action").first.hover()
            snap("go",3)
        return
    if shot in ("first","pandas"):
        first=shot=="first"
        view("arena",worldId="vila-variaveis" if first else "refinaria-dados",challengeId="py-01" if first else "ds-pandas-01")
        el=page.locator("#arena-editor textarea").first
        el.wait_for()
        run=page.locator("#arena-actions button").last
        page.wait_for_function("()=>document.querySelector('#arena-actions button:last-child')?.disabled===false",timeout=55000)
        page.wait_for_timeout(550)
        if first:
            txt="print('Docks, do you copy?')" if en else "print('Docas, na escuta?')"
        else:
            txt=("import pandas as pd\ndata = {'Name': ['Lia', 'Vicente', 'Benedito'], 'Level': [5, 7, 9]}\ndf = pd.DataFrame(data)\nprint(df)" if en else "import pandas as pd\ndados = {'Nome': ['Lia', 'Vicente', 'Benedito'], 'Nivel': [5, 7, 9]}\ndf = pd.DataFrame(dados)\nprint(df)")
        typecode(shot,el,txt,1 if first else 3)
        run.hover()
        snap(shot+"ready",2)
        print("RUN",run.inner_text(),flush=True)
        run.click()
        snap(shot+"run",16,28)
        page.wait_for_function("()=>!/(Executando…|Running…)/.test(document.body.innerText)",timeout=45000)
        page.wait_for_timeout(1500)
        snap(shot+"win",5)
        return
    if shot=="boss":
        view("boss",worldId="refinaria-dados")
        start=page.locator('[aria-labelledby=boss-intro-title] button.bg-slate-100')
        start.wait_for()
        snap("threat",12,55)
        page.wait_for_function("()=>document.querySelector('[aria-labelledby=boss-intro-title] button.bg-slate-100')?.disabled===false",timeout=24000)
        snap("intro",3)
        start.click()
        el=page.locator("textarea").first
        el.wait_for()
        page.wait_for_timeout(850)
        txt=("def recover_requests(records, sector):\n    return [request.strip() for area, request in records\n            if area == sector and request.strip()]\n\nprint(recover_requests(records, 'Docks'))" if en else "def recuperar_pedidos(registros, setor):\n    return [item.strip() for area, item in registros\n            if area == setor and item.strip()]\n\nprint(recuperar_pedidos(registros, 'Docas'))")
        typecode("boss",el,txt,5)
        run=page.locator("button.bg-sky-600").first
        print("BOSS",run.inner_text(),flush=True)
        run.click()
        snap("bossrun",22,65)
        snap("victory",4)
        return
    if shot=="aurora":
        view("list",worldId="oraculo-generativo")
        page.wait_for_timeout(480)
        snap("aurora",28,80)
        return
    if shot in ("git","docker","network"):
        view(shot+"-simulator")
        field=page.locator("input[class*=caret-]").first
        field.wait_for()
        page.wait_for_timeout(900)
        cmds={"git":["git init","git config user.name Lia","git config user.email lia@example.com","git add .",'git commit -m "D-04"'],
              "docker":["docker pull nginx","docker run -d nginx","docker ps"],
              "network":["ifconfig","ping 192.168.1.1","traceroute 8.8.8.8"]}[shot]
        for c in cmds[:-1]:
            field.fill(c)
            field.press("Enter")
            page.wait_for_timeout(500)
        typecode(shot,field,cmds[-1],1)
        field.press("Enter")
        snap(shot+"run",14,48)

if __name__=="__main__":
    lang=sys.argv[1]
    if lang not in ("en","pt"):
        raise SystemExit("Idioma inválido. Use pt ou en.")
    failures=[]
    out=work/("hd-"+lang)
    out.mkdir(exist_ok=True,parents=True)
    server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(work/"game")))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel="chrome",headless=True)
        for shot in sys.argv[2:] or ["map","lia","first","boss","pandas","aurora","network","docker","git","lit"]:
            page=session(shot)
            cdp=page.context.new_cdp_session(page)
            cdp.send("Emulation.setDeviceMetricsOverride",dict(width=1440,height=810,deviceScaleFactor=2,mobile=False))
            try:
                film(shot)
            except Exception:
                failures.append(shot)
                traceback.print_exc()
                snap("failure-"+shot)
            (out/(shot+".txt")).write_text(page.locator("body").inner_text(),encoding="utf8")
            page.close()
        browser.close()
    server.shutdown()
    if failures:
        raise SystemExit("Falha ao gravar " + ", ".join(failures))

