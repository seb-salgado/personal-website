// The Tipple case study's copy and media, shared by the five redesigns so that only the layout
// differs. The words are the ones in components/tipple-case-study.tsx. No "use client" anywhere
// near this file: it's password-protected, so it should only ever render on the server.
//
// ==text== marks the part of a paragraph worth catching when skimming. Each design decides how
// (or whether) to show it. `pull` is a sentence from the text that V4 sets large, in its place.

export interface Clip {
  /** The phone screen only, 514×1114 */
  src: string;
  poster: string;
  label: string;
}

export interface Metric {
  metric: string;
  before?: string;
  after: string;
}

export interface Chapter {
  id: string;
  title: string;
  text: string[];
  /** Text that follows the recording */
  after?: string[];
  pull: string;
  clip: Clip;
  results?: { before: string; after: string; rows: Metric[]; note: string };
}

const SCREEN_CROP = "c_crop,g_north_west,x_584,y_72,w_514,h_1114";
const clip = (id: string, label: string): Clip => ({
  src: `https://res.cloudinary.com/dcewfztrv/video/upload/${SCREEN_CROP}/q_90,f_mp4/${id}.mp4`,
  poster: `https://res.cloudinary.com/dcewfztrv/video/upload/so_0,${SCREEN_CROP}/q_auto:best,f_jpg/${id}.jpg`,
  label,
});

export const still = (name: string) => `/assets/tipple/stills/${name}.webp`;

export const cover = {
  src: "https://res.cloudinary.com/dcewfztrv/video/upload/q_90,f_mp4/v1797201224/cover-f6f7f6-2x_nm1xvm.mp4",
  poster: "https://res.cloudinary.com/dcewfztrv/video/upload/so_0,q_auto:best,f_jpg/v1797201224/cover-f6f7f6-2x_nm1xvm.jpg",
  label: "Chatting with Tipple, a fox at a campsite, about yesterday’s drinks",
};

export const title = "Tipple: a gamified app for drinking less";

export const facts: Array<{ label: string; value: string; href?: string }> = [
  { label: "Company", value: "Sounding" },
  { label: "App", value: "Tipple", href: "https://apps.apple.com/us/app/tipple-alcohol-moderation-pet/id6762130998" },
  { label: "Role", value: "Founding product designer" },
  { label: "Year", value: "2026" },
];

export const overview =
  "Tipple helps people build healthier drinking habits without having to give up alcohol entirely. It combines a personalized plan to gradually reduce drinking with daily check-ins, gamified rewards and an AI companion that offers ongoing support. At its core, Tipple encourages ==consistency over perfection==, rewarding users for staying engaged with their goals even when things don’t go to plan.";

export const role = [
  "As Tipple’s ==founding and sole product designer==, I was responsible for shaping the product from initial discovery through launch and ongoing iteration. Working closely with the CPO and engineering, I led user research, designed the core product experience and established its visual identity, from the original mascot to motion design. Later, our lead tech artist improved the art style, and the screens here show that version.",
  "My role also extended into growth and product management, designing monetization and engagement experiences, owning features from definition and scoping through delivery, and contributing directly to the codebase.",
];

export interface Outcome {
  value: string;
  from?: string;
  label: string;
  detail: string;
}

export const outcomes: Outcome[] = [
  { value: "$1M ARR", label: "In six months", detail: "After launching, from May to November 2026" },
  { value: "36%", from: "23%", label: "Trial to paid conversion", detail: "Up by more than half in two months, from June to August 2026" },
  { value: "63.8%", from: "51.5%", label: "Subscribers’ day one retention", detail: "Up 24% (+12.3 percentage points), from July to September 2026" },
];

export const loops = {
  title: "Designing Engagement Loops",
  intro:
    "Changing drinking habits takes time, but staying committed requires daily effort. We structured Tipple’s core experience around ==four engagement loops==, each operating on a different timescale and reinforcing behavioral change.",
  items: [
    { name: "Check-in", length: "Instant", text: "Log your drinks and spin a wheel to win accessories for Tipple, regardless of how much you drank." },
    { name: "Intention", length: "24 hours", text: "Set a daily drinking limit and earn coins for sticking to it." },
    { name: "Weekly settlement", length: "7 days", text: "Review progress against your weekly goal, discover the benefits of drinking less and earn coins for meeting or staying under your goal." },
    { name: "6-Week Plan", length: "6 weeks", text: "Work towards a personal drinking goal through gradually lower weekly targets that adapt to your progress." },
  ],
  outro: "Together, these loops connect everyday actions with longer term goals, making behavioral change feel achievable.",
};

