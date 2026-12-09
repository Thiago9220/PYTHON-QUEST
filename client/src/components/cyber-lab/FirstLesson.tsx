import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AppLanguage } from "@/contexts/LanguageContext";
import { AI7_PORTRAIT } from "@/lib/campaignStory";
import { toLabCommand } from "./content";

const copy = {
  pt: {
    lab: "Laboratório de Segurança",
    back: "Voltar",
    skip: "Pular aula",
    steps: ["Um e-mail no Financeiro", "Seu primeiro comando", "Leia a resposta do terminal"],
    caseNote: "A mensagem parece vir de um fornecedor. Ela pede que o Financeiro abra um anexo com urgência.",
    opening: "Sou o AI-7. O laboratório recebeu um alerta do Financeiro. Um alerta pede que a gente investigue o que aconteceu.",
    decision: "O que você faria antes de abrir o anexo?",
    verify: "Confirmar o pedido por um contato já conhecido",
    trust: "Confiar no nome do fornecedor exibido no e-mail",
    verifyFeedback: "Deixe o anexo fechado e confirme o pedido pelo telefone que o Financeiro já tem cadastrado. Se ninguém reconhecer o pedido, encaminhe o alerta à equipe de segurança. Quando uma mensagem se passa por alguém para induzir uma ação, chamamos isso de phishing.",
    trustFeedback: "O nome exibido pode ser imitado. Qual opção permite confirmar o pedido sem usar os dados de contato do e-mail?",
    continue: "Ir para o terminal",
    terminal: "Terminal do laboratório",
    command: "principios",
    terminalIntro: "O terminal recebe instruções escritas. Digite o comando abaixo para consultar os princípios de segurança usados no laboratório.",
    pressEnter: "Pressione Enter ou selecione Executar.",
    commandLabel: "Comando",
    run: "Executar",
    commandError: "Confira o comando e tente novamente. Digite principios, sem acento.",
    output: "Saída do terminal",
    review: "Interpretar o resultado",
    reviewIntro: "Você consultou a lista de princípios. Vamos aplicar um deles ao caso do Financeiro.",
    question: "Qual princípio protege os dados de acesso do Financeiro contra leitura por quem não tem permissão?",
    confidentiality: "Confidencialidade",
    availability: "Disponibilidade",
    correct: "Isso. Confidencialidade significa que só pessoas autorizadas podem ler esses dados. Você concluiu a primeira missão. A próxima vai mostrar quais equipamentos e serviços o laboratório monitora.",
    incorrect: "Disponibilidade é manter os sistemas acessíveis quando são necessários. Volte à saída do terminal e procure o princípio que trata de quem pode ler dados.",
    finish: "Continuar no modo guiado",
    glossary: "Consultar termos da aula",
    glossaryAlert: "Alerta",
    glossaryAlertDefinition: "Aviso de que uma atividade merece ser investigada.",
    glossaryTerminal: "Terminal",
    glossaryTerminalDefinition: "Área onde você digita instruções e lê as respostas do simulador.",
  },
  en: {
    lab: "Cyber Security Lab",
    back: "Back",
    skip: "Skip lesson",
    steps: ["An email in Finance", "Your first command", "Read the terminal output"],
    caseNote: "The message looks like it came from a supplier. It asks Finance to open an attachment right away.",
    opening: "I'm AI-7. The lab received an alert from Finance. An alert tells us something needs a closer look.",
    decision: "What would you do before opening the attachment?",
    verify: "Confirm the request using contact details you already have",
    trust: "Trust the supplier name displayed in the email",
    verifyFeedback: "Keep the attachment closed and call the supplier using the number Finance already has on file. If they don't recognize the request, report the alert to security. When a message impersonates someone to get you to act, that's called phishing.",
    trustFeedback: "Someone can impersonate the supplier in the display name. Which option lets you confirm the request without using the email's contact details?",
    continue: "Go to the terminal",
    terminal: "Lab terminal",
    command: "principles",
    terminalIntro: "A terminal takes written instructions. Enter the command below to look up the security principles used in this lab.",
    pressEnter: "Press Enter or select Run.",
    commandLabel: "Command",
    run: "Run",
    commandError: "Check the command and try again. Type principles.",
    output: "Terminal output",
    review: "Interpret the result",
    reviewIntro: "You've looked up the security principles. Let's apply one to the Finance case.",
    question: "Which principle protects Finance's sign-in data from being read by people without permission?",
    confidentiality: "Confidentiality",
    availability: "Availability",
    correct: "That's right. Confidentiality means only authorized people can read that data. You've completed the first mission. Next, you'll see which devices and services the lab monitors.",
    incorrect: "Availability means keeping systems accessible when people need them. Look back at the terminal output for the principle that covers who can read data.",
    finish: "Continue in guided mode",
    glossary: "Look up lesson terms",
    glossaryAlert: "Alert",
    glossaryAlertDefinition: "A notice that an activity needs investigation.",
    glossaryTerminal: "Terminal",
    glossaryTerminalDefinition: "Where you type instructions and read the simulator's replies.",
  },
};

