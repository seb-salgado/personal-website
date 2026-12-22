# Work section exploration (V36–V48)

Handoff notes. Started 2026-12-21 on `feat/home-redesign`. Keep the status list at the bottom current.

## What Seb asked for

- The case studies on the home page feel too plain ("restrained is one thing, poor is another").
- The cover is too big: at some point only the image is visible, without its bottom or its text.
- Reference: the podcast section of https://atmos.earth/. The cover stays in place and changes as the
  episodes scroll past. He likes the **interaction**, not the cover sitting in the bottom left corner.
- Three interpretations that respect the current grid (1200px, 12 columns, 24px gutters). A larger
  container is fine if it helps. He is open to pushback.
- **Non-negotiable: the type and color system already in place.** Type roles are in
  [typography.md](typography.md) and `app/typography.css`, colors in `app/globals.css`. No new sizes,
  no product tints.

V36–V38 were a first attempt. Seb had them deleted, then asked for them back, unchanged. They use product
tints, so they don't follow the color rule above. V39–V41 do.

## What we found

- V35: the cover is 1200×900 and his window is about 822–878px tall, so cover and caption never fit together.
- Atmos: the cover is `position: sticky`, episodes are as tall as it, and it swaps with an instant cut.
- Atmos has a long list of episodes. We have **two case studies**, so a literal copy swaps once.

## The versions

All are V35 with only the work section replaced. The cover's height is capped at the window minus
144px (128px in V36 and V38; V37 is a full-height panel), so cover and text always fit together. Below 900px all three become stacked cards.

| Preview | `work` | Idea |
| --- | --- | --- |
| V36 | `sticky` | First attempt. Cover pinned on the right 8 columns, titles scroll on the left 4, instant cut. |
| V37 | `stage` | First attempt. One pinned full-height panel in the product's color: name left, whole phone in the middle, text right. |
| V38 | `index` | First attempt. Six projects, large names on the left, cover pinned on the right. |
| V39 | `beside` | Text on 4 columns, cover on 8, both pinned. The next project's rule rises and carries its cover up over the last one. Titles in Headline M. |
| V40 | `between` | Closest to Atmos. 1440px container, cover pinned in the middle 6 columns, title scrolling on its left and description on its right, instant cut. |
| V41 | `list` | Answers "only two": cover and a list of all six projects pinned together, scrolling steps through them. Pointing at a name shows it too. |
| V42 | `sticky-plain` | V36 with V35's title and description styles. No rule under the title, no "Read case study". |
| V43 | `sticky-plain` | V42 with `sections: "stacked"`: About and Testimonials have the title above the text, both on the center 6 columns (4–9), not the first 6. Experience is unchanged. |
| V44 | `bottom` | V43 with "Work" on the cover's top edge and the text on its bottom edge. The next cover slides over the last one with the scroll, the old one drifting slower; halfway the text rolls up. |
| V45 | `titles` | V43 with both titles always visible. The next title waits at the cover's bottom edge, rises with the scroll carrying its cover's edge, and docks under the first, which turns gray. |
| V46 | `sides` | V43 where the cover crosses from the right 8 columns to the left 8, over Leti's text and off Tipple's, wiping to the next cover on the way. Timed (900ms), not tied to the scroll. |
| V47 | `under` | V44 (Seb's pick) with the text right under "Work", 24px like About. The next cover is a card with a barely visible shadow (Seb found a stronger one too aggressive) over the last one, which blurs (14px) and grows 6%. The text uses the hero's Rise: 1000ms expo-out, 70ms per line, 10ms per word. |
| V48 | `under-short` | V47 pinned for 80% of a screen instead of 140%: still for 12% before and after the change instead of 42%. The change keeps its 56%. |

## Where things are

- `components/home-studies/work/`: `beside.tsx`, `between.tsx`, `list.tsx`, shared `work.module.css`,
  `media.tsx` (covers), `projects.ts` (V41's six) and `use-pinned-cover.ts` (scroll and playback).
- `components/home-studies/work/first/`: V36–V38, with their own styles, media and scroll hook.
- `components/home-studies/work/motion/`: V44–V48. `use-steps.ts` writes the scroll position to `--pos` (0 = first
  project, 1 = second); `motion.module.css` does the rest from it.
- `components/home-version-switcher.tsx` maps preview numbers to designs (`work` field).
- `components/home-studies/index.tsx` picks the work section.
- `components/selected-work-section.tsx` exports `useCaseStudyGate`, the password flow shared by all.
- View: http://localhost:3000/?v=36 (up to 48). Check port 3000 before starting a dev server.

## Rules to keep

- Don't edit V1–V35; add new preview numbers. `LIVE_VERSION` decides what visitors get, don't touch it.
- Case study copy is password-protected. Only use text from `lib/case-study-cards.ts` or already on the home page.
- Never reorder stacking on hover.

## Status

- [x] Restore V36–V38 after deleting them
- [x] Build V39, V40, V41
- [x] Check in the browser at 1728×878, 1280×640, 920×700 and mobile
- [x] Build V42 and V43 from Seb's notes on V36. He finds "title left, content right" in every section too predictable.
- [x] Build V44–V46: three takes on alignment and transitions. Text styles and colors are not to change.
- [x] Seb picks a direction: V44, taken further in V47
- [x] Build V48 after finding that 60% of V47's pinned scroll showed no change
- [x] Seb picks V48; V49 adds the side-project video previews on top
- [ ] If V41: Seb confirms the labels for HYBRD, Padmé and the side projects ("Website", "Article", "Side project")
- [x] Commit (V36–V49)
