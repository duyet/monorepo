import { tw as shared } from "@duyet/components/editorial/tw";

/** The shared classes, with names the dark theme (styles/dark.css) can find. */
export const tw = {
  ...shared,
  secTitle: `${shared.secTitle} sec-title`,
  link: `${shared.link} more-link`,
} as const;
