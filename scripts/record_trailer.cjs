// Record the trailer shots from the Steam build in slow motion, one timestamped JPEG per capture.
// Run from the repository root after `npm --prefix client run build -- --mode steam`:
//   node scripts/record_trailer.cjs            (all shots)
//   node scripts/record_trailer.cjs boss git   (only these shots)
// Frames land in dist/trailer-capture/<shot>/ with frames.json (page time of each frame, in seconds).
// The page clock, timers and CSS/Web animations all run SLOW times slower than real time, so a capture
// rate of ~8 frames per real second yields ~40 frames per second of game time.
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");

const SLOW = 5;
const VIEWPORT = { width: 1280, height: 720, deviceScaleFactor: 2.25 }; // 2880x1620 frames
const build = path.resolve("client/dist");
const outRoot = path.resolve("dist/trailer-capture");
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const mime = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".webp": "image/webp", ".png": "image/png", ".mp3": "audio/mpeg", ".wasm": "application/wasm", ".json": "application/json" };

// Runs before the app: slows performance.now, Date.now, timers and rAF by a factor set at runtime.
const SLOW_CLOCK = `(() => {
  const realNow = performance.now.bind(performance), realDate = Date.now;
  const realTimeout = window.setTimeout.bind(window), realInterval = window.setInterval.bind(window);
  const realFrame = window.requestAnimationFrame.bind(window);
  let factor = 1, anchorReal = realNow(), anchorVirtual = anchorReal;
  const now = () => anchorVirtual + (realNow() - anchorReal) / factor;
  const offset = realDate() - realNow();
  window.__pqSlow = (next) => { anchorVirtual = now(); anchorReal = realNow(); factor = next; };
  performance.now = now;
  Date.now = () => Math.floor(offset + now());
  window.setTimeout = (fn, delay, ...args) => realTimeout(fn, (Number(delay) || 0) * factor, ...args);
  window.setInterval = (fn, delay, ...args) => realInterval(fn, (Number(delay) || 0) * factor, ...args);
  window.requestAnimationFrame = (callback) => realFrame(() => callback(now()));
})();`;

const CAPTURE_CSS = [
  ".fixed:has(> button[title*='F11']), #tutorial-pomodoro, [data-sonner-toaster] {display:none !important}",
  "* {scrollbar-width:none !important}",
  "::-webkit-scrollbar {display:none !important}",
  "img[alt='Git Background'] {visibility:hidden}",
].join("\n");

function saveBridge({ progress = {}, xp = 0, started = true, tutorial = true }) {
  const flags = ["python_quest_intro_seen_py-01", "python_quest_intro_seen_ds-pandas-01",
    "git_sim_intro_seen", "docker_sim_intro_seen", "network_sim_intro_seen"];
  return `
    localStorage.setItem("python_quest_lang", "en");
    ${flags.map((flag) => `localStorage.setItem(${JSON.stringify(flag)}, "true");`).join("\n")}
    window.steamBridge = { isSteamDesktop: true,
      getPlayerProfile: async () => ({ id: "steam-local-player", displayName: "Kaos", avatarEmoji: "" }),
      loadSaveData: async () => ({ state: { challengeProgress: ${JSON.stringify(progress)}, totalXP: ${xp},
        playerName: "Kaos", hasStartedCampaign: ${started}, hasSeenTutorial: ${tutorial}, hasSeenArenaTour: true },
        purchasedWorlds: [] }),
      writeSaveData: async () => true, unlockAchievement: async () => true, toggleFullscreen: async () => true };`;
}

