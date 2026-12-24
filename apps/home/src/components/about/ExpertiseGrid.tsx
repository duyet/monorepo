import { Reveal } from "@duyet/components";
import { SectionHead } from "@duyet/components/editorial/SectionHead";
import { SoftLabel } from "../SoftLabel";

interface ExpertiseItem {
  area: string;
  yr: string;
  desc: string;
  tools: string[];
}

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
            className="flex flex-col border-t border-[var(--rd-border-2)] pt-5"
          >
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="m-0 text-[0.9375rem] font-medium">{e.area}</h3>
              <span className="font-mono text-[var(--rd-text-3)] text-xs shrink-0">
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
          </Reveal>
        ))}
      </div>
    </div>
  );
}

export { ExpertiseGrid };
