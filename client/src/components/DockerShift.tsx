import { useEffect, useRef, useState } from "react";
import { ArrowRight, Box, Check, ChevronRight, Container, Database, HardDrive, Lightbulb, Lock, Monitor, Network, RotateCcw, Server, Terminal } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { getSpeakerAvatar, localizeSpeaker } from "@/lib/campaignStory";
import { DOCKER_PROGRESS_KEY } from "@/lib/localProgress";
import { computeCompletions, listener, longestCommonPrefix, networksOf, probeHttp, type Line, type State } from "@/lib/dockerEngine";
import { needsEvidence, playShift, repairValid, scenarios, startShift, type Scenario } from "@/lib/dockerShift";
import { shiftText } from "@/lib/i18n/dockerShift";

const action = "bg-sky-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-sky-300 disabled:opacity-50";
const secondary = "flex items-center gap-1.5 border border-slate-700 px-2.5 py-2 text-xs text-slate-200 hover:border-sky-400 aria-pressed:border-sky-400 aria-pressed:text-sky-300";
const panel = "min-w-0 border border-slate-700 bg-slate-900/85";

function diagram(s: State, task: Scenario, en: boolean) {
  const named = (name: string) => s.containers.find(c => c.name === name);
  const db = named("db");
  const active = (name: string) => named(name)?.status === "running";
  const connected = (name: string) => active(name) && networksOf(named(name)!).includes("cais");
  const steps: { icon: typeof Box; label: string; detail: string; ok: boolean }[] = [];
  if (task.id === "environment") {
    steps.push(
      { icon: Box, label: en ? "Image" : "Imagem", detail: "postgres:16", ok: s.images.some(i => i.name === "postgres") },
      { icon: Container, label: "db", detail: db ? db.status : "—", ok: active("db") },
      { icon: Database, label: "PostgreSQL", detail: active("db") ? ":5432" : "—", ok: active("db") },
    );
  } else if (task.id === "storage") {
    const volume = s.volumes.find(v => v.name === "arquivo");
    const mounted = (name: string) => !!named(name)?.volumes.some(v => v.host === "arquivo" && v.container === "/dados");
    steps.push(
      { icon: Container, label: "emissor", detail: mounted("emissor") ? "/dados" : "—", ok: mounted("emissor") },
      { icon: HardDrive, label: "arquivo", detail: volume?.files?.["/turno.txt"] ?? "—", ok: !!volume },
      { icon: Container, label: "leitor", detail: mounted("leitor") ? "/dados" : "—", ok: mounted("leitor") },
    );
  } else if (task.id === "network") {
    steps.push(
      { icon: Container, label: "cliente", detail: named("cliente")?.status ?? "—", ok: active("cliente") },
      { icon: Network, label: "cais", detail: "DNS", ok: connected("cliente") && connected("portal") },
      { icon: Server, label: "portal", detail: ":80", ok: connected("portal") },
    );
  } else {
    const api = task.id === "recovery";
    const target = named(api ? "api" : "portal");
    const port = target?.ports.find(p => p.host === 8080);
    const probe = probeHttp(s, 8080, api ? "/health" : "/");
    steps.push(
      { icon: Monitor, label: "Host", detail: ":8080", ok: !!port && target?.status === "running" },
      { icon: Container, label: api ? "api" : "portal", detail: port ? ":" + port.container : "—", ok: !!probe.status },
      api ? { icon: Database, label: "db", detail: db?.status ?? "—", ok: probe.status === 200 }
        : { icon: Server, label: "nginx", detail: target && listener(target) ? ":" + listener(target) : "—", ok: probe.status === 200 },
    );
  }
  return steps;
}

