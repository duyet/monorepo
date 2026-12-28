import { addUtmParams } from "../../app/lib/utm";
import { tw } from "../lib/tw";
import { PreviewLink, ProductPreview } from "./about/PreviewLink";

/** Shared by the homepage and /about. Meta descriptions stay on this shorter line. */
export const INTRO_DESCRIPTION =
  "I'm Duyet. Years on data platforms and the warehouse, then AI agents on top of that data. I no longer read code. I still ship almost every day.";

const titleClass =
  "m-0 font-normal text-[length:inherit] leading-[inherit] tracking-normal";

/** The opening on the homepage and the about page. One copy, both places. */
export function IntroStory({
  source,
  titleAs = "p",
}: {
  source: "homepage" | "about_page";
  titleAs?: "h1" | "p";
}) {
  const href = (url: string, content: string) =>
    addUtmParams(url, source, content);
  const Title = titleAs;

  return (
    <div className={tw.story}>
      <Title className={titleClass}>
        I&apos;m Duyet. Years on data platforms and the warehouse, then building
        AI agents and the platforms around them. The AI sits on top of that
        data.
      </Title>
      <p className="m-0">
        <PreviewLink
          href={href(
            "https://blog.duyet.net/2026/09/i-dont-read-code-anymore/",
            "dont_read_code"
          )}
          image="https://blog.duyet.net/og/2026-09-i-dont-read-code-anymore.png"
          caption="The post."
        >
          I no longer read code
        </PreviewLink>
        . I still ship almost every day, mostly by telling an agent what to
        build and leaving it running. I&apos;ve been{" "}
        <a
          href={href("https://blog.duyet.net", "writing")}
          className={tw.ulink}
          target="_blank"
          rel="noreferrer"
        >
          writing for almost 11 years
        </a>
        , across most of that work.
      </p>
      <p className="m-0">
        I&apos;m a FOMO person. I learn fast, I look for the faster way, and
        I&apos;m willing to learn from you. I&apos;m an introvert, and I stay
        away from crowds.
      </p>
      <p className="m-0">
        Related work includes{" "}
        <PreviewLink
          href={href("https://chmonitor.dev", "chmonitor")}
          image="/screenshots/ch-monitor-hero.webp"
          caption="ClickHouse monitoring, built for data engineering."
        >
          chmonitor.dev
        </PreviewLink>
        , built for data engineering. I also have a small company. It keeps{" "}
        <PreviewLink
          href={href("https://anyrouter.dev", "anyrouter")}
          picture={<ProductPreview name="AnyRouter" size="panel" />}
          caption="An LLM gateway. Agents run it."
        >
          anyrouter.dev
        </PreviewLink>
        , an LLM gateway with real revenue,{" "}
        <PreviewLink
          href={href("https://aidr.today", "aidr")}
          picture={<ProductPreview name="AI;DR" />}
          caption="The day's AI stories."
        >
          AI;DR
        </PreviewLink>{" "}
        (with an{" "}
        <PreviewLink
          href={href("https://aidr.today/ios", "aidr_ios")}
          picture={<ProductPreview name="AI;DR" />}
          caption="AI;DR on iPhone."
        >
          iOS app
        </PreviewLink>
        ),{" "}
        <PreviewLink
          href={href("https://templatebot.lol", "templatebot")}
          picture={<ProductPreview name="Templatebot" />}
          caption="A marketplace for bot templates."
        >
          Templatebot
        </PreviewLink>
        , and{" "}
        <PreviewLink
          href={href("https://oma.duyet.net", "oma")}
          picture={<ProductPreview name="OMA" />}
          caption="A self-hosted control plane for managed agents."
        >
          OMA
        </PreviewLink>{" "}
        for self-hosted managed agents. Agents run them and keep building them.
        Very little of my time.
      </p>
    </div>
  );
}