const SUBSCRIBERS_NOTE =
  "iOS subscribers, including free trials. Day 6 retention means logging drinks, or a dry day, six days after subscribing.";

export const checkIn: Chapter = {
  id: "check-in",
  title: "Check-in",
  text: ["The daily check-in consists of three steps: logging drinks, spinning the reward wheel and chatting with Tipple."],
  after: [
    "To encourage accountability without guilt, we reward participation rather than performance. ==Regardless of how many drinks they log==, users get to spin the wheel and win an accessory for Tipple as a reward.",
  ],
  pull: "To encourage accountability without guilt, we reward participation rather than performance.",
  clip: clip("v1797177319/report-transparent-2x_o7icep", "Logging yesterday’s drinks in the Tipple daily check-in"),
};

export const chat: Chapter = {
  id: "chat",
  title: "Introducing Chat",
  text: [
    "Around six weeks after launch, we introduced chat. ==Four in five subscribers used it in their first week==, and day 6 retention more than tripled in July, the month of its launch, from 5% to 18%.",
    "At the time, we were weighing up educational content, a stats dashboard, social features and new game levels. With limited user insights and a short window to show traction, we had to choose carefully.",
    "==Chat offered the broadest value==: it could help users plan their drinking, give emotional support and answer questions about the game. It also gave our mascot a bigger role, and was relatively fast to ship because we could build on the chat infrastructure from Leti.",
    "Before launch, we set a target: 30% trial to paid, even as we grew. In July we reached 31%, with around five times as many trials as in June.",
    "Keeping the scene visible meant giving the conversation less screen space, but we felt that ==preserving the sense of place== was more important to the overall experience.",
  ],
  pull: "With limited user insights and a short window to show traction, we had to choose carefully.",
  clip: clip("v1797191218/chat-transparent-2x_lyrsgs", "Chatting with Tipple about what made yesterday’s low drink count possible"),
  results: {
    before: "June, before chat",
    after: "July, with chat",
    rows: [
      { metric: "Day 6 retention", before: "5%", after: "18%" },
      { metric: "Trial to paid", before: "23%", after: "31%" },
      { metric: "Chatted in their first week", after: "81%" },
      { metric: "Chatted on 2+ days that week", after: "41%" },
    ],
    note: SUBSCRIBERS_NOTE,
  },
};

export const intention: Chapter = {
  id: "intention",
  title: "Intention",
  text: [
    "While the check-in rewards showing up, the intention rewards sticking to a personal commitment. After launch, ==four in five subscribers set one in their first week==, and more than half did so on two or more days. Day 6 retention rose from 18% in July to 23% in August, and trial to paid from 31% to 36%.",
    "Users set a daily drinking limit and hold a button to commit to it. If they stick to their intention, they earn coins the following day. ==If they go over, there’s no penalty.==",
    "Until then, users only had a weekly target, which could feel distant and arbitrary.",
    "As with the chat, we wanted to preserve the sense of place and immersion. Rather than opening a separate screen, the scene changes and the intention controls appear within it.",
  ],
  after: [
    "Users spend the coins repairing and upgrading Tipple’s scene. Once the scene is fully upgraded, users unlock a new scene. This connects daily drinking decisions with progression through Tipple’s world.",
  ],
  pull: "While the check-in rewards showing up, the intention rewards sticking to a personal commitment.",
  clip: clip("v1797125267/intention-transparent-2x_ujvvwi", "Setting a daily drinking intention in Tipple and holding to commit"),
  results: {
    before: "July, before daily intentions",
    after: "August, with daily intentions",
    rows: [
      { metric: "Day 6 retention", before: "18%", after: "23%" },
      { metric: "Trial to paid", before: "31%", after: "36%" },
      { metric: "Set an intention in their first week", after: "81%" },
      { metric: "Set intentions on 2+ days that week", after: "53%" },
    ],
    note: SUBSCRIBERS_NOTE,
  },
};

