import { Link } from "@tanstack/react-router";
import { tw } from "@/lib/tw";
import type { ArticleLang } from "@/lib/translation";

const quiet =
  "text-[var(--rd-text-3)] no-underline hover:text-[var(--rd-text)]";
const current = "text-[var(--rd-text)]";

/**
 * Two words on the date line. The page you are on is plain text. The other
 * one is a link. No pill, no flag, no menu.
 */
export function LanguageSwitch({
  lang,
  year,
  month,
  slug,
  child,
}: {
  lang: ArticleLang;
  year: string;
  month: string;
  slug: string;
  child?: string;
}) {
  const vi =
    lang === "vi" ? (
      <span lang="vi" aria-current="true" className={current}>
        Tiếng Việt
      </span>
    ) : child ? (
      <Link
        to="/$year/$month/$slug/$child/"
        params={{ year, month, slug, child }}
        hrefLang="vi"
        lang="vi"
        className={quiet}
      >
        Tiếng Việt
      </Link>
    ) : (
      <Link
        to="/$year/$month/$slug/"
        params={{ year, month, slug }}
        hrefLang="vi"
        lang="vi"
        className={quiet}
      >
        Tiếng Việt
      </Link>
    );

  const en =
    lang === "en" ? (
      <span lang="en" aria-current="true" className={current}>
        English
      </span>
    ) : child ? (
      <Link
        to="/en/$year/$month/$slug/$child/"
        params={{ year, month, slug, child }}
        hrefLang="en"
        lang="en"
        className={quiet}
      >
        English
      </Link>
    ) : (
      <Link
        to="/en/$year/$month/$slug/"
        params={{ year, month, slug }}
        hrefLang="en"
        lang="en"
        className={quiet}
      >
        English
      </Link>
    );

  return (
    <nav
      aria-label="Language"
      className="ml-auto inline-flex items-baseline gap-1.5"
    >
      {vi}
      <span aria-hidden="true" className="text-[var(--rd-text-4)]">
        /
      </span>
      {en}
      {lang === "en" ? (
        <span
          className={`${tw.label} ml-1.5`}
          title="Machine-translated from the Vietnamese original."
        >
          Translated by AI
        </span>
      ) : null}
    </nav>
  );
}
