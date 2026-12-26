import type { Post } from "@duyet/interfaces";
import type { TOCItem } from "@duyet/libs/extractHeadings";
import { cn } from "@duyet/libs/utils";
import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import * as runtime from "react/jsx-runtime";
import { useCustomComponents } from "@/components/custom/use-custom-components";
import { mdxComponents } from "@/components/MdxComponents";
import { embedXPosts, TWITTER_WIDGETS_SRC } from "@/lib/x-embed";
import { LiveWidget } from "../../../components/LiveWidget";
import { OldPostWarning } from "./-old-post-warning";
import { Snippet } from "./-snippet";

interface ContentPost extends Post {
  isMDX?: boolean;
  mdxSource?: string;
  headings?: TOCItem[];
  markdown_content?: string;
  edit_url?: string;
  widgets?: Record<string, string>;
}

interface MDXContentProps {
  components?: typeof mdxComponents;
}

// MDX compiled component cache
const mdxCache = new Map<
  string,
  Promise<React.ComponentType<MDXContentProps>>
>();

// Minimal hljs grammar for ```prompt blocks: highlights /slash-commands only.
// Register as a factory `(hljs) => definition`. Passing the returned object
// throws `languageDefinition.bind is not a function` (minified: `r.bind is
// not a function`) and crashes every .mdx post that uses ```prompt.
function promptLanguage() {
  return {
    name: "prompt",
    disableAutodetect: true,
    case_insensitive: false,
    contains: [{ scope: "built_in", begin: /^\/[A-Za-z][\w:-]*/ }],
  };
}

let highlightLanguagesPromise:
  | Promise<Record<string, typeof promptLanguage>>
  | undefined;

async function getHighlightLanguages() {
  if (!highlightLanguagesPromise) {
    highlightLanguagesPromise = import("lowlight").then(({ common }) => ({
      ...common,
      prompt: promptLanguage,
    }));
  }
  return highlightLanguagesPromise;
}

async function compileMDX(
  source: string
): Promise<React.ComponentType<MDXContentProps>> {
  const [
    { compile, run },
    highlightLanguages,
    rehypeHighlight,
    rehypeKatex,
    rehypeSlug,
    remarkGfm,
    remarkMath,
  ] = await Promise.all([
    import("@mdx-js/mdx"),
    getHighlightLanguages(),
    import("rehype-highlight").then((module) => module.default),
    import("rehype-katex").then((module) => module.default),
    import("rehype-slug").then((module) => module.default),
    import("remark-gfm").then((module) => module.default),
    import("remark-math").then((module) => module.default),
    import("katex/dist/contrib/mhchem.min.js"),
    import("katex/dist/katex.min.css"),
    import("@/styles/highlight.css"),
  ]);

  const code = await compile(source, {
    outputFormat: "function-body",
    remarkPlugins: [remarkGfm, remarkMath],
    rehypePlugins: [
      rehypeSlug,
      rehypeKatex,
      // Only highlight blocks with an explicit language: with every common
      // grammar registered, autodetect mis-colours plain blocks (an ascii tree
      // becomes "graphql"), so detection stays off.
      [rehypeHighlight, { detect: false, languages: highlightLanguages }],
    ],
  });

  const { default: MDXContent } = await run(String(code), {
    ...runtime,
    Fragment,
    baseUrl: import.meta.url,
  });

  return MDXContent as React.ComponentType<MDXContentProps>;
}

// Shared editorial typeset classes — narrow measure, generous leading, and
// token-driven theming are handled by typeset.css (`.typeset .typeset-blog`)
// plus the `.post-reader` layout grid in styles/post-reader.css. Here we only
// keep pre overflow behaviour and let the renderer pick up the rest.
const typesetClassName = cn(
  "typeset typeset-blog",
  "max-w-none",
  "[&>pre]:overflow-x-auto"
);

const COPY_ICON =
  '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
const CHECK_ICON =
  '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';

/**
 * Adds a copy button to every <pre> in the rendered article. Runs after
 * render for both the static-HTML and MDX paths, which only emit plain
 * pre/code markup.
 */
