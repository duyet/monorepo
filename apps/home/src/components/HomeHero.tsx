import { tw } from "../lib/tw";
import { HeroStory } from "./HeroStory";

const SOCIALS = [
  { href: "https://github.com/duyet", label: "GitHub" },
  { href: "https://x.com/_duyet", label: "X" },
  { href: "https://linkedin.com/in/duyet", label: "LinkedIn" },
];

export function HomeHero() {
  return (
    <section className={`${tw.wrap} pt-12`}>
      <h1 className={tw.display}>AI/Data Engineer</h1>
      <p className={`${tw.leadBare} mt-1 mb-3.5`}>
        I&apos;m Duyet. Years on data platforms and the warehouse, then AI
        agents on top of that data.
      </p>
      <HeroStory />
      <nav className="mt-3.5 flex flex-wrap gap-x-4" aria-label="Social">
        {SOCIALS.map(({ href, label }) => (
          <a key={href} href={href} className={`${tw.link} max-sm:py-2`}>
            {label}
          </a>
        ))}
      </nav>
    </section>
  );
}
