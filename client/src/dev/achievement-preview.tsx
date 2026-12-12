import { useState } from "react";
import { createRoot } from "react-dom/client";
import { ACHIEVEMENTS_ROOT } from "@/lib/achievements";
import { achievementNotifications } from "@/lib/achievement-notifications";
import { AchievementNotifications } from "@/components/achievement-notifications/AchievementNotifications";
import "../index.css";
import "./achievement-preview.css";

function Preview() {
  const [language, setLanguage] = useState("pt");
  const show = (ids: string[]) => {
    localStorage.setItem("python_quest_lang", language);
    achievementNotifications.clear();
    achievementNotifications.enqueue(
      ids.map(
        (id) => ACHIEVEMENTS_ROOT.find((achievement) => achievement.id === id)!,
      ),
    );
    // A bancada mantém o aviso aberto para inspeção; somente aqui o relógio é pausado.
    achievementNotifications.pause("art-review");
  };
  return (
    <main className="archive-preview">
      <div className="archive-preview__scene" />
      <header className="archive-preview__hud">
        <span>PYTHON QUEST</span>
        <span>AI–7 / TERMINAL ALPHA</span>
        <span>01 / CONEXÃO ESTABELECIDA</span>
      </header>
      <section className="archive-preview__controls">
        <p>DIREÇÃO DE ARTE / REGISTROS DO OPERADOR</p>
        <h1>
          O sistema se lembra
          <br />
          do que você fez.
        </h1>
        <p>
          Prévia isolada do componente real. Não desbloqueia conquistas nem
          altera o progresso.
        </p>
        <label>
          Idioma{" "}
          <select
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
          >
            <option value="pt">Português</option>
            <option value="en">English</option>
          </select>
        </label>
        <div>
          <button onClick={() => show(["first_query"])}>Primeiro Script</button>
          <button onClick={() => show(["boss_aurora"])}>AURORA</button>
          <button onClick={() => show(["boss_aurora_minibosses"])}>
            Título longo
          </button>
        </div>
        <div>
          <button
            onClick={() => show(["first_query", "bug_hunter", "boss_aurora"])}
          >
            Fila de três
          </button>
          <button onClick={() => achievementNotifications.resume("art-review")}>
            Reproduzir temporização
          </button>
          <button onClick={() => achievementNotifications.clear()}>
            Limpar prévia
          </button>
        </div>
      </section>
      <div className="archive-preview__crosshair" aria-hidden="true">
        +
      </div>
      <AchievementNotifications silent />
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<Preview />);
