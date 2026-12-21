# Portfolio typography

The portfolio uses PP Neue Montreal Regular and Medium. Set `data-typography="montreal"` on the content container to use the [shared CSS tokens](../app/typography.css). Choose the heading level for the document outline, then select the visual style by role.

| Role | Desktop size / line height | Mobile size / line height | Weight | Tracking |
| --- | --- | --- | --- | --- |
| Headline L | 56 / 58 | 36 / 38 | 400 | −0.035em |
| Headline M | 32 / 36 | 26 / 30 | 500 | −0.025em |
| Headline S | 20 / 24 | 20 / 24 | 500 | −0.015em |
| Body L | 18 / 28 | 17 / 26 | 400 | −0.005em |
| Body M | 16 / 24 | 16 / 24 | 400 | normal |
| Body S | 14 / 20 | 14 / 20 | 400 | normal |

Measurements are CSS pixels at the default 16px root size. Headline L and M scale continuously from 390 to 1100px. Body L switches at 40rem. Keep the smaller roles stable.

## Choosing a role

- Use Headline L for the main statement, M for section and page headings, and S for compact headings.
- Use Body L for introductions, quotes and sustained reading. Keep prose within 600px.
- Use Body M for project descriptions and experience rows. Add `font-weight: var(--type-medium)` for names and titles.
- Use Body S for dates, captions and navigation. Use Medium for actions.

## Tone and spacing

Use the [site colors](../app/globals.css) directly. Avoid opacity on text groups.

| Purpose | CSS variable | Light | Dark |
| --- | --- | --- | --- |
| Primary text and emphasis | `--color-fg` | #18191C | #E8E9EB |
| Supporting copy | `--color-fg-muted` | #464749 | #A0A2A4 |
| Metadata | `--color-fg-tertiary` | #646B75 | #7C7D7F |

Pair a Body M Medium title in primary with a Body M Regular description in secondary. Leave 4px between them and limit descriptions to 440px. Allow 8px for a caption, 12px between paragraphs, 16px from label to heading, 20px from heading to introduction, 24px between groups, 48px for larger breaks and 80–120px between sections.

## Preview comparisons

Use the home version switcher or open the local site with the corresponding query string. V26, V27, V28 and V29 reuse V15, V16, V17 and V19 respectively, with V25’s contact and surf footer. The original previews remain available. These studies use light mode and retain their individual backgrounds and accent colors.
