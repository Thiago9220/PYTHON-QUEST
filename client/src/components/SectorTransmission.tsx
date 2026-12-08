import { useState } from "react";
import { createPortal } from "react-dom";
import { Radio } from "lucide-react";
import { DialogueCutscene } from "@/components/DialogueCutscene";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { localizeSpeaker, SECTOR_TRANSMISSIONS } from "@/lib/campaignStory";

type Props = {
  worldId: string;
  playerId: string;
  themeColor: string;
};

export function SectorTransmission({ worldId, playerId, themeColor }: Props) {
  const { lang } = useLanguage();
  const storageKey = `python_quest_sector_transmission:${playerId}:${worldId}`;
  const [index, setIndex] = useState<number | null>(() =>
    localStorage.getItem(storageKey) === "true" ? null : 0
  );
  const lines = SECTOR_TRANSMISSIONS[worldId];
  if (!lines) return null;

  const line = index === null ? undefined : lines[index];
  const speaker = line && localizeSpeaker(line.speaker, lang);

  return (
    <>
      <Button variant="ghost" className="mt-4 gap-2 text-slate-300" onClick={() => setIndex(0)}>
        <Radio size={16} />
        {lang === "en" ? "Replay sector transmission" : "Rever transmissão do setor"}
      </Button>
      {line && speaker && createPortal(
        <DialogueCutscene
          key={index}
          npc={speaker}
          text={line.text[lang]}
          avatar={line.speaker === "AI-7" ? "/avatars/ai7_guide.png" : speaker.charAt(0)}
          themeColor={line.speaker === "AURORA" ? "#e11d48" : themeColor}
          onComplete={() => {
            if (index !== null && index + 1 < lines.length) {
              setIndex(index + 1);
            } else {
              localStorage.setItem(storageKey, "true");
              setIndex(null);
            }
          }}
        />,
        document.body
      )}
    </>
  );
}
