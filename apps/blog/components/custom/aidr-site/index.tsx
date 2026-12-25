import {
  BookOpenText,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  CirclePlay,
  House,
  Search,
  UserRound,
} from "lucide-react";
import { type CSSProperties, useId, useState } from "react";
import {
  type Lang,
  PAPERS,
  STORIES,
  type Story,
  TEXT,
  TOPICS,
  type Topic,
} from "./data";
import "./style.css";

const SITE = "https://aidr.today";
const LANGS: Lang[] = ["vi", "en"];
const FIRST = 8;

type Filter = "all" | "papers" | Topic;

const inFilter = (story: Story, filter: Filter) =>
  filter === "all" ||
  (filter === "papers" ? story.isPaper === true : story.topic === filter);

const FILTERS = (
  ["all", "papers", ...(Object.keys(TOPICS) as Topic[])] as Filter[]
).map((id) => ({
  id,
  count: STORIES.filter((story) => inFilter(story, id)).length,
}));

const ink = ({ light, dark }: { light: string; dark: string }) =>
  ({ "--tc-light": light, "--tc-dark": dark }) as CSSProperties;

function Mark() {
  return (
    <span className="ad-mark" aria-hidden>
      ;
    </span>
  );
}

/** The top story: 35 services, and the third of the work that agents miss. */
function LeadArt() {
  return (
    <svg
      className="ad-lead-art"
      viewBox="0 0 300 169"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <rect width="300" height="169" fill="#26213d" />
      {Array.from({ length: 35 }, (_, i) => {
        const missed = (i * 11 + 4) % 10 < 3;
        return (
          <rect
            key={i}
            x={27 + (i % 7) * 36}
            y={2.5 + Math.floor(i / 7) * 34}
            width="28"
            height="28"
            rx="7"
            fill={
              missed
                ? "none"
                : ["#f5c518", "#a78bfa", "#6d5bd0", "#efe9ff"][(i * 5 + 1) % 4]
            }
            stroke={missed ? "#6b6292" : "none"}
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
        );
      })}
    </svg>
  );
}

const THUMBS: Record<NonNullable<Story["thumb"]>, [string, string, string]> = {
  frames: ["#e3e8f4", "#1d4ed8", "M8 14h28M8 22h28M8 30h28M15 8v28M29 8v28"],
  meeting: [
    "#1f46d8",
    "#fff",
    "M14 14h.01M22 14h.01M30 14h.01M14 22h.01M30 22h.01M14 30h.01M22 30h.01M30 30h.01",
  ],
  world: [
    "#dff1ec",
    "#0f766e",
    "M22 9 34 16v13L22 36 10 29V16zM10 16l12 7 12-7M22 23v13",
  ],
  lines: ["#262624", "#f5c518", "M11 14h22M11 20h15M11 26h19M11 32h9"],
};

