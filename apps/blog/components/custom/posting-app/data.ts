/** Everything here is made up for the demo. */

export type Network = "x" | "facebook" | "linkedin";
export type Status = "draft" | "scheduled" | "sent";

export interface DemoPost {
  id: number;
  /** Day of the month. The demo month starts on a Monday and has 28 days. */
  day: number;
  time: string;
  title: string;
  networks: Network[];
  status: Status;
}

export const MONTH = "February";
export const YEAR = 2027;
export const DAYS = 28;
export const TODAY = 10;
export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export const weekday = (day: number) => WEEKDAYS[(day - 1) % 7];

const X: Network[] = ["x"];
const XL: Network[] = ["x", "linkedin"];
const ALL: Network[] = ["x", "facebook", "linkedin"];

// Posts before today were sent. "draft" waits for approval.
const ROWS: [number, string, string, Network[], "draft"?][] = [
  [1, "09:00", "Monday digest", XL],
  [2, "14:00", "New model: Demo One", ALL],
  [3, "09:00", "A tour of the settings page", X],
  [4, "14:00", "Reader question: which editor?", X],
  [4, "20:00", "What broke this week", XL],
  [5, "09:00", "Friday changelog", ALL],
  [7, "16:00", "Sunday reading list", X],
  [8, "09:00", "Monday digest", XL],
  [8, "14:00", "New model: Demo Two", ALL],
  [9, "14:00", "Before and after: the new home page", X],
  [10, "09:00", "Small fixes, faster start", X],
  [10, "14:00", "New model: Demo Three", ALL, "draft"],
  [10, "20:00", "Usage numbers, first week", XL, "draft"],
  [11, "09:00", "How we name things", X],
  [11, "14:00", "Three shortcuts worth knowing", ALL, "draft"],
  [12, "09:00", "Friday changelog", ALL],
  [12, "16:00", "Poll: tabs or spaces", X, "draft"],
  [14, "16:00", "Sunday reading list", X],
  [15, "09:00", "Monday digest", XL],
  [15, "14:00", "New model: Demo Four", ALL, "draft"],
  [16, "14:00", "A bug that took two days", X],
  [17, "09:00", "Usage numbers, second week", XL, "draft"],
  [17, "14:00", "Dark mode, one year later", ALL],
  [18, "14:00", "Reader question: how do you test?", X],
  [19, "09:00", "Friday changelog", ALL],
  [19, "14:00", "New model: Demo Five", ALL, "draft"],
  [21, "16:00", "Sunday reading list", X],
  [22, "09:00", "Monday digest", XL],
  [23, "14:00", "Behind the calendar view", ALL, "draft"],
  [24, "09:00", "Usage numbers, third week", XL],
  [25, "14:00", "New model: Demo Six", ALL],
  [25, "20:00", "What broke this week", X, "draft"],
  [26, "09:00", "Friday changelog", ALL],
  [28, "16:00", "Sunday reading list", X],
];

export const POSTS: DemoPost[] = ROWS.map(
  ([day, time, title, networks, draft], id) => ({
    id,
    day,
    time,
    title,
    networks,
    status: draft ?? (day < TODAY ? "sent" : "scheduled"),
  })
);