function Runtime({ state, task, en, suggest }: {
  state: State; task: Scenario; en: boolean; suggest?: (cmd: string) => void;
}) {
  return <>
    <div className="flex items-center gap-1 border-b border-slate-800 bg-slate-950/70 px-3 py-4"
      style={{ backgroundImage: "radial-gradient(#334039 0.7px, transparent 0.7px)", backgroundSize: "16px 16px" }}>
      {diagram(state, task, en).map(({ icon: Icon, label, detail, ok }, i) => (
        <div key={label} className="relative min-w-0 flex-1 text-center text-xs">
          {i > 0 && <ArrowRight className="absolute left-0 top-4 -translate-x-1/2 text-slate-500" size={18} />}
          <div className={`mx-auto mb-2 flex size-12 items-center justify-center rounded-sm border ${ok ? "border-emerald-500 bg-emerald-900 text-emerald-300" : "border-slate-600 bg-slate-900 text-slate-400"}`}>
            <Icon size={23} />
          </div>
          <strong>{label}</strong>
          <div className="mt-1 break-all font-mono text-slate-300">{detail}</div>
        </div>
      ))}
    </div>
    <div className="space-y-3 p-3">
      {state.containers.map(c => (
        <article key={c.id} className="border border-slate-800 bg-slate-950/60 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <Container size={16} className="text-sky-300" />
            <strong className="break-all text-sm">{c.name}</strong>
            <code className="text-xs text-slate-400">{c.id}</code>
            <span className={`ml-auto font-mono text-xs ${c.status === "running" ? "text-emerald-300" : "text-red-300"}`}>
              {c.status === "running" ? "● Running" : `■ Exited (${c.exitCode ?? 0})`}
            </span>
          </div>
          <div className="mt-2 grid grid-cols-1 gap-1 break-words font-mono text-xs leading-5 text-slate-300 sm:grid-cols-2">
            <span><Box size={13} className="mr-1 inline" /> {c.imageRef}</span>
            <span><Network size={13} className="mr-1 inline" /> {networksOf(c).join(" · ") || "—"}</span>
            {c.ports.map(p => <span key={p.host}>:{p.host} → :{p.container}/tcp</span>)}
            {c.volumes.map(v => <span key={v.container}>{v.host} → {v.container}</span>)}
            {Object.entries(c.env).map(([key, value]) => <span key={key}>{key}={key.includes("PASSWORD") ? "••••" : value}</span>)}
          </div>
          {suggest && <div className="mt-2 flex gap-2">
            {["inspect", "logs"].map(op => <button className={secondary} key={op} onClick={() => suggest("docker " + op + " " + c.name)}>{op}</button>)}
          </div>}
        </article>
      ))}
      {!state.containers.length && <p className="py-2 text-sm text-slate-300">{en ? "No containers. Local images and named volumes remain available." : "Nenhum contêiner. Imagens locais e volumes nomeados continuam disponíveis."}</p>}
      <div className="flex flex-wrap items-center gap-2 break-all font-mono text-xs text-slate-300">
        <Box size={15} className="text-sky-300" /> {en ? "Images" : "Imagens"} · {state.images.map(i => i.name + ":" + i.tag).join(", ") || "—"}
      </div>
      {state.volumes.map(v => <div key={v.name} className="flex flex-wrap items-center gap-2 break-all font-mono text-xs text-slate-300">
        <HardDrive size={15} className="text-emerald-300" /> {v.name} · {Object.keys(v.files ?? {}).join(", ") || (en ? "empty" : "vazio")}
      </div>)}
    </div>
  </>;
}

function savedCount() {
  const n = Number(localStorage.getItem(DOCKER_PROGRESS_KEY));
  return Number.isInteger(n) && n >= 0 && n <= scenarios.length ? n : 0;
}