function useCodeCopyButtons() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    for (const pre of root.querySelectorAll("pre")) {
      if (pre.querySelector(".code-copy")) continue;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "code-copy";
      button.setAttribute("aria-label", "Copy code");
      button.innerHTML = COPY_ICON;
      button.addEventListener("click", () => {
        const code = pre.querySelector("code");
        navigator.clipboard.writeText(code?.innerText ?? pre.innerText);
        button.innerHTML = CHECK_ICON;
        setTimeout(() => {
          button.innerHTML = COPY_ICON;
        }, 1500);
      });
      pre.appendChild(button);
    }
  });

  return ref;
}

type TwitterWidgets = {
  widgets?: { load: (el?: HTMLElement) => void };
};

/** Load widgets.js once and re-scan embeds when the post body changes. */
function useTwitterWidgets() {
  useEffect(() => {
    const win = window as Window & { twttr?: TwitterWidgets };
    const load = () => {
      win.twttr?.widgets?.load();
    };

    if (win.twttr?.widgets) {
      load();
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${TWITTER_WIDGETS_SRC}"]`
    );
    if (existing) {
      existing.addEventListener("load", load);
      return () => existing.removeEventListener("load", load);
    }

    const script = document.createElement("script");
    script.src = TWITTER_WIDGETS_SRC;
    script.async = true;
    script.addEventListener("load", load);
    document.body.appendChild(script);
    return () => script.removeEventListener("load", load);
  });
}

/**
 * Prebuilt HTML carries KaTeX markup for math. Without the stylesheet every
 * formula shows twice (MathML and unstyled HTML). Loaded only when needed.
 */
function useKatexStyles(html: string) {
  const hasMath = html.includes('class="katex');
  useEffect(() => {
    if (hasMath) import("katex/dist/katex.min.css");
  }, [hasMath]);
}

function StaticArticle({ html }: { html: string }) {
  const ref = useRef<HTMLElement>(null);
  const customComponents = useCustomComponents(ref, html);
  // React writes innerHTML again when this object changes, and that would
  // wipe the mounted components.
  const inner = useMemo(() => ({ __html: html }), [html]);

  return (
    <>
      <article
        ref={ref}
        className={typesetClassName}
        dangerouslySetInnerHTML={inner}
      />
      {customComponents}
    </>
  );
}

function MDXArticle({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const customComponents = useCustomComponents(ref, null);

  return (
    <>
      <article ref={ref} className={typesetClassName}>
        {children}
      </article>
      {customComponents}
    </>
  );
}

/** SSR always paints prebuilt HTML. MDX compiles after mount (no Suspense blank). */
function ProgressiveMDX({
  source,
  html,
}: {
  source: string;
  html: string;
}) {
  const [MDXContent, setMDXContent] = useState<ComponentType<MDXContentProps> | null>(
    null,
  );

  useEffect(() => {
    let cancelled = false;
    if (!mdxCache.has(source)) {
      mdxCache.set(source, compileMDX(source));
    }
    mdxCache.get(source)!.then((Comp) => {
      if (!cancelled) setMDXContent(() => Comp);
    });
    return () => {
      cancelled = true;
    };
  }, [source]);

  if (MDXContent) {
    return (
      <MDXArticle key={source}>
        <MDXContent components={mdxComponents} />
      </MDXArticle>
    );
  }
  return <StaticArticle html={html} />;
}

export default function Content({ post }: { post: ContentPost }) {
  const copyRef = useCodeCopyButtons();
  useTwitterWidgets();
  const html = embedXPosts(post.content || "") || (post.isMDX ? "" : "No content");
  useKatexStyles(html);

  return (
    <>
      <OldPostWarning post={post} year={5} />

      <div ref={copyRef} className="contents">
        {post.isMDX && post.mdxSource ? (
          <ProgressiveMDX source={post.mdxSource} html={html} />
        ) : (
          <StaticArticle html={html} />
        )}
      </div>

      {/* Render inline widgets */}
      {post.widgets &&
        Object.entries(post.widgets).map(([widgetId, widgetHtml]) => (
          <LiveWidget
            key={widgetId}
            html={widgetHtml}
            title={`Widget: ${widgetId}`}
            className="my-8"
          />
        ))}

      <Snippet html={post.snippet || ""} />
    </>
  );
}
