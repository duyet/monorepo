import { WordArt } from "@duyet/components/art/ArtCanvas";
import { Link } from "@tanstack/react-router";
import { tw } from "../lib/tw";

const SOCIALS = [
  { href: "https://github.com/duyet", label: "GitHub" },
  { href: "https://x.com/_duyet", label: "X" },
  { href: "https://linkedin.com/in/duyet", label: "LinkedIn" },
];

export function HomeHero() {
  return (
    <section className={`${tw.wrap} pt-10 sm:pt-16`}>
      <WordArt word="duyet" />
      <h1 className="mt-5 mb-0 text-[1.75rem] leading-[1.15] font-medium tracking-[-0.03em] text-balance text-[var(--rd-text)] sm:text-[2rem]">
        AI/Data Engineer, building agent workflows and the data platform
        underneath them.
      </h1>
      <nav
        className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2"
        aria-label="Social"
      >
        <Link to="/about" className={tw.btnPrimary}>
          About me
        </Link>
        {SOCIALS.map(({ href, label }) => (
          <a key={href} href={href} className={`${tw.link} max-sm:py-2`}>
            {label}
          </a>
        ))}
      </nav>
    </section>
  );
}