export function DockerShift({ openClassic }: { openClassic: () => void }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  const [completed, setCompleted] = useState(savedCount);
  const [index, setIndex] = useState(() => Math.min(completed, scenarios.length - 1));
  const [session, setSession] = useState(() => startShift(index));
  const [initial, setInitial] = useState(false);
  const [hint, setHint] = useState(false);
  const [answer, setAnswer] = useState<number>();
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);
  const prompt = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const { current, task, verified } = session;
  const lesson = shiftText[lang][task.id];
  const pending = needsEvidence(session);
  const ready = !pending && repairValid(session);
  const solved = answer === lesson.answer;
  const last = index === scenarios.length - 1;
  const phase = verified ? 3 : pending ? 0 : ready ? 2 : 1;
  const phases = en ? ["Investigate", "Repair", "Verify", "Explain"] : ["Investigar", "Reparar", "Verificar", "Explicar"];
  const architect = "Arquiteto de Sistemas";
  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [lines]);
  useEffect(() => { if (verified) top.current?.scrollIntoView({ block: "nearest" }); }, [verified]);

  function load(i: number) {
    setIndex(i);
    setSession(startShift(i));
    setLines([]);
    setInput("");
    setInitial(false);
    setHint(false);
    setHistory([]);
    setCursor(-1);
    setAnswer(undefined);
    top.current?.scrollIntoView({ block: "nearest" });
  }

  function respond(choice: number) {
    setAnswer(choice);
    if (choice === lesson.answer && index >= completed) {
      setCompleted(index + 1);
      localStorage.setItem(DOCKER_PROGRESS_KEY, String(index + 1));
    }
  }

  function suggest(cmd: string) {
    setInput(cmd);
    setCursor(-1);
    prompt.current?.focus();
  }

  function execute(raw: string) {
    const cmd = raw.trim();
    if (!cmd) return;
    if (cmd === "reset") return load(index);
    setInput("");
    setInitial(false);
    setHistory(prev => [...prev.slice(-49), cmd]);
    setCursor(-1);
    if (cmd === "clear") return setLines([]);
    const entry: Line = { type: "in", text: "$ " + cmd };
    if (cmd === "help") {
      const help = [
        "docker ps [-a]  ·  docker images  ·  docker pull IMAGE",
        "docker logs NAME  ·  docker inspect NAME  ·  docker port NAME",
        "docker start|stop|restart|rm NAME",
        "docker run -d --name NAME [-p HOST:PORT] [-e KEY=VALUE]",
        "  [-v VOLUME:/dir] [--network NET] IMAGE [COMMAND]",
        "docker exec NAME env|cat|ping|wget|pg_isready",
        "docker network ls|inspect|connect|disconnect",
        "docker volume ls|create|inspect  ·  curl localhost:8080",
        "↑ ↓  ·  Tab  ·  clear  ·  reset",
      ];
      setLines(prev => [...prev.slice(-149), entry, { type: "info", text: help.join("\n") }]);
      return;
    }
    const result = playShift(session, cmd, en);
    setSession(result.shift);
    setLines(prev => [...prev.slice(-149), entry, ...result.lines]);
  }

  function shortcut(cmd: string, done = false) {
    return <button key={cmd} className={secondary + " w-full min-w-0 text-left"} onClick={() => suggest(cmd)}>
      {done ? <Check size={15} className="shrink-0 text-emerald-400" /> : <ChevronRight size={15} className="shrink-0 text-sky-400" />}
      <code className="min-w-0 break-all">{cmd}</code>
    </button>;
  }

  return <div className="space-y-4 pb-8">
    <nav className="grid grid-cols-3 gap-1 sm:grid-cols-6" aria-label={en ? "Incidents" : "Chamados"}>
      {scenarios.map((s, i) => <button key={s.id} disabled={i > completed} aria-current={index === i ? "step" : undefined}
        onClick={() => { if (i !== index) load(i); }}
        className={`flex items-center justify-center gap-1.5 border-b-2 px-1 py-3 text-xs font-semibold disabled:text-slate-500 ${index === i ? "border-sky-400 bg-sky-500/10 text-sky-300" : "border-slate-800 bg-slate-900/80 enabled:hover:bg-slate-800"}`}>
        {i < completed ? <Check size={14} className="text-emerald-400" /> : i > completed ? <Lock size={12} /> : <span className="font-mono">0{i + 1}</span>}
        <span>{shiftText[lang][s.id].topic}</span>
      </button>)}
    </nav>
    <div ref={top} className="border-l-2 border-sky-400 bg-sky-500/10 p-4">
      <div className="flex flex-wrap items-start gap-3">
        <img src={getSpeakerAvatar(architect, lang)} alt="" className="size-12 rounded-sm" />
        <div className="min-w-[11rem] flex-1">
          <p className="font-mono text-xs uppercase text-sky-300">{localizeSpeaker(architect, lang)} · 0{index + 1} / 0{scenarios.length}</p>
          <h3 className="mt-1 font-semibold">{lesson.title}</h3>
          <p className="mt-1 break-words text-sm leading-relaxed text-slate-200">{lesson.report}</p>
        </div>
        <div className="flex gap-2">
          <button className={secondary} aria-expanded={hint} onClick={() => setHint(!hint)}><Lightbulb size={14} />{en ? "Hint" : "Dica"}</button>
          <button className={secondary} onClick={() => load(index)}><RotateCcw size={14} />{en ? "Restart" : "Reiniciar"}</button>
        </div>
      </div>
      {hint && <p className="mt-3 border-t border-sky-500/25 pt-3 text-sm text-sky-200">{lesson.hint}</p>}
      {verified && <div className="mt-3 space-y-3 border-t border-emerald-500/30 pt-3 text-sm" aria-live="polite">
        <p className="font-semibold text-emerald-300">{solved ? en ? "Incident closed" : "Chamado encerrado" : lesson.question}</p>
        {!solved && <div className="flex flex-wrap gap-2">{lesson.options.map((option, i) =>
          <button key={i} onClick={() => respond(i)} className={secondary + (i === answer ? " text-red-300" : "")}>{option}</button>)}</div>}
        {answer !== undefined && <p>{!solved && (en ? "Try again. " : "Tente novamente. ")}{lesson.why}</p>}
        {solved && <button className={action} onClick={() => last ? openClassic() : load(index + 1)}>
          {last ? (en ? "Open classic levels" : "Abrir níveis clássicos") : (en ? "Next incident" : "Próximo chamado")}
        </button>}
      </div>}
    </div>

    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-3">
        <section className={panel}>
          <div className="grid grid-cols-4 border-b border-slate-800">
            {phases.map((p,i) => <span key={p} className={`py-2 text-center text-xs ${phase > i || solved ? "text-emerald-300" : phase === i ? "bg-sky-500/10 text-sky-300" : "text-slate-500"}`}>{phase > i || solved ? "✓ " : ""}{p}</span>)}
          </div>
          <div className="space-y-2 p-3">
            <p className="break-words text-sm leading-relaxed text-slate-200">{lesson.goal}</p>
            {!verified && <p className="text-xs text-slate-400">{pending
              ? en ? "Select a check, then press Enter. A failed test can be evidence." : "Selecione um teste e pressione Enter. Uma falha pode ser uma evidência."
              : ready ? en ? "Run the verification below." : "Execute a verificação abaixo."
              : en ? "Make the repair in the terminal. Hint reveals example commands." : "Faça o reparo no terminal. A dica libera exemplos de comandos."}</p>}
            {pending && task.checks.map(check => shortcut(check, session.evidence.includes(check)))}
            {!pending && !verified && <>
              {hint && !ready && task.repair.map(command => shortcut(command))}
              {shortcut(task.test)}
            </>}
          </div>
        </section>
        <section className="border border-slate-700 bg-slate-950 focus-within:border-sky-400">
          <div className="flex items-center gap-2 border-b border-slate-800 bg-slate-900 p-3 text-xs">
            <Terminal size={16} className="text-sky-400" /><code className="text-sky-300">ops@docas:~</code>
            <span className="ml-auto text-slate-400">{en ? "Local simulation" : "Simulação local"}</span>
            <button className="text-sky-300 underline" onClick={() => execute("help")}>help</button>
          </div>
          <div role="log" ref={log} className="h-52 overflow-auto p-3 font-mono text-xs leading-5 xl:h-60">
            <p className="mb-2 text-slate-400">{en ? "Run help for commands. Use ↑ ↓ for history and Tab for completion." : "Use help para ver os comandos, ↑ ↓ para o histórico e Tab para completar."}</p>
            {lines.map((line, i) => <pre key={i} className={`whitespace-pre-wrap break-all font-mono ${line.type === "in" ? "mt-1 text-sky-300" : line.type === "err" ? "text-red-300" : line.type === "info" ? "text-emerald-300" : "text-slate-200"}`}>{line.text}</pre>)}
          </div>
          <form onSubmit={e => { e.preventDefault(); execute(input); }} className="flex items-start gap-2 border-t border-slate-800 p-3">
            <span className="font-mono text-sky-400">$</span>
            <textarea aria-label={en ? "Command" : "Comando"} ref={prompt} value={input} spellCheck={false} autoCapitalize="off" rows={2}
              placeholder={pending ?? (ready ? task.test : "docker …")} onChange={e => setInput(e.target.value)}
              className="min-w-0 flex-1 resize-none bg-transparent font-mono text-sm outline-none placeholder:text-slate-500"
              onKeyDown={e => {
                if (e.key === "Enter") { e.preventDefault(); execute(input); }
                if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                  e.preventDefault();
                  const n = Math.max(-1, Math.min(history.length - 1, cursor + (e.key === "ArrowUp" ? 1 : -1)));
                  setCursor(n);
                  setInput(history[history.length - 1 - n] ?? "");
                }
                if (e.key === "Tab" && input && !e.shiftKey) {
                  const matches = computeCompletions(input, current);
                  const common = longestCommonPrefix(matches);
                  if (common.length > input.length) { e.preventDefault(); setInput(common); }
                }
              }} />
            <button className={action} disabled={!input.trim()}>{en ? "Run" : "Executar"}</button>
          </form>
        </section>
      </div>
      <section className={panel}>
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 p-3">
          <Server size={16} className="text-sky-400" /><h3 className="mr-auto text-sm font-semibold">Docker Engine</h3>
          <button className={secondary} aria-pressed={initial} onClick={() => setInitial(true)}>{en ? "Before" : "Antes"}</button>
          <button className={secondary} aria-pressed={!initial} onClick={() => setInitial(false)}>{en ? "Now" : "Agora"}</button>
        </div>
        <Runtime state={initial ? session.initial : current} task={task} en={en} suggest={initial || verified ? undefined : suggest} />
      </section>
    </div>
  </div>;
}