async function openSession(save) {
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
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "pq-trailer-"));
  const chrome = spawn(process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe", [
    "--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + profile, "--hide-scrollbars",
    "--no-first-run", "--no-default-browser-check", "--disable-background-networking", "about:blank",
  ], { stdio: "ignore", windowsHide: true });
  const portFile = path.join(profile, "DevToolsActivePort");
  const deadline = Date.now() + 30000;
  while (!fs.existsSync(portFile)) {
    if (Date.now() > deadline) throw new Error("Chrome did not start");
    await sleep(50);
  }
  await sleep(150);
  const port = fs.readFileSync(portFile, "utf8").split(/\r?\n/)[0];
  const tabs = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json();
  const socket = new WebSocket(tabs.find((tab) => tab.type === "page").webSocketDebuggerUrl);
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
    const reply = await cdp("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (reply.exceptionDetails) throw new Error(reply.exceptionDetails.exception?.description || expression);
    return reply.result.value;
  };
  const until = async (expression, message, timeout = 60000) => {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      try { if (await js(expression)) return; } catch {}
      await sleep(60);
    }
    throw new Error("Timed out: " + message);
  };

  await cdp("Page.enable");
  await cdp("Animation.enable");
  await cdp("Emulation.setDeviceMetricsOverride", { ...VIEWPORT, mobile: false });
  await cdp("Page.addScriptToEvaluateOnNewDocument", { source: SLOW_CLOCK + saveBridge(save) });
  const base = "http://127.0.0.1:" + server.address().port + "/";
  await cdp("Page.navigate", { url: base + "?lang=en" });
  await until("[...document.querySelectorAll('main nav button')].length > 0", "main menu");
  await js("document.head.appendChild(document.createElement('style')).textContent = " + JSON.stringify(CAPTURE_CSS));

  let slow = 1;
  const setSlow = async (factor) => {
    slow = factor;
    await js(`window.__pqSlow(${factor})`);
    await cdp("Animation.setPlaybackRate", { playbackRate: 1 / factor });
  };
  // Waits and typing speeds are given in game milliseconds.
  const wait = (ms) => sleep(ms * slow);
  const view = async (state) => {
    await js("window.dispatchEvent(new PopStateEvent('popstate',{state:{pythonQuestView:" + JSON.stringify(state) + "}}))");
    await js("window.scrollTo(0,0)");
  };
  const press = async (key, code, keyCode, modifiers = 0) => {
    const keys = { key, code, windowsVirtualKeyCode: keyCode, modifiers };
    await cdp("Input.dispatchKeyEvent", key === "Enter" && !modifiers
      ? { type: "keyDown", text: "\r", unmodifiedText: "\r", ...keys }
      : { type: "rawKeyDown", ...keys });
    await cdp("Input.dispatchKeyEvent", { type: "keyUp", ...keys });
  };
  // A seeded generator keeps the typing rhythm identical between runs.
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const type = async (target, text, charsPerSecond = 14) => {
    await js(target + ".focus()");
    for (let i = 0; i < text.length; i++) {
      let chunk = text[i];
      // Indentation appears in one go, as an editor would insert it.
      if (chunk === " " && (i === 0 || text[i - 1] === "\n")) {
        while (text[i + 1] === " ") chunk += text[++i];
      }
      await cdp("Input.insertText", { text: chunk });
      const pause = /[\s,.(:]/.test(chunk) ? 1.5 : 0.65 + random() * 0.7;
      await wait((1000 / charsPerSecond) * pause);
    }
  };
  const click = async (expression, message) => {
    await until("Boolean(" + expression + ")", message);
    await js(expression + ".click()");
  };
  const button = (label) => `[...document.querySelectorAll('button')].find(b => b.textContent.trim().replace(/\\s+/g, ' ').startsWith(${JSON.stringify(label)}))`;
  const has = (text) => `document.body.innerText.includes(${JSON.stringify(text)})`;

  async function shot(name, action) {
    const dir = path.join(outRoot, name);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    await setSlow(SLOW);
    const frames = [];
    const marks = {};
    const start = Date.now();
    const pageTime = () => (Date.now() - start) / 1000 / SLOW;
    let recording = true;
    const loop = (async () => {
      while (recording) {
        const before = Date.now();
        const { data } = await cdp("Page.captureScreenshot", { format: "jpeg", quality: 90, optimizeForSpeed: true });
        const after = Date.now();
        const file = String(frames.length).padStart(5, "0") + ".jpg";
        fs.writeFileSync(path.join(dir, file), Buffer.from(data, "base64"));
        frames.push({ file, t: Number((((before + after) / 2 - start) / 1000 / SLOW).toFixed(4)) });
      }
    })();
    try {
      await action({ mark: (label) => { marks[label] = Number(pageTime().toFixed(3)); } });
    } finally {
      recording = false;
      await loop;
      await setSlow(1);
    }
    const duration = pageTime();
    fs.writeFileSync(path.join(dir, "frames.json"), JSON.stringify({ slow: SLOW, duration, marks, frames }, null, 1));
    console.log(`${name}: ${frames.length} frames, ${duration.toFixed(1)} s of game time, ${(frames.length / duration).toFixed(1)} fps`);
  }

  const close = async () => {
    socket.close();
    if (chrome.exitCode === null) {
      chrome.kill();
      await Promise.race([once(chrome, "exit"), sleep(1500)]);
    }
    server.closeAllConnections();
    server.close();
    await sleep(300);
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 4 }); } catch {}
  };
  return { js, until, wait, view, press, type, click, button, has, shot, close, cdp };
}

const dialogue = "[...document.querySelectorAll('div.fixed.inset-0')].find(d => d.className.includes('z-[120]'))";
const dialogueDone = `(${dialogue})?.querySelector('button')?.textContent.trim().startsWith('Continue')`;
const editor = "document.querySelector('#arena-editor textarea')";
const labInput = "document.querySelector('input[class*=\"caret-\"]')";

