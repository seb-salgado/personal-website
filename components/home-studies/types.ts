export type Study = 15 | 16 | 17 | 18 | 19;
// V30 combines sections from the original studies.
export type StudyLayout = Study | 30;
// V36 to V48: the work section's cover stays put and changes as the projects scroll past.
// See docs/work-section-exploration.md.
export type WorkLayout = "sticky" | "sticky-plain" | "stage" | "index" | "beside" | "between" | "list" | "bottom" | "titles" | "sides" | "under" | "under-short";
// V31 to V35 swap V30's contact and surf sections for one footer behind the page.
// "gray" keeps the device peeking; "paired" brings it up whole with the text,
// and "paired-still" does so without parallax, with a device you can drag.
export type FooterReveal = "black" | "water" | "gray" | "paired" | "paired-still";
