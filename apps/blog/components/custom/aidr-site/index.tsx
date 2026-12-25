import { type CSSProperties, useState } from "react";
import { type Lang, STORIES, type Story, TEXT, TOPICS } from "./data";
import "./style.css";

const SITE = "https://aidr.today";
const LANGS: Lang[] = ["vi", "en"];

function StoryText({ story, lang }: { story: Story; lang: Lang }) {
  const { light, dark } = TOPICS[story.topic];
  return (
    <div
      className="ad-text"
      style={{ "--tc-light": light, "--tc-dark": dark } as CSSProperties}
    >
      <div className="ad-title">
        <a href={`${SITE}/${story.id}?lang=${lang}`}>{story.title[lang]}</a>
      </div>
      {story.summary && <div className="ad-summary">{story.summary[lang]}</div>}
      <div className="ad-meta">
        <span className="ad-topic">{story.topic}</span>
        <span aria-hidden>·</span>
        <span className="ad-source">{story.source}</span>
        <span aria-hidden>·</span>
        <span>{TEXT[lang].ago(story.hours)}</span>
      </div>
    </div>
  );
}

export default function AidrSite() {
  const [lang, setLang] = useState<Lang>("en");
  const text = TEXT[lang];
  const [lead, ...rest] = STORIES;

  return (
    <div
      className="ad not-typeset"
      role="group"
      aria-label="AI;DR website, a simple version with sample stories"
      lang={lang}
    >
      <div className="ad-head">
        <a className="ad-brand" href={`${SITE}/?lang=${lang}`}>
          <span className="ad-mark" aria-hidden>
            ;
          </span>
          AI;DR
        </a>
        <span className="ad-date">{text.date}</span>
        <div className="ad-langs" role="group" aria-label={text.language}>
          {LANGS.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={lang === id}
              onClick={() => setLang(id)}
            >
              {id.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="ad-lead">
        <StoryText story={lead} lang={lang} />
      </div>
      <ol start={2}>
        {rest.map((story, i) => (
          <li key={story.id}>
            <span className="ad-rank" aria-hidden>
              {i + 2}
            </span>
            <StoryText story={story} lang={lang} />
          </li>
        ))}
      </ol>

      <a className="ad-more" href={`${SITE}/?lang=${lang}`}>
        {text.more} <span aria-hidden>→</span>
      </a>
    </div>
  );
}
