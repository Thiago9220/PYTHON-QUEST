import type { ReactNode } from "react";
import { ArrowRight, type LucideIcon } from "lucide-react";

type DiagramStep = {
  icon: LucideIcon;
  title: string;
  description: string;
  detail: string;
};

type TutorialDiagramProps = {
  title: string;
  steps: DiagramStep[];
  caption: ReactNode;
};

export function TutorialDiagram({ title, steps, caption }: TutorialDiagramProps) {
  return (
    <figure className="rounded-2xl border border-slate-700 bg-slate-950 p-4 sm:p-5">
      <figcaption className="mb-4 text-base font-semibold text-slate-100">{title}</figcaption>
      <ol className="m-0 flex list-none flex-col gap-7 p-0 sm:flex-row">
        {steps.map(({ icon: Icon, title, description, detail }, index) => (
          <li
            key={title}
            className="relative flex min-w-0 flex-1 flex-col rounded-xl border border-slate-700 bg-slate-900 p-3"
          >
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-100">
              <Icon className="size-4 shrink-0 text-sky-300" aria-hidden="true" />
              {title}
            </div>
            <p className="mb-3 text-sm leading-relaxed text-slate-300">{description}</p>
            <code className="mt-auto block break-words rounded-md bg-slate-950 px-2 py-1.5 text-xs text-sky-200">
              {detail}
            </code>
            {index < steps.length - 1 && (
              <ArrowRight
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-[23px] left-1/2 size-4 -translate-x-1/2 rotate-90 text-sky-400 sm:-right-[23px] sm:bottom-auto sm:left-auto sm:top-1/2 sm:translate-x-0 sm:-translate-y-1/2 sm:rotate-0"
              />
            )}
          </li>
        ))}
      </ol>
      <p className="mt-4 border-t border-slate-700 pt-3 text-sm leading-relaxed text-slate-300">
        {caption}
      </p>
    </figure>
  );
}
