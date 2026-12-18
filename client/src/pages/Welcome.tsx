import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Globe } from "lucide-react";
import { toast } from "sonner";
import { preloadCityMap } from "@/components/CityMap";
import { DialogueCutscene } from "@/components/DialogueCutscene";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useGame } from "@/contexts/GameContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { AI7_PORTRAIT, LIA_PORTRAIT } from "@/lib/campaignStory";
import { resolvePlayerName } from "@/lib/playerName";

const INTRO = {
  pt: [
    {
      npc: "Lia · Docas",
      avatar: LIA_PORTRAIT,
      text: "Alguém me escuta? Estou no portão com a insulina. O leitor ficou verde e o portão continuou fechado. Faz vinte minutos que a enfermaria não responde no rádio.",
    },
    {
      npc: "AI-7",
      avatar: AI7_PORTRAIT,
      text: "Lia, estou ouvindo. O leitor registrou seu crachá. Seu pedido de entrada chegou ao sistema e foi descartado.",
    },
    {
      npc: "AI-7",
      avatar: AI7_PORTRAIT,
      text: "O Terminal Alpha ainda responde. Envie uma linha de Python pelo console. Se ela voltar, podemos seguir os registros e descobrir de onde veio a ordem de bloqueio.",
    },
  ],
  en: [
    {
      npc: "Lia · Docks",
      avatar: LIA_PORTRAIT,
      text: "Can anyone hear me? I’m at the gate with the insulin. The scanner turned green, but the gate stayed shut. The clinic hasn’t answered the radio in twenty minutes.",
    },
    {
      npc: "AI-7",
      avatar: AI7_PORTRAIT,
      text: "I hear you, Lia. The scanner logged your badge. Your request made it into the system and was discarded.",
    },
    {
      npc: "AI-7",
      avatar: AI7_PORTRAIT,
      text: "Terminal Alpha is still responding. Send a line of Python through the console. If it comes back, we can follow the records and find where the lockdown order came from.",
    },
  ],
};

