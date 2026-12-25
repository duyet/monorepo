import {
  CalendarBlank,
  CaretLeft,
  CaretRight,
  ChartBar,
  Clock,
  EnvelopeSimple,
  FacebookLogo,
  type Icon,
  Lightning,
  LinkedinLogo,
  Plus,
  Tray,
  XLogo,
} from "@phosphor-icons/react";
import {
  type CSSProperties,
  type DragEvent,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  DAYS,
  type DemoPost,
  MONTH,
  type Network,
  POSTS,
  type Status,
  TODAY,
  WEEKDAYS,
  weekday,
  YEAR,
} from "./data";
import "./style.css";

const LOGO = "/media/2026/12/anyrouter-2026/logo-anyrouter.svg";
const DRAG_TYPE = "application/x-demo-post";

const NETWORKS: Record<Network, { label: string; Logo: Icon }> = {
  x: { label: "X", Logo: XLogo },
  facebook: { label: "Facebook", Logo: FacebookLogo },
  linkedin: { label: "LinkedIn", Logo: LinkedinLogo },
};
const NETWORK_IDS = Object.keys(NETWORKS) as Network[];

const STATUS: Record<Status, string> = {
  draft: "Draft",
  scheduled: "Scheduled",
  sent: "Sent",
};

const NAV: [string, Icon][] = [
  ["Inbox", Tray],
  ["Calendar", CalendarBlank],
  ["Email", EnvelopeSimple],
  ["Automations", Lightning],
  ["Analytics", ChartBar],
];

type View = "Month" | "Week" | "List";
const VIEWS: View[] = ["Month", "Week", "List"];
const TABS: [Status, string][] = [
  ["scheduled", "Scheduled"],
  ["draft", "Drafts"],
  ["sent", "Sent"],
];