export const recap: Chapter = {
  id: "weekly-settlement",
  title: "Weekly settlement",
  text: [
    "At the end of each week, users get a report of their week, making the benefits of drinking less tangible. After launch, ==four in five paying subscribers who finished their first week came back for a second recap==.",
    "Calories, sleep and money each get their own slide because we can estimate them numerically. Benefits like energy, focus and a sense of control are harder to quantify, so they share a slide.",
    "The hardest part was designing for people who’d had a bad week. If you drank more than usual, ==we skipped the celebration, adjusted your plan and showed what you could gain next week.==",
    "We presented the report as a story users tap through, drawing on familiar interaction patterns from Spotify Wrapped and Instagram Stories. I designed and coded a functional prototype, including motion, before handing it over to engineering for production implementation.",
  ],
  pull: "The hardest part was designing for people who’d had a bad week.",
  clip: {
    src: "/assets/tipple/weekly-recap-screen-v3.mp4",
    poster: "/assets/tipple/weekly-recap-screen-poster-v3.png",
    label: "Tipple weekly recap walkthrough",
  },
  results: {
    before: "August, before weekly recap",
    after: "September, with weekly recap",
    rows: [
      { metric: "Logged the day after their first week", before: "74%", after: "80%" },
      { metric: "Logged on 3+ days the following week", before: "75%", after: "82%" },
      { metric: "Saw their first recap", after: "97%" },
      { metric: "Came back for a second recap", after: "79%" },
    ],
    note: "iOS paying subscribers who reached their first weekly review. August covers 1–21 August, before the recap launched. Logging means recording drinks, or a dry day.",
  },
};

export const plan: Chapter = {
  id: "plan",
  title: "6-Week Plan",
  text: [
    "Daily intentions helped with today, but people couldn’t see where it was all leading. The 6-Week Plan gave them a longer-term path. After we launched the plan in mid-August, ==day 30 retention rose from 8% to 12%==. A lot was changing at once, so it’s hard to isolate the plan’s impact. We were also testing a new onboarding and higher prices, which may be why trial to paid dipped slightly, from 37% to 35%.",
    "During onboarding, users choose a goal and a pace, which determine their weekly drinking targets. If users struggle to meet those targets, ==the plan adjusts the remaining weeks== and extends the timeline if needed, keeping the final goal within reach without discouraging them.",
    "I contributed to the onboarding experience and designed the plan view on the home screen, where users track their progress.",
  ],
  after: [
    "With trial conversion and first month renewal as our priorities, we focused our efforts on the earlier stages of the experience. Designing for plan completion remains an opportunity for longer term retention.",
  ],
  pull: "Daily intentions helped with today, but people couldn’t see where it was all leading.",
  clip: clip("v1797125283/extended-calendar-transparent-2x_no53jj", "Opening the Tipple calendar to see the 6-Week Plan’s weekly progress"),
  results: {
    before: "Early August, before 6-Week Plan",
    after: "September, with 6-Week Plan",
    rows: [
      { metric: "Day 6 retention", before: "22%", after: "28%" },
      { metric: "Day 30 retention", before: "8%", after: "12%" },
    ],
    note: "iOS subscribers, including free trials. Early August covers 1–16 August, before the plan launched; retention leaves out days affected by a tracking gap on 10 August. Day 6 and day 30 retention mean logging drinks, or a dry day, that many days after subscribing.",
  },
};

