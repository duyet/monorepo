# Dither contrast

The Get updates side panel uses a stipple texture. Form copy must stay readable.

## Sub-features

- `subscribe-panel` dither is decorative; the form column is solid `--rd-bg`.

## How to get to it (user POV)

- Click Subscribe → Get updates dialog.

## Driving it with verify-editorial

Preconditions: repo checkout (source proof). Optional live hover is visual, not required for the lever.

- **Source.** `verify-editorial drive dither-contrast`.
  - Subscribe dither `after:opacity` is 40 or less.

## Gotchas

- A screenshot of a dotted tile is not pass if the subtitle is punched through by dots.
- Do not “fix” contrast by darkening the type; reduce or mask the texture.