const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`;
const byTime = (a: DemoPost, b: DemoPost) =>
  a.day - b.day || a.time.localeCompare(b.time);
/** Days a draft can move to. */
const OPEN_DAYS = Array.from({ length: DAYS - TODAY + 1 }, (_, i) => TODAY + i);
const longDate = (day: number) => `${weekday(day)}, ${MONTH} ${day}`;

function Networks({ of, labels }: { of: Network[]; labels?: boolean }) {
  return (
    <span className="pa-nets">
      {of.map((id) => {
        const { label, Logo } = NETWORKS[id];
        return (
          <span key={id} className={labels ? "pa-badge" : undefined}>
            <Logo weight={id === "x" ? "regular" : "fill"} aria-hidden />
            <span className={labels ? undefined : "sr-only"}>{label}</span>
          </span>
        );
      })}
    </span>
  );
}

/** Month and Week are the same grid with four rows or one. */
function DayGrid({
  days,
  posts,
  day,
  flash,
  isWeek,
  onSelect,
  onDropPost,
}: {
  days: number[];
  posts: DemoPost[];
  day: number;
  flash: number | null;
  isWeek: boolean;
  onSelect: (day: number) => void;
  onDropPost: (id: number, day: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const followFocus = useRef(false);
  const [over, setOver] = useState<number | null>(null);

  // Arrow keys can land on a day that this render has only just added.
  useEffect(() => {
    if (!followFocus.current) return;
    followFocus.current = false;
    ref.current?.querySelector<HTMLElement>(`[data-day="${day}"]`)?.focus();
  }, [day]);

  const onKeyDown = (event: KeyboardEvent) => {
    const column = (day - 1) % 7;
    const row = isWeek ? 1 : 7;
    const step = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -row,
      ArrowDown: row,
      Home: -column,
      End: 6 - column,
    }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const next = day + step;
    if (step === 0 || next < 1 || next > DAYS) return;
    followFocus.current = true;
    onSelect(next);
  };

  const acceptDrop = (event: DragEvent, target: number) => {
    if (target < TODAY || !event.dataTransfer.types.includes(DRAG_TYPE)) return;
    event.preventDefault();
    setOver(target);
  };

  const weeks = Array.from({ length: days.length / 7 }, (_, i) =>
    days.slice(i * 7, i * 7 + 7)
  );

  return (
    <div
      ref={ref}
      className={isWeek ? "pa-grid is-week" : "pa-grid"}
      role="group"
      aria-label={isWeek ? "Week" : `${MONTH} ${YEAR}`}
      onKeyDown={onKeyDown}
    >
      <div className="pa-week pa-weekdays" aria-hidden>
        {WEEKDAYS.map((name) => (
          <span key={name}>{name.slice(0, 3)}</span>
        ))}
      </div>
      {weeks.map((week) => (
        <div key={week[0]} className="pa-week">
          {week.map((date) => {
            const items = posts.filter((post) => post.day === date);
            const drafts = items.filter((p) => p.status === "draft").length;
            const shown =
              isWeek || items.length < 3 ? items : items.slice(0, 2);
            const selected = date === day;
            return (
              <button
                key={date}
                type="button"
                className="pa-day"
                data-day={date}
                data-over={over === date || undefined}
                aria-pressed={selected}
                aria-current={date === TODAY ? "date" : undefined}
                aria-label={`${longDate(date)}, ${plural(items.length, "post")}${drafts ? `, ${plural(drafts, "draft")}` : ""}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => onSelect(date)}
                onDragOver={(event) => acceptDrop(event, date)}
                onDragLeave={() => setOver(null)}
                onDrop={(event) => {
                  setOver(null);
                  if (date < TODAY) return;
                  event.preventDefault();
                  const id = event.dataTransfer.getData(DRAG_TYPE);
                  if (id) onDropPost(Number(id), date);
                }}
              >
                <span className="pa-date">
                  <span className="pa-date-name">
                    {weekday(date).slice(0, 3)}
                  </span>
                  <span className="pa-date-number">{date}</span>
                </span>
                {shown.map((post) => (
                  <span
                    key={post.id}
                    className="pa-chip"
                    data-status={post.status}
                    data-flash={post.id === flash || undefined}
                  >
                    <span className="pa-chip-time">{post.time}</span>
                    <span className="pa-chip-title">{post.title}</span>
                    {isWeek && <Networks of={post.networks} />}
                  </span>
                ))}
                {shown.length < items.length && (
                  <span className="pa-more">
                    +{items.length - shown.length} more
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

interface Actions {
  onApprove: (post: DemoPost) => void;
  onUndo: (post: DemoPost) => void;
}

/** Same button for both, so it keeps focus when the post changes sides. */
function PostAction({ post, onApprove, onUndo }: Actions & { post: DemoPost }) {
  if (post.status === "sent") return null;
  const isDraft = post.status === "draft";
  return (
    <button
      type="button"
      className={isDraft ? "pa-button is-primary" : "pa-button"}
      aria-label={`${isDraft ? "Approve" : "Back to draft"}: ${post.title}`}
      onClick={() => (isDraft ? onApprove(post) : onUndo(post))}
    >
      {isDraft ? "Approve" : "Undo"}
    </button>
  );
}

function DayPanel({
  day,
  posts,
  flash,
  onMove,
  ...actions
}: Actions & {
  day: number;
  posts: DemoPost[];
  flash: number | null;
  onMove: (post: DemoPost, day: number) => void;
}) {
  const groups = (["sent", "scheduled", "draft"] as const)
    .map((status) => ({
      status,
      items: posts.filter((post) => post.status === status),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <div className="pa-panel" role="region" aria-label={longDate(day)}>
      <div className="pa-panel-head">
        <b>{longDate(day)}</b>
        <span>{plural(posts.length, "post")}</span>
      </div>
      {posts.length === 0 && (
        <div className="pa-empty">Nothing on this day.</div>
      )}
      {/* One flat list: a post that changes group moves, it is not rebuilt. */}
      <ul>
        {groups.flatMap(({ status, items }) => [
          <li key={status} className="pa-group">
            {status === "draft" ? "Drafts" : STATUS[status]}
            <span>{items.length}</span>
          </li>,
          ...items.map((post) => (
            <li
              key={post.id}
              className="pa-post"
              data-flash={post.id === flash || undefined}
              draggable={post.status === "draft"}
              onDragStart={(event) =>
                event.dataTransfer.setData(DRAG_TYPE, String(post.id))
              }
            >
              <span
                className="pa-thumb"
                style={{ "--hue": (post.id * 67) % 360 } as CSSProperties}
                aria-hidden
              >
                {post.title}
              </span>
              <span className="pa-post-meta">
                {post.time}
                <Networks of={post.networks} />
              </span>
              <span className="pa-pill" data-status={post.status}>
                {STATUS[post.status]}
              </span>
              <span className="pa-post-title">{post.title}</span>
              <PostAction post={post} {...actions} />
              {post.status === "draft" && (
                <select
                  className="pa-move"
                  aria-label={`Day for ${post.title}`}
                  value={post.day}
                  onChange={(event) => onMove(post, Number(event.target.value))}
                >
                  {OPEN_DAYS.map((on) => (
                    <option key={on} value={on}>
                      {longDate(on)}
                    </option>
                  ))}
                </select>
              )}
            </li>
          )),
        ])}
      </ul>
      {posts.some((post) => post.status === "draft") && (
        <div className="pa-hint">
          Approve a draft, pick another day for it, or drag it to a day to
          schedule it.
        </div>
      )}
    </div>
  );
}

function ListView({
  posts,
  tab,
  onTab,
  onApprove,
  onUndo,
}: Actions & {
  posts: DemoPost[];
  tab: Status;
  onTab: (tab: Status) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const items = posts.filter((post) => post.status === tab);
  const days = [...new Set(items.map((post) => post.day))];

  // The row leaves this tab, so hand focus to the next one before it goes.
  const leave = (post: DemoPost, act: (post: DemoPost) => void) => {
    const buttons = [
      ...(ref.current?.querySelectorAll<HTMLElement>(".pa-row button") ?? []),
    ];
    const index = items.indexOf(post);
    const next =
      buttons[index + 1] ??
      buttons[index - 1] ??
      ref.current?.querySelector<HTMLElement>("[aria-pressed=true]");
    next?.focus({ preventScroll: true });
    act(post);
  };

  return (
    <div ref={ref}>
      <div className="pa-switch" role="group" aria-label="Status">
        {TABS.map(([status, label]) => (
          <button
            key={status}
            type="button"
            aria-pressed={tab === status}
            onClick={() => onTab(status)}
          >
            {label}
            <span className="pa-count">
              {posts.filter((post) => post.status === status).length}
            </span>
          </button>
        ))}
      </div>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scroll box needs a tab stop for the arrow keys. */}
      <div className="pa-list" role="region" aria-label="Posts" tabIndex={0}>
        {items.length === 0 && <div className="pa-empty">No posts here.</div>}
        {days.map((day) => (
          <div key={day}>
            <div className="pa-list-day">
              <b>{weekday(day)}</b> {MONTH} {day}
            </div>
            <ul>
              {items
                .filter((post) => post.day === day)
                .map((post) => (
                  <li key={post.id} className="pa-row">
                    <span className="pa-row-time">
                      {post.time}
                      <Clock aria-hidden />
                    </span>
                    <span className="pa-row-title">{post.title}</span>
                    <Networks of={post.networks} labels />
                    <PostAction
                      post={post}
                      onApprove={(p) => leave(p, onApprove)}
                      onUndo={(p) => leave(p, onUndo)}
                    />
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PostingApp() {
  const [posts, setPosts] = useState(POSTS);
  const [view, setView] = useState<View>("Month");
  const [tab, setTab] = useState<Status>("scheduled");
  const [day, setDay] = useState(TODAY);
  const [networks, setNetworks] = useState(NETWORK_IDS);
  const [flash, setFlash] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  const visible = posts
    .filter((post) => post.networks.some((id) => networks.includes(id)))
    .sort(byTime);
  const waiting = posts.filter((post) => post.status === "draft").length;
  const weekStart = day - ((day - 1) % 7);

  const update = (id: number, change: Partial<DemoPost>) =>
    setPosts((all) =>
      all.map((post) => (post.id === id ? { ...post, ...change } : post))
    );

  const schedule = (post: DemoPost, on = post.day) => {
    update(post.id, { status: "scheduled", day: on });
    setFlash(post.id);
    setMessage(`Scheduled: ${post.title}, ${longDate(on)} at ${post.time}`);
  };

  // Still a draft. The panel follows it, so the day picker keeps focus.
  const move = (post: DemoPost, on: number) => {
    update(post.id, { day: on });
    setDay(on);
    setFlash(null);
    setMessage(`Moved to ${longDate(on)}: ${post.title}`);
  };

  const undo = (post: DemoPost) => {
    update(post.id, { status: "draft" });
    setFlash(null);
    setMessage(`Back to draft: ${post.title}`);
  };

  const addDraft = () => {
    const on = Math.max(day, TODAY);
    setPosts((all) => [
      ...all,
      {
        id: all.length,
        day: on,
        time: "12:00",
        title: "Untitled draft",
        networks: NETWORK_IDS,
        status: "draft",
      },
    ]);
    setNetworks(NETWORK_IDS);
    setDay(on);
    setTab("draft");
    // The count makes each message new, so a repeat is announced too.
    setMessage(
      `New draft on ${longDate(on)}, ${plural(waiting + 1, "draft")} waiting`
    );
  };

  const toggleNetwork = (id: Network) =>
    setNetworks((on) =>
      on.includes(id) ? on.filter((other) => other !== id) : [...on, id]
    );

  return (
    <div className="pa not-typeset" role="group" aria-label="Posting app demo">
      <div className="pa-window">
        <div className="pa-side">
          <div className="pa-brand">
            <img src={LOGO} alt="" width="20" height="20" />
            <span>
              <b>AnyRouter</b>
              <small>Demo workspace</small>
            </span>
          </div>
          {/* Only Calendar exists here, so the rest is text and not a link. */}
          <ul>
            {NAV.map(([label, NavIcon]) => {
              const active = label === "Calendar";
              return (
                <li key={label} aria-current={active ? "page" : undefined}>
                  <NavIcon aria-hidden />
                  <span>{label}</span>
                  {active && waiting > 0 && (
                    <span className="pa-count">
                      {waiting}
                      <span className="sr-only"> drafts waiting</span>
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="pa-main">
          <div className="pa-top">
            <b className="pa-heading">Calendar</b>
            <div className="pa-switch" role="group" aria-label="View">
              {VIEWS.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={view === name}
                  onClick={() => setView(name)}
                >
                  {name}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="pa-button is-primary"
              onClick={addDraft}
            >
              <Plus aria-hidden />
              New post
            </button>
          </div>

          <div className="pa-bar">
            <b className="pa-month">
              {MONTH} {YEAR}
            </b>
            <div className="pa-filter" role="group" aria-label="Networks">
              {NETWORK_IDS.map((id) => {
                const { label, Logo } = NETWORKS[id];
                return (
                  <button
                    key={id}
                    type="button"
                    className="pa-badge"
                    aria-pressed={networks.includes(id)}
                    onClick={() => toggleNetwork(id)}
                  >
                    <Logo
                      weight={id === "x" ? "regular" : "fill"}
                      aria-hidden
                    />
                    {label}
                  </button>
                );
              })}
            </div>
            {view !== "List" && (
              <div className="pa-nav">
                {view === "Week" && (
                  <button
                    type="button"
                    className="pa-icon"
                    aria-label="Previous week"
                    disabled={day <= 7}
                    onClick={() => setDay(day - 7)}
                  >
                    <CaretLeft aria-hidden />
                  </button>
                )}
                <button
                  type="button"
                  className="pa-button"
                  onClick={() => setDay(TODAY)}
                >
                  Today
                </button>
                {view === "Week" && (
                  <button
                    type="button"
                    className="pa-icon"
                    aria-label="Next week"
                    disabled={day > DAYS - 7}
                    onClick={() => setDay(day + 7)}
                  >
                    <CaretRight aria-hidden />
                  </button>
                )}
              </div>
            )}
          </div>

          {view === "List" ? (
            <ListView
              posts={visible}
              tab={tab}
              onTab={setTab}
              onApprove={schedule}
              onUndo={undo}
            />
          ) : (
            <div className="pa-split">
              <DayGrid
                days={Array.from(
                  { length: view === "Week" ? 7 : DAYS },
                  (_, i) => (view === "Week" ? weekStart : 1) + i
                )}
                posts={visible}
                day={day}
                flash={flash}
                isWeek={view === "Week"}
                onSelect={setDay}
                onDropPost={(id, on) => {
                  const post = posts.find((p) => p.id === id);
                  if (!post) return;
                  schedule(post, on);
                  setDay(on);
                }}
              />
              <DayPanel
                day={day}
                posts={visible.filter((post) => post.day === day)}
                flash={flash}
                onMove={move}
                onApprove={schedule}
                onUndo={undo}
              />
            </div>
          )}
        </div>
      </div>
      <div className="sr-only" role="status">
        {message}
      </div>
    </div>
  );
}
