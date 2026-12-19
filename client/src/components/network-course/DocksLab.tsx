import { useEffect, useRef, useState } from "react";
import { Check, ChevronRight, Lightbulb, Lock, RotateCcw, Settings2, Terminal } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { getSpeakerAvatar } from "@/lib/campaignStory";
import { DOCKS_PROGRESS_KEY } from "@/lib/localProgress";
import {
  beginIncident, canChangeHttp, canRepair, configure, diagnose, faults, guestDns, httpTest,
  practiceCommands, requirements, resolver, router, subnetInfo, type Configuration, type LabState,
} from "@/lib/docksNetwork";
import { DocksMap } from "./DocksMap";
import { docksLessons, evidenceTasks } from "./docksLessons";

const action = "bg-cyan-400 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-300 disabled:opacity-50";
const subtle = "flex items-center gap-1.5 border border-slate-700 px-2.5 py-2 text-xs text-slate-200 hover:border-cyan-400";
const field = "mt-1 w-full border border-slate-700 bg-slate-950 p-2 font-mono text-xs text-slate-100";

function Settings({ en, config, httpUnlocked, apply }: { en: boolean; config: Configuration; httpUnlocked: boolean; apply: (value: Configuration) => void }) {
  const [draft, setDraft] = useState(config);
  const subnet = subnetInfo(draft.prefix);
  const invalidGateway = draft.gateway && !subnet.contains(draft.gateway);
  const changed = (Object.keys(config) as (keyof Configuration)[]).some(key => config[key] !== draft[key]);
  return (
    <div className="border border-slate-700 bg-slate-900/90 p-4">
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
        <Settings2 size={16} className="text-cyan-400" />{en ? "Configuration" : "Configuração"}
        <button className={action + " ml-auto"} disabled={!changed || !!invalidGateway} onClick={() => apply(draft)}>
          {en ? "Apply changes" : "Aplicar mudanças"}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 sm:grid-cols-6">
        <label className="sm:col-span-2">eth0
          <select className={field} value={Number(draft.link)} onChange={e => setDraft({ ...draft, link: e.target.value === "1" })}>
            <option value="0">DOWN</option><option value="1">UP</option>
          </select>
        </label>
        <label className="sm:col-span-2">{en ? "Prefix" : "Prefixo"}
          <select className={field} value={draft.prefix} onChange={e => setDraft({ ...draft, prefix: Number(e.target.value) })}>
            {[16, 24, 25, 26, 27, 28].map(n => <option key={n} value={n}>/{n}</option>)}
          </select>
        </label>
        <label className="sm:col-span-2">{en ? "Server · HTTP" : "Servidor · HTTP"}
          <select disabled={!httpUnlocked} className={field} value={Number(draft.http)} onChange={e => setDraft({ ...draft, http: e.target.value === "1" })}>
            <option value="0">{!httpUnlocked ? "—" : en ? "Stopped" : "Parado"}</option><option value="1">{en ? "Running" : "Ativo"}</option>
          </select>
        </label>
        <label className="sm:col-span-3">Gateway
          <select className={field} value={draft.gateway} onChange={e => setDraft({ ...draft, gateway: e.target.value })}>
            <option value="">{en ? "None" : "Nenhum"}</option>
            <option>{router}</option><option>192.168.1.62</option>
          </select>
        </label>
        <label className="col-span-2 sm:col-span-3">DNS
          <select className={field} value={draft.dns} onChange={e => setDraft({ ...draft, dns: e.target.value })}>
            <option value={resolver}>{resolver} · {en ? "Internal" : "Interno"}</option>
            <option value={guestDns}>{guestDns} · {en ? "Guest" : "Visitantes"}</option>
          </select>
        </label>
      </div>
      <p className="mt-3 font-mono text-xs leading-5 text-slate-300">
        {subnet.network} – {subnet.broadcast} · {subnet.hosts} hosts · {subnet.mask}
      </p>
      {invalidGateway && <p className="text-xs text-red-300">{en ? "The gateway must be on the local network." : "O gateway precisa estar na rede local."}</p>}
      {!httpUnlocked && <p className="mt-2 text-xs text-cyan-300">{en ? "Reach the server with curl to inspect HTTP." : "Alcance o servidor com curl para inspecionar o HTTP."}</p>}
    </div>
  );
}

function readProgress() {
  const n = Number(localStorage.getItem(DOCKS_PROGRESS_KEY));
  return Number.isInteger(n) && n >= 0 && n <= faults.length ? n : 0;
}

type Entry = { command?: string; output: string; failed?: boolean };

