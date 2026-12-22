import { WordArt } from "@duyet/components/art/ArtCanvas";
import { tw } from "@duyet/components/editorial/tw";
import { createFileRoute } from "@tanstack/react-router";
import { KOFI_PROFILE_URL, KOFI_URL } from "../lib/site";

export const Route = createFileRoute("/")({
  component: Page,
});

function Page() {
  return (
    <section className="flex flex-1 flex-col items-center px-4 py-10 sm:px-6 sm:py-12">
      {/* my-auto centers the block when there is room; both auto margins clamp
          to 0 when content overflows, so the sticky header can never cover the
          top padding. */}
      <div className="my-auto flex w-full max-w-[640px] flex-col gap-8 sm:gap-10">
        <header>
          <WordArt word="coffee" className="mb-5" />
          <h1 className={tw.pageTitle}>Buy me a coffee</h1>
          <p className={tw.lead}>
            If something here helped you, a small tip keeps everything up and
            running. Or if you're just feeling generous — either way, the coffee
            keeps flowing. Thank you!
          </p>
        </header>

        <div className="w-full overflow-hidden border border-border bg-card">
          <iframe
            id="kofiframe"
            src={KOFI_URL}
            title="duyet"
            loading="lazy"
            className="block h-[clamp(480px,calc(100dvh-24rem),712px)] w-full border-none bg-[#f9f9f9] p-1 dark:bg-[#1a1a1a]"
          />
        </div>

        <a
          href={KOFI_PROFILE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm underline underline-offset-4 transition-colors hover:text-[var(--rd-text)]"
        >
          Widget not loading? Open ko-fi.com/duyet
        </a>
      </div>
    </section>
  );
}
