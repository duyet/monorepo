import { Reveal } from "@duyet/components";
import { SectionHead } from "@duyet/components/editorial/SectionHead";
import { SoftLabel } from "../SoftLabel";
import { AtelierMark } from "./AtelierMark";

interface ExpertiseItem {
  area: string;
  yr: string;
  desc: string;
  tools: string[];
}

/** One drawing per area, in the atelier language, picked for what the area is. */
const AREA_MARK: Record<
  string,
  {
    variant: "collage" | "astrolabe" | "dots" | "grid";
    palette: "Clay" | "Sage" | "Slate";
    seed: number;
  }
> = {
  "Data Engineering": { variant: "grid", palette: "Clay", seed: 41 },
  "DevOps & Observability": { variant: "dots", palette: "Sage", seed: 43 },
  "AI Agent Engineering": { variant: "astrolabe", palette: "Slate", seed: 47 },
  "Frontend & UI": { variant: "collage", palette: "Sage", seed: 53 },
  "Cloud Infrastructure": { variant: "dots", palette: "Slate", seed: 59 },
  "Backend & APIs": { variant: "grid", palette: "Slate", seed: 61 },
  "Open Source": { variant: "collage", palette: "Clay", seed: 67 },
};

interface ExpertiseGridProps {
  expertise: ExpertiseItem[];
  experienceYears: string;
}

function ExpertiseGrid({ expertise, experienceYears }: ExpertiseGridProps) {
  return (
    <div>
      <SectionHead eyebrow="Capabilities" title="Areas of expertise" />
      <p className="m-0 mb-6 text-[0.9375rem] leading-[1.6] text-[var(--rd-text-2)]">
        {experienceYears} across data platforms, the warehouse, observability,
        and the tools on top.
      </p>
      <div className="grid gap-7">
        {expertise.map((e, i) => (
          <Reveal
            key={e.area}
            delay={i * 50}
            className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-4 border-t border-[var(--rd-border-2)] pt-5"
          >
            {AREA_MARK[e.area] ? (
              <AtelierMark
                variant={AREA_MARK[e.area].variant}
                palette={AREA_MARK[e.area].palette}
                seed={AREA_MARK[e.area].seed}
                className="h-14"
              />
            ) : (
              <span />
            )}
            <div className="min-w-0">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="m-0 text-[0.9375rem] font-medium">{e.area}</h3>
                <span className="shrink-0 font-mono text-[var(--rd-text-3)] text-xs">
                  {e.yr}
                </span>
              </div>
              <p className="mt-1 mb-0 text-[0.9375rem] leading-[1.6] text-[var(--rd-text-2)]">
                {e.desc}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {e.tools.map((t) => (
                  <SoftLabel key={t}>{t}</SoftLabel>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

export { ExpertiseGrid };
