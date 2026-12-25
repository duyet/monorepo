/** Picks the plate of every post, so that neighbours in a list differ. */
import { type Cover, coverFor, hashOf, SUBJECTS } from "@duyet/art-engine";

/** The set of plates in use. A newer one would redraw what readers know. */
const EDITION = 3;

/** A subject comes back after this many other posts at the earliest. */
const APART = 8;

export interface PlatePost {
  slug: string;
  date: string;
  parent?: string;
}

const nameOf = (slug: string) => slug.split("/").filter(Boolean).pop() ?? slug;

/**
 * The plate of each post, by slug. Posts are taken from the oldest to the
 * newest and each looks only at the ones before it, so a new post changes no
 * older picture. (A post added with an old date can move the ones after it.)
 * The parts of a post are a list of their own.
 */
export function platesFor(posts: readonly PlatePost[]): Map<string, Cover> {
  const plates = new Map<string, Cover>();
  const lists = new Map<string, string[]>();
  const oldestFirst = [...posts].sort((a, b) => {
    const [x, y] = [`${a.date} ${a.slug}`, `${b.date} ${b.slug}`];
    return x < y ? -1 : x > y ? 1 : 0;
  });
  for (const { slug, parent = "" } of oldestFirst) {
    const name = nameOf(slug);
    const cover = coverFor(name, { site: "duyet", edition: EDITION });
    const used = lists.get(parent) ?? [];
    lists.set(parent, used);
    const near = used.slice(-APART);
    if (near.includes(cover.variant)) {
      const free = SUBJECTS.filter((subject) => !near.includes(subject));
      cover.variant = free[hashOf(`spread:${name}`) % free.length];
    }
    used.push(cover.variant);
    plates.set(slug, cover);
  }
  return plates;
}
