import { useLanguage } from "@/contexts/LanguageContext";
import type { CampaignMilestone } from "@/lib/campaignMilestones";
import { getSpeakerAvatar, localizeSpeaker } from "@/lib/campaignStory";

export function CampaignLog({ entries }: { entries: readonly CampaignMilestone[] }) {
  const { lang } = useLanguage();

  return (
    <ol className="divide-y divide-slate-700/70">
      {[...entries].reverse().map(({ challengeId, speaker, text }) => {
        const avatar = getSpeakerAvatar(speaker, lang);
        return (
          <li key={challengeId} className="flex items-start gap-3 py-3">
            <img src={avatar} alt="" className="size-9 shrink-0 rounded object-cover" />
            <div>
              <p className="text-xs text-slate-400">{localizeSpeaker(speaker, lang)}</p>
              <p className="text-sm font-medium text-slate-100">{text[lang].title}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-300">{text[lang].reply}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
