# Plain-Language Copywriting

Adapted from `Leonxlnx/taste-skill/skills/taste-copywriting/SKILL.md` for **The Indian Netizens**.

## Core Rules

- **Three-second hero:** Keep approved wording where given. Name the subject directly. Add one fact the image cannot tell the reader. Use at most one short readable paragraph. Cut slogans, filler taglines, and rhetorical setup questions.
- **Move the detail down:** Let one strong example carry the idea. Put dates, eligibility, terms, and guidelines directly beside the action they govern.
- **Plain B2 English** with familiar verbs and consistent spelling (pick British *or* American consistently — the old site mixed both; default to **Indian/British English** unless the user specifies otherwise, e.g., `centres`, `programmes`, `defence`, `analyse`).

## Buttons, Menus & Actions

- **2–4 words per button.** Name the **action and object** (e.g., `Read report`, `Download PDF`, `Explore centres`, `Submit article`).
- **Read each label alone.** `"Apply"` must open the application; `"Download PDF"` must download a real PDF (if `pdfFile` is missing in Wix CMS, show `"PDF unavailable"` disabled or hide the download CTA — never render a dead link!).
- Leave counts, prices, and pitch out of button labels unless they change the action.
- Use familiar menu names matching actual destination routes (never label a link `ARTICLES` pointing to `/about`).

## Errors, Empty States & Forms

- **Say what changed and give the smallest fix** (e.g., `"Couldn't load reports right now. Try refreshing in a moment."`).
- Name the affected item on retry actions.
- **Never assume success** — confirm only after the response succeeds, and label unavailable/draft features clearly (e.g., `"Applications are currently closed."`).
- Show real constraints next to inputs (file type, deadline **with IST**, word count).

## Facts, Dates & Numbers

- **Check dates, counts, and totals against the live source** (`Wix Blog`, `Reports`, etc.).
- State the main finding clearly; preserve **who, when, where, and what happens next** when summarizing.
- Never invent outcomes, cohort sizes, partner endorsements, urgency, or testimonials.
- Use absolute dates after 7 days, `tabular-nums`, and `Intl.PluralRules("en")` (from [`design-eng`](../design-eng/SKILL.md)).

## Read Aloud in Place

- **One new fact or decision per section.**
- Check that names, mottos, and meanings remain intact when stacked on phones.