type Props = {
  lang: AppLanguage;
  alertTitle: string;
  principlesRead: boolean;
  output: ReactNode;
  onRunCommand: (command: string) => void;
  onBack: () => void;
  onFinish: (skipped: boolean) => void;
};

export function FirstLesson({ lang, alertTitle, principlesRead, output, onRunCommand, onBack, onFinish }: Props) {
  const t = copy[lang];
  const [step, setStep] = useState<"alert" | "terminal" | "review">("alert");
  const [decision, setDecision] = useState<"verify" | "trust" | null>(null);
  const [answer, setAnswer] = useState<"confidentiality" | "availability" | null>(null);
  const [input, setInput] = useState("");
  const [invalidCommand, setInvalidCommand] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const stepIndex = step === "alert" ? 0 : step === "terminal" ? 1 : 2;
  const mentor = step === "alert" ? t.opening : step === "terminal" ? t.terminalIntro : t.reviewIntro;

  useEffect(() => {
    heading.current?.focus();
  }, [step]);

  return (
    <div className="min-h-screen bg-slate-950 px-4 pb-24 pt-6 text-slate-100 sm:px-8 sm:pt-10">
      <div className="mx-auto max-w-2xl">
        <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-slate-800 pb-4">
          <Button type="button" variant="ghost" size="sm" onClick={onBack} className="gap-2 text-slate-300">
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            {t.back}
          </Button>
          <span className="mr-auto text-sm font-medium text-slate-400">{t.lab}</span>
          <Button type="button" variant="ghost" size="sm" onClick={() => onFinish(true)} className="text-slate-400">
            {t.skip}
          </Button>
        </header>

        <main aria-labelledby="cyber-lesson-title" className="space-y-6 pt-8">
          <div>
            <p className="mb-1 text-sm text-slate-400">{lang === "pt" ? "Aula guiada" : "Guided lesson"} · {stepIndex + 1}/{t.steps.length}</p>
            <h1 id="cyber-lesson-title" ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none sm:text-3xl">
              {t.steps[stepIndex]}
            </h1>
          </div>

          <div className="flex items-start gap-4">
            <img src={AI7_PORTRAIT} alt="" width={48} height={48} className="h-12 w-12 rounded-md border border-slate-700 object-cover" />
            <div>
              <p className="text-sm font-semibold text-sky-300">AI-7</p>
              <p className="mt-1 text-sm leading-6 text-slate-300">{mentor}</p>
            </div>
          </div>

          {step === "alert" ? (
            <>
              <section className="rounded-lg border border-slate-700 bg-slate-900 p-4">
                <h2 className="font-medium">{alertTitle}</h2>
                <p className="mt-1 text-sm leading-6 text-slate-300">{t.caseNote}</p>
              </section>
              <fieldset className="space-y-2">
                <legend className="mb-2 font-medium">{t.decision}</legend>
                {(["verify", "trust"] as const).map((option) => (
                  <label key={option} className="flex cursor-pointer items-start gap-3 rounded-md border border-slate-700 px-3 py-2.5 text-sm leading-5 hover:bg-slate-900">
                    <input type="radio" name="finance-alert" checked={decision === option} onChange={() => setDecision(option)} className="mt-0.5 accent-sky-400" />
                    {t[option]}
                  </label>
                ))}
              </fieldset>
              <div aria-live="polite">
                {decision && <p className="border-l-2 border-sky-400/60 pl-3 text-sm leading-6 text-slate-200">{decision === "verify" ? t.verifyFeedback : t.trustFeedback}</p>}
              </div>
              {decision === "verify" && (
                <Button type="button" onClick={() => setStep("terminal")} className="bg-sky-700 text-white hover:bg-sky-600">{t.continue}</Button>
              )}
            </>
          ) : (
            <>
              <section aria-label={t.terminal} className="rounded-lg border border-slate-700 bg-slate-900 p-4">
                {!principlesRead ? (
                  <form
                    className="space-y-3"
                    onSubmit={(event) => {
                      event.preventDefault();
                      const command = toLabCommand(input.trim());
                      if (command !== "principios") {
                        setInvalidCommand(true);
                        return;
                      }
                      onRunCommand(input);
                    }}
                  >
                    <p id="cyber-lesson-command-help" className="text-sm leading-6 text-slate-300">
                      <code className="mr-2 rounded bg-slate-950 px-2 py-1 text-sky-200">{t.command}</code>
                      {t.pressEnter}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <label htmlFor="cyber-lesson-command" className="sr-only">{t.commandLabel}</label>
                      <input
                        id="cyber-lesson-command"
                        value={input}
                        onChange={(event) => {
                          setInput(event.target.value);
                          setInvalidCommand(false);
                        }}
                        aria-describedby={invalidCommand ? "cyber-lesson-command-help cyber-lesson-command-error" : "cyber-lesson-command-help"}
                        aria-invalid={invalidCommand}
                        autoComplete="off"
                        autoCapitalize="off"
                        spellCheck={false}
                        className="min-w-32 flex-1 rounded-md border border-slate-600 bg-slate-950 px-3 py-2 font-mono text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400"
                      />
                      <Button type="submit" className="bg-sky-700 text-white hover:bg-sky-600">{t.run}</Button>
                    </div>
                    {invalidCommand && <p id="cyber-lesson-command-error" role="alert" className="text-sm text-amber-200">{t.commandError}</p>}
                  </form>
                ) : (
                  <>
                    <h2 className="mb-2 text-sm font-semibold text-slate-300">{t.output}</h2>
                    <div role="log" className="rounded-md bg-slate-950 p-3 font-mono text-xs leading-relaxed sm:text-sm">{output}</div>
                  </>
                )}
              </section>

              {step === "terminal" && principlesRead && (
                <Button type="button" autoFocus onClick={() => setStep("review")} className="bg-sky-700 text-white hover:bg-sky-600">{t.review}</Button>
              )}

              {step === "review" && (
                <>
                  <fieldset className="space-y-2">
                    <legend className="mb-2 font-medium">{t.question}</legend>
                    {(["confidentiality", "availability"] as const).map((option) => (
                      <label key={option} className="flex cursor-pointer items-start gap-3 rounded-md border border-slate-700 px-3 py-2.5 text-sm leading-5 hover:bg-slate-900">
                        <input type="radio" name="finance-principle" checked={answer === option} onChange={() => setAnswer(option)} className="mt-0.5 accent-sky-400" />
                        {t[option]}
                      </label>
                    ))}
                  </fieldset>
                  <div aria-live="polite">
                    {answer && <p className="border-l-2 border-sky-400/60 pl-3 text-sm leading-6 text-slate-200">{answer === "confidentiality" ? t.correct : t.incorrect}</p>}
                  </div>
                  {answer === "confidentiality" && (
                    <Button type="button" onClick={() => onFinish(false)} className="bg-sky-700 text-white hover:bg-sky-600">{t.finish}</Button>
                  )}
                </>
              )}
            </>
          )}

          <details className="border-t border-slate-800 pt-4 text-sm text-slate-300">
            <summary className="w-fit cursor-pointer">{t.glossary}</summary>
            <dl className="mt-3 space-y-2 leading-6">
              <div><dt className="font-semibold">{t.glossaryAlert}</dt><dd>{t.glossaryAlertDefinition}</dd></div>
              <div><dt className="font-semibold">{t.glossaryTerminal}</dt><dd>{t.glossaryTerminalDefinition}</dd></div>
            </dl>
          </details>
        </main>
      </div>
    </div>
  );
}
