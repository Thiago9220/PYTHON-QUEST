import { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useGame } from "@/contexts/GameContext";
import {
  useLanguage,
  isScreenShakeEnabled,
  setScreenShakeEnabled,
} from "@/contexts/LanguageContext";
import { soundManager } from "@/lib/sounds";
import { toggleDesktopFullscreen } from "@/lib/platform";
import { applyCodeFontSize, CODE_FONT_SIZE_KEY, CODE_FONT_SIZES, getCodeFontSize } from "@/lib/codeFontSize";
import { PLAY_MODES, setPlayMode, setShowXp, usePlayMode, useShowXp } from "@/lib/progression/preferences";
import type { PlayMode } from "@/lib/progression/types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: Props) {
  const { state, dispatch } = useGame();
  const { lang, setLang, t } = useLanguage();
  const playMode = usePlayMode();
  const showXp = useShowXp();
  const modeLabels = {
    story: t("campaignModeStory"),
    learning: t("campaignModeLearning"),
    explore: t("campaignModeExplore"),
  };
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [volume, setVolume] = useState(() => Math.round(soundManager.volume * 100));
  const [shakeEnabled, setShakeEnabled] = useState(() => isScreenShakeEnabled());
  const [codeFontSize, setCodeFontSize] = useState(getCodeFontSize);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;

    setVolume(Math.round(soundManager.volume * 100));
    setShakeEnabled(isScreenShakeEnabled());
    setCodeFontSize(getCodeFontSize());
    dialog.showModal();
    return () => dialog.close();
  }, [isOpen]);

  const handleVolumeChange = (value: number) => {
    setVolume(value);
    soundManager.setVolume(value / 100);
  };

  const handleToggleShake = (checked: boolean) => {
    setShakeEnabled(checked);
    setScreenShakeEnabled(checked);
  };

  return (
    <dialog
      ref={dialogRef}
      role={isOpen ? "dialog" : undefined}
      aria-labelledby={id + "-title"}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key !== "F11") event.stopPropagation();
      }}
      className="ops-theme m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-md overflow-y-auto border border-ops-line bg-ops-panel text-ops-ink backdrop:bg-[#0a0d0d]/80"
    >
      <div>
        <header className="flex items-center justify-between gap-4 border-b border-slate-700 px-5 py-3 sm:px-6">
          <h2 id={id + "-title"} className="font-archive text-[20px] uppercase leading-none tracking-[0.08em]">
            {t("settingsTitle")}
          </h2>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label={t("close")}
            title={t("close")}
            className="text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <X aria-hidden="true" />
          </Button>
        </header>

        <div className="divide-y divide-slate-700/65 px-5 text-sm sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-4">
            <span id={id + "-language"} className="font-medium">
              {t("languageLabel")}
            </span>
            <div
              role="group"
              aria-labelledby={id + "-language"}
              className="flex gap-1 rounded-md border border-slate-700 p-0.5"
            >
              <Button
                type="button"
                variant="ghost"
                size="sm"
                lang="pt-BR"
                aria-pressed={lang === "pt"}
                onClick={() => setLang("pt")}
                className="text-slate-300 hover:bg-white/5 hover:text-white aria-pressed:bg-sky-400/15 aria-pressed:text-sky-200"
              >
                Português
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                lang="en"
                aria-pressed={lang === "en"}
                onClick={() => setLang("en")}
                className="text-slate-300 hover:bg-white/5 hover:text-white aria-pressed:bg-sky-400/15 aria-pressed:text-sky-200"
              >
                English
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 py-4">
            <label htmlFor={id + "-campaign-mode"} className="font-medium">{t("campaignMode")}</label>
            <select
              id={id + "-campaign-mode"}
              value={playMode}
              onChange={(event) => setPlayMode(event.currentTarget.value as PlayMode)}
              className="rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 text-slate-100 focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              {PLAY_MODES.map((mode) => <option key={mode} value={mode}>{modeLabels[mode]}</option>)}
            </select>
          </div>

          <div className="flex items-center justify-between gap-4 py-4">
            <label htmlFor={id + "-campaign-xp"} className="font-medium">{t("campaignShowXp")}</label>
            <Switch id={id + "-campaign-xp"} checked={showXp} onCheckedChange={setShowXp} />
          </div>

          <div className="flex items-center justify-between gap-4 py-4">
            <label htmlFor={id + "-audio"} className="font-medium">
              {t("audioEnabledLabel")}
            </label>
            <Switch
              id={id + "-audio"}
              checked={!state.isMuted}
              onCheckedChange={() => dispatch({ type: "TOGGLE_MUTE" })}
              className="data-[state=unchecked]:bg-slate-600"
            />
          </div>

          <div className="space-y-2 py-4">
            <div className="flex items-center justify-between gap-4">
              <label htmlFor={id + "-volume"} className="font-medium">
                {t("musicVolumeLabel")}
              </label>
              <span aria-hidden="true" className="text-slate-400 tabular-nums">
                {volume}%
              </span>
            </div>
            <input
              id={id + "-volume"}
              type="range"
              min={0}
              max={100}
              value={volume}
              aria-valuetext={volume + "%"}
              disabled={state.isMuted}
              onChange={(event) => handleVolumeChange(Number(event.target.value))}
              className="block w-full cursor-pointer accent-sky-400 disabled:cursor-default disabled:opacity-40"
            />
          </div>

          <div className="flex items-center justify-between gap-4 py-4">
            <label htmlFor={id + "-code-font"} className="font-medium">{t("codeFontSizeLabel")}</label>
            <select
              id={id + "-code-font"}
              value={codeFontSize}
              onChange={(event) => {
                const size = Number(event.currentTarget.value);
                setCodeFontSize(size);
                localStorage.setItem(CODE_FONT_SIZE_KEY, String(size));
                applyCodeFontSize(size);
              }}
              className="shrink-0 rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 text-slate-100 focus-visible:outline-2 focus-visible:outline-sky-400"
            >
              {CODE_FONT_SIZES.map((size) => <option key={size} value={size}>{size} px</option>)}
            </select>
          </div>

          <div className="flex items-center justify-between gap-4 py-4">
            <div>
              <label htmlFor={id + "-shake"} className="font-medium">
                {t("screenShakeLabel")}
              </label>
              <p id={id + "-shake-desc"} className="mt-1 text-xs leading-relaxed text-slate-400">
                {t("screenShakeDesc")}
              </p>
            </div>
            <Switch
              id={id + "-shake"}
              aria-describedby={id + "-shake-desc"}
              checked={shakeEnabled}
              onCheckedChange={handleToggleShake}
              className="data-[state=unchecked]:bg-slate-600"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-4">
            <span id={id + "-fullscreen"} className="font-medium">
              {t("fullscreenLabel")}
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              aria-labelledby={id + "-fullscreen-action " + id + "-fullscreen"}
              aria-keyshortcuts="F11"
              onClick={() => void toggleDesktopFullscreen()}
              className="border-slate-700 bg-transparent text-slate-200 hover:bg-white/5 hover:text-white"
            >
              <span id={id + "-fullscreen-action"}>{t("toggleFullscreenBtn")}</span>
              <kbd aria-hidden="true" className="ml-1 text-xs font-normal text-slate-400">F11</kbd>
            </Button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