const sessions = [
  {
    // A new player: the Docks introduction.
    save: { started: false, tutorial: false },
    shots: {
      async intro(s) {
        await s.view({ name: "welcome" });
        await s.until(s.has("The Docks gate stayed shut."), "welcome screen");
        await sleep(1500);
        await s.shot("intro", async ({ mark }) => {
          await s.wait(700);
          mark("start");
          await s.click(s.button("Start campaign"), "start campaign");
          await s.until(dialogueDone, "Lia's line");
          mark("lia-done");
          await s.wait(1400);
          await s.js(dialogue + ".click()");
          mark("ai7");
          await s.until(dialogueDone, "AI-7 line");
          mark("ai7-done");
          await s.wait(1800);
        });
      },
    },
  },
  {
    // A returning player in the middle of the Data Refinery.
    save: {
      xp: 24000,
      progress: Object.fromEntries(Array.from({ length: 22 }, (_, i) => [
        "ds-pandas-" + String(i + 1).padStart(2, "0"), { completed: true, attempts: 1, hintsUsed: 0 }])),
    },
    shots: {
      async menu(s) {
        // The menu artwork alone, as a backdrop for the closing captions and cards.
        await s.view({ name: "mainmenu" });
        await s.until("Boolean(document.getElementById('main-menu-title'))", "main menu");
        await s.js(`(() => {
          const style = document.createElement('style');
          style.id = 'pq-menu-art';
          style.textContent = 'header, main, footer { visibility: hidden !important }';
          document.head.appendChild(style);
        })()`);
        await sleep(1500);
        try {
          await s.shot("menu", () => s.wait(5000));
        } finally {
          await s.js("document.getElementById('pq-menu-art')?.remove()");
        }
      },
      async aurora(s) {
        await s.view({ name: "map" });
        await sleep(800);
        await s.shot("aurora", async ({ mark }) => {
          await s.view({ name: "list", worldId: "oraculo-generativo" });
          mark("open");
          await s.until(dialogueDone, "AURORA transmission");
          mark("done");
          await s.wait(1800);
        });
      },
      async map(s) {
        await s.view({ name: "map" });
        await s.until(s.has("Campaign map"), "map");
        await sleep(1500);
        await s.shot("map", async ({ mark }) => {
          await s.wait(600);
          mark("scroll");
          await s.js(`(() => {
            const heading = [...document.querySelectorAll('h2, h3')].find(h => h.textContent.includes('Data science and machine learning'));
            const target = heading.getBoundingClientRect().top + window.scrollY - 40;
            const t0 = performance.now(), length = 4200;
            const ease = (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
            const step = () => {
              const x = Math.min(1, (performance.now() - t0) / length);
              window.scrollTo(0, target * ease(x));
              if (x < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          })()`);
          await s.wait(4200);
          mark("arrived");
          await s.wait(1200);
        });
      },
      async pandas(s) {
        await s.view({ name: "arena", worldId: "refinaria-dados", challengeId: "ds-pandas-01" });
        await s.until(s.has("Python ready"), "Python startup", 120000);
        await s.js(editor + ".focus();" + editor + ".select()");
        await s.cdp("Input.insertText", { text: "" });
        await s.js("document.activeElement.blur()");
        await sleep(800);
        await s.shot("pandas", async ({ mark }) => {
          await s.wait(500);
          mark("type");
          await s.type(editor, [
            "import pandas as pd",
            "data = {'Name': ['Lia', 'Vicente', 'Benedito'], 'Level': [5, 7, 9]}",
            "df = pd.DataFrame(data)",
            "print(df)",
          ].join("\n"), 22);
          mark("typed");
          await s.wait(450);
          await s.click(`[...document.getElementById('arena-actions').querySelectorAll('button')].find(b => b.textContent.trim().startsWith('Run'))`, "run");
          mark("run");
          await s.until(s.has("Tests passed"), "tests passed");
          mark("passed");
          await s.wait(2600);
        });
      },
      async git(s) {
        await s.view({ name: "git-simulator" });
        await s.until("Boolean(" + labInput + ")", "git terminal");
        const command = async (text, cps) => {
          if (cps) await s.type(labInput, text, cps);
          else { await s.js(labInput + ".focus()"); await s.cdp("Input.insertText", { text }); }
          await s.press("Enter", "Enter", 13);
          await s.wait(cps ? 650 : 0);
          if (!cps) await sleep(200);
        };
        for (const text of ["git init", "git config user.name Lia", "git config user.email lia@example.com",
          "git add .", 'git commit -m "Record gate status"', "git remote add origin https://example.com/docks.git",
          "git push origin main"]) await command(text);
        await s.click(s.button("Next level"), "next level");
        await sleep(1200);
        await s.shot("git", async ({ mark }) => {
          await s.wait(400);
          mark("type");
          await command("git checkout -b feature", 18);
          await s.click(s.button("main.py"), "main.py");
          await s.wait(500);
          const fileEditor = "document.querySelector('textarea')";
          await s.js(fileEditor + ".focus();" + fileEditor + ".select()");
          await s.type(fileEditor, "print('Gate closed')", 18);
          await s.wait(300);
          await s.click(s.button("Save"), "save");
          await s.wait(400);
          await command("git add main.py", 20);
          await command('git commit -m "Log dock gate"', 20);
          mark("committed");
          await command("git checkout main", 20);
          await command("git merge feature", 20);
          mark("merged");
          await s.until(s.has("Level 2 complete"), "level 2");
          await s.wait(2000);
        });
      },
      async docker(s) {
        await s.view({ name: "docker-simulator" });
        await s.until("Boolean(" + labInput + ")", "docker terminal");
        await sleep(1200);
        await s.shot("docker", async ({ mark }) => {
          await s.wait(400);
          for (const [text, label] of [["docker pull nginx", "pull"], ["docker run -d nginx", "run"], ["docker ps", "ps"]]) {
            mark(label);
            await s.type(labInput, text, 18);
            await s.press("Enter", "Enter", 13);
            await s.wait(1300);
          }
          await s.wait(800);
        });
      },
      async network(s) {
        await s.view({ name: "network-simulator" });
        await s.until("Boolean(" + labInput + ")", "network terminal");
        await sleep(1200);
        await s.shot("network", async ({ mark }) => {
          await s.wait(400);
          for (const [text, label] of [["ifconfig", "ifconfig"], ["ping 192.168.1.1", "ping"], ["traceroute 8.8.8.8", "trace"]]) {
            mark(label);
            await s.type(labInput, text, 18);
            await s.press("Enter", "Enter", 13);
            await s.wait(1500);
          }
          await s.wait(1000);
        });
      },
      async boss(s) {
        await s.view({ name: "boss", worldId: "refinaria-dados" });
        const start = "document.querySelector('[aria-labelledby=boss-intro-title] button:last-child:not(:disabled).bg-slate-100')";
        await s.until("Boolean(" + start + ")", "boss intro");
        await sleep(1500);
        await s.shot("boss", async ({ mark }) => {
          await s.wait(1200);
          mark("start");
          await s.js(start + ".click()");
          await s.wait(900);
          const bossEditor = "document.querySelector('textarea')";
          await s.js(bossEditor + ".focus();" + bossEditor + ".select()");
          mark("type");
          await s.type(bossEditor, [
            "def recover_requests(records, sector):",
            "    return [request.strip() for area, request in records",
            "            if area == sector and request.strip()]",
            "",
            "print(recover_requests(records, 'Docks'))",
          ].join("\n"), 34);
          mark("typed");
          await s.wait(400);
          await s.press("Enter", "Enter", 13, 2);
          mark("run");
          await s.until(s.has("Boss defeated"), "victory", 90000);
          mark("victory");
          await s.wait(3200);
        });
      },
    },
  },
  {
    // A fresh save for the first line of Python.
    save: {},
    shots: {
      async first(s) {
        await s.view({ name: "arena", worldId: "vila-variaveis", challengeId: "py-01" });
        await s.until(s.has("Python ready"), "Python startup", 120000);
        await s.js(editor + ".focus();" + editor + ".select()");
        await s.cdp("Input.insertText", { text: "" });
        await s.js("document.activeElement.blur()");
        await sleep(800);
        await s.shot("first", async ({ mark }) => {
          await s.wait(600);
          mark("type");
          await s.type(editor, "print('Docks, do you copy?')", 13);
          mark("typed");
          await s.wait(500);
          await s.click(`[...document.getElementById('arena-actions').querySelectorAll('button')].find(b => b.textContent.trim().startsWith('Run'))`, "run");
          mark("run");
          await s.until(s.has("Communications restored"), "Docks radio restored");
          mark("passed");
          await s.wait(2600);
        });
      },
    },
  },
];

async function run() {
  const wanted = process.argv.slice(2);
  fs.mkdirSync(outRoot, { recursive: true });
  for (const session of sessions) {
    const names = Object.keys(session.shots).filter((name) => !wanted.length || wanted.includes(name));
    if (!names.length) continue;
    const s = await openSession(session.save);
    try {
      for (const name of names) await session.shots[name](s);
    } finally {
      await s.close();
    }
  }
}

run().catch((error) => { console.error(error); process.exitCode = 1; });