export const together = {
  title: "Bringing it all together",
  text: [
    "We shipped quickly, and the features overlapped with each other and with other tests, so I can’t credit the growth to any single one. But the direction is clear: with each stage, more people kept coming back.",
    "Trial to paid grew too, from 24% to 35%. It peaked at 37%, then dipped slightly in the final stage, when we were also testing higher prices.",
  ],
  pull: "But the direction is clear: with each stage, more people kept coming back.",
  columns: ["Day 1 retention", "Day 6 retention", "Day 30 retention", "Trial to paid"],
  rows: [
    { stage: "Before chat", values: ["29%", "5%", "2%", "24%"] },
    { stage: "+ Chat", values: ["52%", "18%", "5%", "32%"] },
    { stage: "+ Daily intentions", values: ["58%", "22%", "8%", "37%"] },
    { stage: "+ 6-Week Plan and weekly recap", values: ["63%", "27%", "11%", "35%"] },
  ],
  note: "People who subscribed or started a free trial between 1 June and 30 September 2026, grouped by what had launched when they joined. Retention covers iOS subscribers, including free trials, and means logging drinks, or a dry day, that many days after subscribing. It leaves out days affected by a tracking gap on 10 August.",
};

export const underserved: Chapter = {
  id: "underserved",
  title: "Designing for an Underserved User Segment",
  text: [
    "Four months after launch, we identified an opportunity to better serve users who wanted to take a break or stop drinking entirely. Together with our CPO, we found that ==29% of their trials converted to paid, compared with 38% for moderators==. Closing this gap represented a potential 5% improvement in ROAS, as well as an opportunity to reach a wider audience and explore new angles for our ads.",
    "The existing experience had two limitations. The 6-Week Plan only supported gradual reduction, and the reward economy was better suited to moderators. Users who consistently logged zero drinks had few opportunities to earn coins outside of intentions and weekly settlements.",
    "We initially explored a more ambitious solution: a dedicated mode for users looking to stop drinking, centered around a sobriety timer, a common pattern in sobriety apps. However, we were one week away from a gate meeting that would decide the app’s next stage, so ==we narrowed it down to two changes that were quick to build and easy to defend==. The first was a plan that reduced the drinking goal to zero immediately, set as the default for these users during onboarding. The second was a streak that rewards consecutive dry days with coins.",
    "I owned the initiative end to end. I made the business case, defined the strategy, wrote the PRD, and scoped, designed and prototyped the experience, working closely with our CPO throughout.",
  ],
  after: [
    "Despite these changes, ==the conversion gap persisted==. This led me to question whether the problem was more fundamental to the product experience. While tracking alcohol consumption makes sense for users looking to moderate, those pursuing sobriety may find tracking time since their last drink more meaningful. It also raised a broader question about whether Tipple’s playful, gamified approach was equally suited to both audiences, or whether users pursuing sobriety would respond better to a more analytical experience.",
  ],
  pull: "This led me to question whether the problem was more fundamental to the product experience.",
  clip: clip("v1797128836/v2-dry-day-streak-and-calendar-transparent-2x_ceg46y", "Claiming coins for a two-day dry streak in Tipple and returning to the calendar"),
};

export const takeaways = [
  {
    title: "Connecting virtual rewards with real world progress",
    text: [
      "Virtual rewards can make progress feel tangible, while real world progress takes longer to materialize. I was surprised by how invested users became in Tipple’s world, from requesting new locations to caring deeply about their coins. This made me particularly interested in exploring both the potential and the limitations of virtual progression in supporting real world goals.",
    ],
  },
  {
    title: "Clear product bets simplify prioritization",
    text: [
      "Our core hypothesis was that an emotional connection with a character and its world could encourage adherence. Having a clear understanding of what made Tipple different gave us a framework for deciding what belonged in the MVP, where to invest and what could wait.",
    ],
  },
  {
    title: "Designing for the product’s stage of maturity",
    text: [
      "Building Tipple taught me to become more comfortable with leaving parts of an experience deliberately underdeveloped. As the product matured, our priorities shifted from trial acquisition to paid conversion, renewal and growth optimization. Rather than trying to perfect the entire experience at once, we focused our efforts on the most consequential bottlenecks at each stage.",
      "The art followed the same logic. I generated the first mascot and scenes with AI, because we didn’t want to invest heavily before the app had proved its potential. Once it had, a lead tech artist joined and improved the art style.",
    ],
  },
];

export const acknowledgments =
  "The work shown here was made alongside three brilliant people: Will Wynne (CPO), Hakan Özdemir (full stack engineer) and Uģis Bērziņš (lead tech artist).";
