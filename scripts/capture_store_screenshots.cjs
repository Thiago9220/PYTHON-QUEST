// Run from the repository root after building client/dist in Steam mode.
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");

const build = path.resolve("client/dist");
const mime = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".webp": "image/webp", ".mp3": "audio/mpeg", ".wasm": "application/wasm", ".json": "application/json" };
const server = http.createServer((request, response) => {
  const file = path.resolve(build, "." + new URL(request.url, "http://127.0.0.1").pathname);
  const source = file === build ? path.join(build, "index.html") : file;
  if (source.startsWith(build + path.sep) && fs.existsSync(source) && fs.statSync(source).isFile()) {
    response.setHeader("Content-Type", mime[path.extname(source)] || "application/octet-stream");
    fs.createReadStream(source).pipe(response);
  } else {
    response.writeHead(404).end();
  }
});
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function waitFor(check, message, timeout = 45000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    if (await check()) return;
    await sleep(60);
  }
  throw new Error(message);
}

async function run() {
  const tmp = path.resolve(os.tmpdir());
  const profile = fs.mkdtempSync(path.join(tmp, "pq-editor-actions-"));
  let chrome;
  let socket;
  try {
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    chrome = spawn(process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe", [
      "--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + profile,
      "--no-first-run", "--no-default-browser-check", "--disable-background-networking", "about:blank",
    ], { stdio: "ignore", windowsHide: true });
    chrome.on("error", (error) => console.error(error.message));
    const portFile = path.join(profile, "DevToolsActivePort");
    await waitFor(() => fs.existsSync(portFile), "Chromium debugging port did not start");
    const port = fs.readFileSync(portFile, "utf8").split(/\r?\n/)[0];
    const tabs = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json();
    socket = new WebSocket(tabs.find((tab) => tab.type === "page").webSocketDebuggerUrl);
    await once(socket, "open");
    const calls = new Map();
    let sequence = 0;
    socket.addEventListener("message", ({ data }) => {
      const reply = JSON.parse(data);
      const pending = calls.get(reply.id);
      if (!pending) return;
      calls.delete(reply.id);
      if (reply.error) pending.reject(new Error(reply.error.message));
      else pending.resolve(reply.result);
    });
    const cdp = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++sequence;
      calls.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
    const js = async (expression) => {
      const reply = await cdp("Runtime.evaluate", { expression, returnByValue: true });
      if (reply.exceptionDetails) throw new Error(reply.exceptionDetails.exception.description);
      return reply.result.value;
    };
    const has = (expression, message) => waitFor(() => js(expression), message);
    const findButton = (label, root = "document") => "[..." + root + ".querySelectorAll('button')].find(b => b.textContent.trim().replace(/\\s+/g, ' ') === " + JSON.stringify(label) + ")";
    const click = async (expression) => {
      await has("Boolean(" + expression + ")", "Missing control: " + expression);
      await js(expression + ".click()");
    };
    const key = async (key, windowsVirtualKeyCode) => {
      const keys = { key, code: key, windowsVirtualKeyCode };
      await cdp("Input.dispatchKeyEvent", key === "Enter"
        ? { type: "keyDown", text: "\r", unmodifiedText: "\r", ...keys }
        : { type: "rawKeyDown", ...keys });
      await cdp("Input.dispatchKeyEvent", { type: "keyUp", ...keys });
    };
    const resize = (width, height) => cdp("Emulation.setDeviceMetricsOverride", {
      width, height, deviceScaleFactor: 1920 / width, mobile: false,
    });
    await cdp("Page.enable");
    // Exercise English formatting even when Chromium defaults to Brazilian Portuguese.
    await cdp("Emulation.setLocaleOverride", { locale: "pt_BR" });
    await cdp("Page.addScriptToEvaluateOnNewDocument", {
      source: `
        const english = new URLSearchParams(location.search).get("lang") === "en";
        localStorage.setItem("python_quest_lang", english ? "en" : "pt");
        localStorage.setItem("python_quest_intro_seen_py-01", "true");
        window.steamBridge = {
          isSteamDesktop: true,
          getPlayerProfile: async () => ({ id: "steam-local-player", displayName: "Kaos", avatarEmoji: "" }),
          loadSaveData: async () => ({
            state: { challengeProgress: Object.fromEntries(Array.from({length: 22}, (_,i) => ["ds-pandas-"+String(i+1).padStart(2,"0"), {completed:true, attempts:1, hintsUsed:0}])), totalXP: 24000, playerName: "Kaos", hasStartedCampaign: true, hasSeenTutorial: true, hasSeenArenaTour: true },
            purchasedWorlds: [],
          }),
          writeSaveData: async () => true,
          unlockAchievement: async () => true,
          toggleFullscreen: async () => true,
        };
      `,
    });
    const base = "http://127.0.0.1:" + server.address().port + "/";
    const menuContinue = (label) => "[...document.querySelectorAll('main nav button')].find(b => b.textContent.trim().startsWith(" + JSON.stringify(label) + "))";
    const toolbar = "document.getElementById('arena-actions')";
    const toolbarButton = (prefix) => "[..." + toolbar + ".querySelectorAll('button')].find(b => b.textContent.trim().startsWith(" + JSON.stringify(prefix) + "))";
    const editor = "document.querySelector('#arena-editor textarea')";

    const dir = path.resolve("dist/docks-capture");
    fs.mkdirSync(dir, { recursive: true });
    await resize(1440, 810);
    await cdp("Page.navigate", { url: base + "?lang=en" });
    await click(menuContinue("Continue"));
    const captureCSS = [
      ".fixed:has(> button[title*='F11']), #tutorial-pomodoro, [data-sonner-toaster] {display:none !important}",
      "* {scrollbar-width:none !important}",
      "::-webkit-scrollbar {display:none !important}",
      // The decorative terminal artwork has lettering behind the simulator panels.
      "img[alt='Git Background'] {visibility:hidden}",
    ].join("\n");
    await js("document.head.appendChild(document.createElement('style')).textContent = " + JSON.stringify(captureCSS));

    const matches = text => "document.body.innerText.includes(" + JSON.stringify(text) + ")";
    async function view(state, width = 1440) {
      await resize(width, width * 9 / 16);
      await js("window.dispatchEvent(new PopStateEvent('popstate',{state:{pythonQuestView:" + JSON.stringify(state) + "}}))");
      await sleep(350);
      await js("window.scrollTo(0,0)");
    }
    async function still(name) {
      await js("document.activeElement.blur()");
      await sleep(550);
      const { data } = await cdp("Page.captureScreenshot", {
        format: "jpeg", quality: 96, fromSurface: true, captureBeyondViewport: false,
      });
      const fileName = name + ".jpg";
      const jpeg = Buffer.from(data, "base64");
      fs.writeFileSync(path.join(dir, fileName), jpeg);
      fs.writeFileSync(path.join("steam-store-kit/screenshots", fileName), jpeg);
      console.log(name);
    }
    async function replaceCode(selector, code) {
      await has("Boolean(" + selector + " && !" + selector + ".disabled)", "Python editor not ready");
      await js(selector + ".focus();" + selector + ".select()");
      await cdp("Input.insertText", { text: code });
    }
    async function solve(code, result, status = "Tests passed") {
      await has(matches("Python ready"), "Python startup");
      await replaceCode(editor, code);
      await click(toolbarButton("Run"));
      await has("document.querySelector('#arena-terminal pre')?.textContent.includes(" + JSON.stringify(result) + ")", "Missing output " + result);
      await has(matches(status), "Mission did not pass");
      // Check the rendered highlight, including empty rows, against the actual buffer.
      await has("document.querySelector('#arena-editor pre').textContent === " + editor + ".value", "Code and highlight differ");
      await sleep(6000);
    }

    const selection = process.argv.slice(2);
    const want = id => !selection.length || selection.includes(id);
    if (want("01")) {
      await view({name: "map"});
      await has(matches("Campaign map"), "Campaign map");
      await has(matches("24,000 XP"), "English player XP");
      await has(String.raw`/\b\d{1,3}(,\d{3})+ XP required\b/.test(document.body.innerText)`,
        "English sector XP requirement");
      await has(`["list_nest_map.webp", "function_repo_map.webp"].every(name =>
        document.querySelector('img[src$="' + name + '"]')?.naturalWidth > 0)`, "Sector art");
      await still("01-campaign-map");
    }
    if (want("02")) {
      await view({name: "list", worldId: "refinaria-dados"}, 1280);
      await has(matches("24,000 XP"), "English player XP");
      await has("Boolean(document.querySelector('img[alt=AURORA]')?.naturalWidth)", "AURORA portrait");
      await has(matches("no citizen to protect."), "Full transmission");
      await still("02-aurora-transmission");
    }
    if (want("03")) {
      await view({name: "arena", worldId: "vila-variaveis", challengeId: "py-01"});
      await solve("print('Docks, do you copy?')", "Docks, do you copy?", "Communications restored");
      await still("03-python-terminal");
    }
    if (want("04")) {
      await view({name: "arena", worldId: "refinaria-dados", challengeId: "ds-pandas-13"});
      await solve([
        "import pandas as pd", "import numpy as np", "",
        "data = {'A': [1.0, np.nan, 3.0], 'B': [np.nan, 5.0, 6.0]}",
        "df = pd.DataFrame(data)", "df = df.fillna(0)", "print(df)",
      ].join("\n"), "6.0");
      await still("04-data-refinery");
    }
    if (want("05")) {
      await js("localStorage.setItem('git_sim_intro_seen','true')");
      await view({name: "git-simulator"}, 1920);
      const input = "document.querySelector('input[placeholder=\"git init\"]')";
      await has("Boolean(" + input + ")", "Git command line");
      async function command(text) {
        await js(input + ".focus()");
        await cdp("Input.insertText", { text });
        await key("Enter", 13);
        await sleep(200);
      }
      for (const text of ["git init", "git config user.name Lia", "git config user.email lia@example.com",
        "git add .", 'git commit -m "Record gate status"', "git remote add origin https://example.com/docks.git",
        "git push origin main"]) await command(text);
      await click(findButton("Next level"));
      await command("git checkout -b feature");
      await click(findButton("main.py"));
      await replaceCode("document.querySelector('textarea')", "print('Gate closed')");
      await click(findButton("Save"));
      for (const text of ["git add main.py", 'git commit -m "Log dock gate"', "git checkout main", "git merge feature"]) await command(text);
      await has(matches("Level 2 complete"), "Branch and merge exercise incomplete");
      await js("window.scrollTo(0,0)");
      await still("05-git-branching");
    }
    if (want("06")) {
      await view({name: "boss", worldId: "refinaria-dados"});
      await click("document.querySelector('[aria-labelledby=boss-intro-title] button:last-child:not(:disabled).bg-slate-100')");
      const bossEditor = "document.querySelector('textarea')";
      await replaceCode(bossEditor, [
        "def recover_requests(records, sector):",
        "    return [request.strip() for area, request in records",
        "            if area == sector and request.strip()]", "",
        "print(recover_requests(records, 'Docks'))",
      ].join("\n"));
      await cdp("Input.dispatchKeyEvent", {type: "rawKeyDown", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, modifiers: 2});
      await cdp("Input.dispatchKeyEvent", {type: "keyUp", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13});
      await has("[...document.querySelectorAll('pre')].some(p => p.innerText.includes('infirmary') && p.innerText.includes('insulin'))", "Recovered orders");
      await still("06-mini-boss-arena");
    }

  } finally {
    socket?.close();
    if (chrome && chrome.exitCode === null) {
      chrome.kill();
      await Promise.race([once(chrome, "exit"), sleep(1500)]);
    }
    server.closeAllConnections();
    server.close();
    await sleep(300);
    if (path.dirname(profile) === tmp && path.basename(profile).startsWith("pq-editor-actions-")) {
      try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 4 }); } catch {}
    }
  }
}
run().catch((error) => { console.error(error); process.exitCode = 1; });