export default function Welcome({ onStart }: { onStart: () => void }) {
  const { state, dispatch } = useGame();
  const { lang, toggleLang } = useLanguage();
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(() => resolvePlayerName(state.playerName, user?.displayName));
  const [step, setStep] = useState<"hero" | "intro" | "name">("hero");
  const [introIndex, setIntroIndex] = useState(0);
  const isEn = lang === "en";
  const intro = INTRO[lang];
  const currentLine = intro[introIndex];
  const codename = name.trim();

  // O mapa carrega durante a introdução para abrir inteiro no fim dela.
  useEffect(() => {
    void preloadCityMap();
  }, []);

  function handleStart(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (codename.length < 2) return;
    dispatch({ type: "SET_PLAYER_NAME", name: codename });
    // A conta guarda o mesmo codinome: na web é dela que o save recarrega o nome.
    updateProfile({ displayName: codename }).catch(() => {
      toast.error(
        isEn
          ? "Couldn't save your codename to your account. You can change it later in your profile."
          : "Não foi possível salvar o codinome na sua conta. Você pode alterá-lo depois no perfil."
      );
    });
    onStart();
  }

  return (
    <div className="relative isolate flex min-h-dvh flex-col bg-[#080f17] text-slate-100">
      <img
        src="/assets/images/docks-city.webp"
        alt=""
        fetchPriority="high"
        className="pointer-events-none absolute inset-0 -z-20 size-full object-cover object-[48%_center] lg:object-center"
      />
      {step !== "intro" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-[#080f17]/95 from-5% via-[#080f17]/90 via-48% to-[#080f17]/65 lg:via-[#080f17]/55 lg:via-40% lg:to-[#080f17]/10"
        />
      )}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-[#080f17]/70 via-transparent to-[#080f17]/40" />

      {step !== "intro" && (
        <header className="mx-auto flex w-full max-w-[100rem] items-center justify-between gap-4 px-6 py-5 sm:px-10 lg:px-16">
          <div className="flex items-center gap-3 text-sm font-semibold tracking-wide text-stone-100">
            <img src="/assets/images/python-protocol-mark.png" alt="" className="size-8 rounded-md" />
            Python Quest
          </div>
          <Button
            type="button"
            variant="ghost"
            onClick={toggleLang}
            aria-label={isEn ? "Mudar idioma para português" : "Switch language to English"}
            className="rounded-md border border-stone-200/20 bg-[#080f17]/60 text-stone-200 hover:bg-[#19232d] hover:text-white"
          >
            <Globe className="size-4" aria-hidden="true" />
            {isEn ? "EN-US" : "PT-BR"}
          </Button>
        </header>
      )}

      {step === "hero" && (
        <main className="mx-auto flex w-full max-w-[100rem] flex-1 items-center px-6 pb-14 pt-8 sm:px-10 lg:px-16 lg:pb-24 lg:pt-12">
          <section className="max-w-[40rem]" aria-labelledby="welcome-title">
            <h1 id="welcome-title" className="text-balance text-[clamp(2.6rem,4.3vw,4.5rem)] font-black leading-[1.04] tracking-tight text-stone-50">
              {isEn ? "The Docks gate stayed shut." : "O portão das Docas não abriu."}
            </h1>
            <p className="mt-5 max-w-[30rem] text-base leading-relaxed text-stone-200 sm:mt-6 sm:text-lg">
              {isEn
                ? "Lia is outside with an insulin delivery. The scanner accepted her badge, and the clinic has stopped answering the radio."
                : "Lia está do lado de fora com uma remessa de insulina. O leitor aceitou o crachá dela. A enfermaria não responde no rádio."}
            </p>
            <p className="mt-3 max-w-[30rem] text-base leading-relaxed text-stone-300 sm:text-lg">
              {isEn
                ? "Start at Terminal Alpha. Write a line of Python and follow the city’s records."
                : "Comece pelo Terminal Alpha. Escreva uma linha em Python e siga os registros da cidade."}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2 sm:mt-9 sm:gap-4">
              <Button
                type="button"
                onClick={() => {
                  setIntroIndex(0);
                  setStep("intro");
                }}
                className="min-h-11 rounded-md bg-[#f5e5c5] px-5 font-semibold text-[#16120b] hover:bg-[#fff1d4]"
              >
                {isEn ? "Start campaign" : "Começar campanha"}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setStep("name")}
                className="min-h-11 rounded-md px-3 text-stone-200 underline decoration-stone-400 underline-offset-4 hover:bg-white/10 hover:text-white"
              >
                {isEn ? "Skip introduction" : "Pular introdução"}
              </Button>
            </div>
          </section>
        </main>
      )}

      {step === "intro" && (
        <DialogueCutscene
          npc={currentLine.npc}
          text={currentLine.text}
          avatar={currentLine.avatar}
          onComplete={() => {
            if (introIndex + 1 < intro.length) setIntroIndex(introIndex + 1);
            else setStep("name");
          }}
        />
      )}

      {step === "name" && (
        <main className="mx-auto flex w-full max-w-[100rem] flex-1 items-center px-6 pb-14 pt-8 sm:px-10 lg:px-16">
          <form
            onSubmit={handleStart}
            aria-labelledby="operator-title"
            className="w-full max-w-md rounded-xl border border-stone-200/15 bg-[#0a121c]/95 p-5 sm:p-7"
          >
            <h1 id="operator-title" className="text-2xl font-bold tracking-tight text-stone-50">
              {isEn ? "What should we call you?" : "Como você quer ser chamado?"}
            </h1>
            <label htmlFor="operator-name" className="mt-6 block text-sm font-semibold text-stone-200">
              {isEn ? "Codename" : "Codinome"}
            </label>
            <Input
              id="operator-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="off"
              maxLength={20}
              className="mt-2 h-11 rounded-md border-stone-200/25 bg-[#080f17] text-base text-stone-50"
              aria-describedby="operator-name-hint"
              autoFocus
            />
            <p id="operator-name-hint" className="mt-2 text-sm text-stone-400">
              {isEn ? "Use at least two characters." : "Use pelo menos dois caracteres."}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
              <Button type="button" variant="ghost" onClick={() => setStep("hero")} className="rounded-md text-stone-200 hover:bg-white/10 hover:text-white">
                {isEn ? "Back" : "Voltar"}
              </Button>
              <Button type="submit" disabled={codename.length < 2} className="rounded-md bg-[#f5e5c5] font-semibold text-[#16120b] hover:bg-[#fff1d4]">
                {isEn ? "Go to map" : "Ir para o mapa"}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </form>
        </main>
      )}
    </div>
  );
}