function Thumb({ name }: { name: NonNullable<Story["thumb"]> }) {
  const [ground, line, path] = THUMBS[name];
  return (
    <svg className="ad-thumb" viewBox="0 0 44 44" aria-hidden>
      <rect width="44" height="44" fill={ground} />
      <path
        d={path}
        fill="none"
        stroke={line}
        strokeWidth={name === "meeting" ? 5 : 2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StoryText({ story, lang }: { story: Story; lang: Lang }) {
  return (
    <div className="ad-text" style={ink(TOPICS[story.topic])}>
      <div className="ad-title">
        <a href={`${SITE}/${story.id}?lang=${lang}`}>
          {story.title[lang].split("*").map((part, i) =>
            i % 2 ? (
              <span key={i} className="ad-ink">
                {part}
              </span>
            ) : (
              part
            )
          )}
        </a>
      </div>
      <div className="ad-summary">{story.summary[lang]}</div>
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

function Tabs({ lang }: { lang: Lang }) {
  const text = TEXT[lang];
  return (
    <>
      <a href={`${SITE}/?lang=${lang}`} aria-current="page">
        <House aria-hidden />
        <span>{text.today}</span>
      </a>
      <a href={`${SITE}/weeks?lang=${lang}`}>
        <BookOpenText aria-hidden />
        <span>{text.weeks}</span>
      </a>
      <a href={`${SITE}/calendar?lang=${lang}`}>
        <CalendarDays aria-hidden />
        <span>{text.calendar}</span>
      </a>
    </>
  );
}

export default function AidrSite() {
  const listId = useId();
  const [lang, setLang] = useState<Lang>("en");
  const [topicsOpen, setTopicsOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);

  const text = TEXT[lang];
  const words = query.trim().toLowerCase();
  const found = STORIES.filter(
    (story) =>
      inFilter(story, filter) &&
      `${story.title[lang]} ${story.summary[lang]} ${story.source}`
        .replaceAll("*", "")
        .toLowerCase()
        .includes(words)
  );
  const shown = expanded ? found : found.slice(0, FIRST);
  const [lead, ...rest] = shown;

  return (
    <div
      className="ad not-typeset"
      role="group"
      aria-label="AI;DR website, rebuilt with sample stories"
      lang={lang}
    >
      <div className="ad-window">
        <div className="ad-head">
          <a className="ad-brand" href={`${SITE}/?lang=${lang}`}>
            <Mark />
            AI;DR
            <ChevronDown aria-hidden />
          </a>
          <div className="ad-nav">
            <Tabs lang={lang} />
          </div>
          <label className="ad-search">
            <Search aria-hidden />
            <input
              type="search"
              aria-label={text.searchShort}
              placeholder={text.search}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          {/* The site's reader options, video and account are not rebuilt. */}
          <span className="ad-aa" aria-hidden>
            Aa
          </span>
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
          <span className="ad-ask" aria-hidden>
            <Mark />
            AI;DR
          </span>
          <span className="ad-play" aria-hidden>
            <CirclePlay />
          </span>
          <span className="ad-user" aria-hidden>
            <UserRound />
          </span>
        </div>

        <div className="ad-main">
          <div className="ad-day">
            <div className="ad-date">{text.date}</div>
            <div className="ad-count" aria-live="polite">
              {text.inBrief(shown.length)}
            </div>
            <a
              className="ad-soft ad-prev"
              href={`${SITE}/date/2026-12-24?lang=${lang}`}
              aria-label={text.previousDay}
            >
              <ChevronLeft aria-hidden />
            </a>
            <button
              type="button"
              className="ad-soft"
              aria-expanded={topicsOpen}
              onClick={() => setTopicsOpen(!topicsOpen)}
            >
              {filter === "all"
                ? text.allTopics
                : filter === "papers"
                  ? text.papers
                  : filter}
            </button>
          </div>

          {topicsOpen && (
            <div className="ad-chips" role="group" aria-label={text.topics}>
              {FILTERS.map(({ id, count }) => {
                const topic =
                  id === "all" ? null : id === "papers" ? PAPERS : TOPICS[id];
                return (
                  <button
                    key={id}
                    type="button"
                    className="ad-chip"
                    style={topic ? ink(topic) : undefined}
                    aria-pressed={filter === id}
                    onClick={() => setFilter(id)}
                  >
                    {topic && <topic.Icon aria-hidden />}
                    {id === "all"
                      ? text.all
                      : id === "papers"
                        ? text.papers
                        : id}
                    <span>{count}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div id={listId} className="ad-brief">
            {lead ? (
              <div className="ad-lead">
                <LeadArt />
                <StoryText story={lead} lang={lang} />
              </div>
            ) : (
              <div className="ad-empty">{text.empty}</div>
            )}
            <ol start={2}>
              {rest.map((story, i) => (
                <li key={story.id}>
                  <span className="ad-rank" aria-hidden>
                    {i + 2}
                  </span>
                  <StoryText story={story} lang={lang} />
                  {story.thumb && <Thumb name={story.thumb} />}
                </li>
              ))}
            </ol>
          </div>

          {found.length > FIRST && (
            <button
              type="button"
              className="ad-more"
              aria-expanded={expanded}
              aria-controls={listId}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? text.less : text.more}
              {expanded ? (
                <ChevronUp aria-hidden />
              ) : (
                <ChevronDown aria-hidden />
              )}
            </button>
          )}

          <div className="ad-status">
            <span>{text.total}</span>
            <span className="ad-keys" aria-hidden>
              <kbd>?</kbd>
              {text.shortcuts}
            </span>
            <span className="ad-updated">{text.updated}</span>
          </div>
        </div>

        <div className="ad-tabs">
          <Tabs lang={lang} />
          <span aria-hidden>
            <Mark />
            <span>AI;DR</span>
          </span>
        </div>
      </div>
    </div>
  );
}