export function DocksLab({ openClassic }: { openClassic: () => void }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  const lessons = docksLessons(en);
  const tasks = evidenceTasks(en);
  const [completed, setCompleted] = useState(readProgress);
  const [state, setState] = useState(() => beginIncident(Math.min(completed, lessons.length - 1)));
  const [failure, setFailure] = useState<LabState>();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);
  const [input, setInput] = useState("");
  const [hint, setHint] = useState(false);
  const [answer, setAnswer] = useState<number>();
  const [revision, setRevision] = useState(0);
  const log = useRef<HTMLDivElement>(null);
  const prompt = useRef<HTMLInputElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const { incident, verified } = state;
  const lesson = lessons[incident];
  const solved = answer === lesson.answer;
  const ready = canRepair(state);
  const nextTask = requirements[incident].find(key => !state.evidence.includes(key));
  const suggested = nextTask ? tasks[nextTask][1] : httpTest;
  const last = incident === lessons.length - 1;
  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [entries]);
  useEffect(() => { if (verified) top.current?.scrollIntoView({ block: "nearest" }); }, [verified]);

  function start(i: number) {
    setState(beginIncident(i));
    setFailure(undefined);
    setRevision(n => n + 1);
    setHint(false);
    setEntries([]);
    setHistory([]);
    setCursor(-1);
    setInput("");
    setAnswer(undefined);
    top.current?.scrollIntoView({ block: "nearest" });
  }

  function append(entry: Entry) {
    setEntries(prev => [...prev.slice(-79), entry]);
  }

  function run(command: string) {
    const cmd = command.trim();
    if (!cmd) return;
    setInput("");
    setCursor(-1);
    setHistory(prev => [...prev.slice(-49), cmd]);
    if (cmd === "reset") return start(incident);
    if (cmd === "clear") return setEntries([]);
    const result = diagnose(state, cmd, en);
    if (!state.verified && result.trace.some(step => step.failed) && result.failed) setFailure(result);
    setState(result);
    setRevision(n => n + 1);
    append({ command: cmd, output: result.output, failed: result.failed });
    if (!result.verified && result.output.startsWith("HTTP/1.1 200") && result.config.prefix !== 26) {
      append({ failed: true, output: en ? "Online, but the LAN must span .0 to .63. Check the prefix." : "Online, mas a LAN precisa ir de .0 até .63. Confira o prefixo." });
    }
  }

  function mark(choice: number) {
    setAnswer(choice);
    if (choice !== lesson.answer || completed > incident) return;
    localStorage.setItem(DOCKS_PROGRESS_KEY, String(incident + 1));
    setCompleted(incident + 1);
  }

  function suggest(cmd: string) {
    setInput(cmd);
    prompt.current?.focus();
  }

  return (
    <div className="space-y-4 pb-8">
      <nav aria-label={en ? "Incidents" : "Chamados"} className="grid grid-cols-3 gap-1 sm:grid-cols-6">
        {lessons.map((item, i) => (
          <button key={i} disabled={i > completed} aria-current={incident === i ? "step" : undefined}
            onClick={() => { if (i !== incident) start(i); }}
            className={`flex items-center justify-center gap-1.5 border-b-2 py-3 text-xs font-semibold disabled:text-slate-500 ${incident === i ? "border-cyan-400 bg-cyan-500/10 text-cyan-300" : "border-slate-800 bg-slate-900/70 enabled:hover:bg-slate-800"}`}>
            {i < completed ? <Check size={14} className="text-emerald-400" /> : i > completed ? <Lock size={12} /> : <span className="font-mono">0{i + 1}</span>}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div ref={top} className="border-l-2 border-cyan-400 bg-cyan-500/10 p-4">
        <div className="flex flex-wrap items-start gap-3">
          <img src={getSpeakerAvatar("Lia", lang)} alt="Lia" className="size-12 rounded-sm" />
          <div className="min-w-[12rem] flex-1">
            <p className="font-mono text-xs text-cyan-300">LIA / {en ? "DOCKS" : "DOCAS"} · 0{incident + 1} / 0{lessons.length}</p>
            <h3 className="mt-1 font-semibold">{lesson.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-200">{lesson.report}</p>
          </div>
          <div className="flex gap-2">
            <button className={subtle} aria-expanded={hint} onClick={() => setHint(!hint)}><Lightbulb size={15} />{en ? "Hint" : "Dica"}</button>
            <button className={subtle} onClick={() => start(incident)}><RotateCcw size={14} />{en ? "Restart" : "Reiniciar"}</button>
          </div>
        </div>
        {hint && <p className="mt-3 border-t border-cyan-500/20 pt-3 text-sm text-cyan-200">{lesson.hint}</p>}
        {verified && (
          <div className="mt-4 border-t border-emerald-500/30 pt-3 text-sm" aria-live="polite">
            <p className="font-semibold text-emerald-300">HTTP 200 · {solved ? (en ? "Incident closed" : "Chamado encerrado") : lesson.question}</p>
            {!solved && <div className="mt-2 flex flex-wrap gap-2">
              {lesson.choices.map((choice, i) => <button key={choice} className={subtle + (answer === i ? " border-red-400" : "")} onClick={() => mark(i)}>{choice}</button>)}
            </div>}
            {answer !== undefined && <p className="mt-2 text-slate-200">{!solved && (en ? "Try again. " : "Tente outra vez. ")}{lesson.explanation}</p>}
            {solved && <button className={action + " mt-3"} onClick={() => last ? openClassic() : start(incident + 1)}>
              {last ? (en ? "Open classic levels" : "Abrir níveis clássicos") : (en ? "Next incident" : "Próximo chamado")}
            </button>}
          </div>
        )}
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <section className="border border-slate-700 bg-slate-950 focus-within:border-cyan-500">
            <div className="flex items-center gap-2 border-b border-slate-800 bg-slate-900 p-3 text-xs">
              <Terminal size={16} className="text-cyan-400" />
              <span className="font-mono text-cyan-300">lia@docas:~</span>
              <span className="ml-auto text-slate-400">{en ? "Simulation" : "Simulação"} · {en ? "offline" : "local"}</span>
              <button className="text-cyan-300 underline" onClick={() => run("help")}>help</button>
            </div>
            <div className="flex flex-wrap gap-2 border-b border-slate-800 px-3 py-2">
              {requirements[incident].map(key =>
                <button key={key} onClick={() => suggest(tasks[key][1])} className={subtle} title={tasks[key][1]}>
                  {state.evidence.includes(key) ? <Check size={13} className="text-emerald-400" /> : <ChevronRight size={13} />}
                  {tasks[key][0]}
                </button>
              )}
              {ready && <button className={subtle + " text-cyan-300"} onClick={() => suggest(httpTest)}>{en ? "Test by name" : "Testar pelo nome"}</button>}
            </div>
            <div ref={log} role="log" className="h-44 space-y-2 overflow-auto p-3 font-mono text-xs leading-5 text-slate-200 xl:h-52">
              <p className="text-slate-400">{en ? "Type a command or select a test, then press Enter." : "Digite um comando ou selecione um teste e pressione Enter."}</p>
              {entries.map((entry, i) => <div key={i}>
                {entry.command && <p className="break-all text-cyan-300">$ {entry.command}</p>}
                <pre className={`whitespace-pre-wrap break-words font-mono ${entry.failed ? "text-red-300" : "text-slate-200"}`}>{entry.output}</pre>
              </div>)}
            </div>
            <form className="flex items-center gap-2 border-t border-slate-800 px-3 py-2" onSubmit={e => { e.preventDefault(); run(input); }}>
              <span className="text-cyan-400">$</span>
              <input ref={prompt} aria-label={en ? "Command" : "Comando"} className="min-w-0 flex-1 bg-transparent font-mono text-sm outline-none placeholder:text-slate-500"
                autoComplete="off" autoCapitalize="off" spellCheck={false} value={input} placeholder={suggested}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === "Tab" && input && !e.shiftKey) {
                    const matches = practiceCommands.filter(cmd => cmd.startsWith(input));
                    if (matches.length === 1 && matches[0] !== input) { e.preventDefault(); setInput(matches[0]); }
                  }
                  if (["ArrowUp", "ArrowDown"].includes(e.key)) {
                    e.preventDefault();
                    const n = Math.max(-1, Math.min(history.length - 1, cursor + (e.key === "ArrowUp" ? 1 : -1)));
                    setCursor(n);
                    setInput(history[history.length - 1 - n] ?? "");
                  }
                }} />
              <button className={action} disabled={!input.trim()}>{en ? "Run" : "Executar"}</button>
            </form>
          </section>
          {ready && !verified ? <>
            <p className="text-sm text-cyan-200">{en ? "Apply a repair, then test by name with " : "Aplique o reparo e teste pelo nome com "}<code>{httpTest}</code></p>
            <Settings en={en} config={state.config} httpUnlocked={canChangeHttp(state)} apply={config => {
              setState(configure(state, config));
              setRevision(n => n + 1);
              append({ output: en ? "Profile applied. Neighbor cache cleared. Test again." : "Perfil aplicado. Cache de vizinhos limpo. Teste novamente." });
              suggest(httpTest);
            }} />
          </> : !verified && <p className="flex items-center gap-2 text-xs leading-5 text-slate-300">
            <Lock size={14} />{en ? "Collect the evidence above to unlock settings." : "Faça os testes acima para liberar a configuração."}
          </p>}
        </div>
        <DocksMap key={revision} state={state} failure={failure} en={en} />
      </div>
    </div>
  );
}
