import { SectionHead } from "@duyet/components/editorial/SectionHead";
import { ArrowUpRight } from "lucide-react";

interface ElsewhereLink {
  title: string;
  description: string;
  url: string;
}

function ElsewhereCards({ elsewhere }: { elsewhere: ElsewhereLink[] }) {
  return (
    <div>
      <SectionHead title="Elsewhere" />
      <ul className="m-0 grid list-none grid-cols-1 gap-2 p-0">
        {elsewhere.map((e) => (
          <li key={e.title}>
            <a
              className="group flex min-w-0 flex-wrap items-baseline gap-x-3 text-inherit no-underline"
              href={e.url}
              target="_blank"
              rel="noreferrer"
            >
              <span className="inline-flex items-center gap-1 text-[0.9375rem] decoration-[var(--rd-text-4)] underline-offset-[3px] group-hover:underline">
                {e.title}
                <ArrowUpRight size={13} />
              </span>
              <span className="text-[0.9375rem] text-[var(--rd-text-3)]">
                {e.description}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export { ElsewhereCards };
