"use client"

import Link from "next/link"
import type { ReactNode } from "react"
import { CaseStudyLayout } from "@/components/case-study-layout"
import { DirectionalUnderline } from "@/components/ui/directional-underline"
import { Reveal, TextSection, ImageBlock, MetadataRow } from "@/components/case-study-primitives"
import { PTable1 } from "@/components/ui/p-table-1"
import { EngagementLoopsAnimatedA14 } from "@/components/tipple-engagement-loops/animated-a14"
import { TippleDeviceVideo } from "@/components/tipple-device-video"

const socials = [
  { label: "X/Twitter", href: "https://x.com/sebsalgado2" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/sebastiao-salgado/" },
  { label: "GitHub", href: "https://github.com/seb-salgado" },
  { label: "Email", href: "mailto:hi@sebsalgado.com" },
]

const LETI_COVER_POSTER = "https://res.cloudinary.com/dcewfztrv/video/upload/so_0,q_auto:best,w_1120,c_limit,f_jpg/v1784398182/voiced-voice-mode-chat_upbhjc.jpg"

// The uploads are transparent WebMs with the bezel baked in, which Safari can't show.
// Cropping to the phone screen gives the same 514×1114 (2x) MP4 the weekly recap uses.
const SCREEN_CROP = "c_crop,g_north_west,x_584,y_72,w_514,h_1114"
const deviceVideo = (id: string) => ({
  src: `https://res.cloudinary.com/dcewfztrv/video/upload/${SCREEN_CROP}/q_90,f_mp4/${id}.mp4`,
  poster: `https://res.cloudinary.com/dcewfztrv/video/upload/so_0,${SCREEN_CROP}/q_auto:best,f_jpg/${id}.jpg`,
})
const REPORT_VIDEO = deviceVideo("v1797177319/report-transparent-2x_o7icep")
const CHAT_VIDEO = deviceVideo("v1797191218/chat-transparent-2x_lyrsgs")
const INTENTION_VIDEO = deviceVideo("v1797125267/intention-transparent-2x_ujvvwi")
const EXTENDED_CALENDAR_VIDEO = deviceVideo("v1797125283/extended-calendar-transparent-2x_no53jj")
const DRY_DAY_STREAK_VIDEO = deviceVideo("v1797128836/v2-dry-day-streak-and-calendar-transparent-2x_ceg46y")

// Gray stand-in for an image or video that hasn't been made yet. `name` is the
// draft's reference (e.g. "cover"), kept so each one can be found and swapped.
function MediaPlaceholder({ name, aspect = "4/3" }: { name: string; aspect?: string }) {
  return <div data-placeholder={name} className="w-full rounded-lg bg-[var(--color-surface)]" style={{ aspectRatio: aspect }} aria-hidden="true" />
}

// Body text that continues the section above it, after a figure or table.
function Prose({ children }: { children: ReactNode }) {
  return <div className="max-w-[560px] mx-auto flex flex-col gap-2 text-base font-normal text-[var(--color-fg)] leading-[1.4em]">{children}</div>
}

// A results table with its footnote, in the text column.
function ResultsTable({ columns, rows, note }: { columns: Array<{ key: string; label: string; align?: "left" | "right" }>; rows: Array<Record<string, ReactNode>>; note: ReactNode }) {
  return (
    <div className="max-w-[560px] mx-auto w-full flex flex-col gap-2 my-4">
      <PTable1 columns={columns} rows={rows} />
      <p className="text-sm leading-[1.4em] text-[var(--color-fg-muted)]">{note}</p>
    </div>
  )
}

export function TippleCaseStudy() {
  return (
    <CaseStudyLayout readTime="8 min read" breadcrumbPage="Tipple">
      <div className="flex flex-col gap-[32px] md:gap-[48px]">
        <div className="flex flex-col gap-[40px]">
          <Reveal index={1}>
            <MediaPlaceholder name="cover" />
          </Reveal>

          <div className="max-w-[560px] mx-auto w-full flex flex-col gap-[16px]">
            <Reveal index={2}>
              <h1 className="text-base font-semibold text-[var(--color-fg)]">Tipple</h1>
            </Reveal>

            <Reveal index={3}>
              <MetadataRow
                items={[
                  { label: "Company", value: "Sounding" },
                  { label: "App", value: "Tipple" },
                  { label: "Year", value: "2026" },
                ]}
              />
            </Reveal>
          </div>
        </div>

        <Reveal index={4}>
          <TextSection heading="Overview">
            <p>
              Tipple helps people build healthier drinking habits without having to give up alcohol entirely. It combines a personalized plan to gradually reduce drinking with daily check-ins,
              gamified rewards and an AI companion that offers ongoing support. At its core, Tipple encourages consistency over perfection, rewarding users for staying engaged with their goals even
              when things don’t go to plan.
            </p>
          </TextSection>
        </Reveal>

        <Reveal index={5}>
          <TextSection heading="My Role">
            <p>
              As Tipple’s founding and sole product designer, I was responsible for shaping the product from initial discovery through launch and ongoing iteration. Working closely with the CPO and
              engineering, I led user research, designed the core product experience and established its visual identity, from the original mascot to motion design. Later, our lead tech
              artist improved the art style, and the screens here show that version.
            </p>
            <p>
              My role also extended into growth and product management, designing monetization and engagement experiences, owning features from definition and scoping through delivery, and
              contributing directly to the codebase.
            </p>
          </TextSection>
        </Reveal>

        <Reveal index={6}>
          <TextSection heading="Outcomes">
            <ul className="list-disc pl-5 flex flex-col gap-1">
              <li>We reached $1M ARR in six months after launching, from May to November 2026.</li>
              <li>We grew trial to paid conversion by more than half in two months, from 23% in June to 36% in August 2026.</li>
              <li>We increased subscribers’ day one retention by 24% (+12.3 percentage points), from 51.5% in July to 63.8% in September 2026.</li>
            </ul>
          </TextSection>
        </Reveal>

        <div className="flex flex-col gap-[32px]">
          <Reveal index={7}>
            <TextSection heading="Designing Engagement Loops">
              <p>
                Changing drinking habits takes time, but staying committed requires daily effort. We structured Tipple’s core experience around four engagement loops, each operating on a different
                timescale and reinforcing behavioral change.
              </p>
              <ul className="list-disc pl-5 flex flex-col gap-1">
                <li>
                  <span className="font-medium">Check-in · Instant:</span> Log your drinks and spin a wheel to win accessories for Tipple, regardless of how much you drank.
                </li>
                <li>
                  <span className="font-medium">Intention · 24 hours:</span> Set a daily drinking limit and earn coins for sticking to it.
                </li>
                <li>
                  <span className="font-medium">Weekly settlement · 7 days:</span> Review progress against your weekly goal, discover the benefits of drinking less and earn coins for meeting or staying
                  under your goal.
                </li>
                <li>
                  <span className="font-medium">6-Week Plan · 6 weeks:</span> Work towards a personal drinking goal through gradually lower weekly targets that adapt to your progress.
                </li>
              </ul>
              <p>Together, these loops connect everyday actions with longer term goals, making behavioral change feel achievable.</p>
            </TextSection>
          </Reveal>

          <Reveal index={8}>
            <EngagementLoopsAnimatedA14 className="mt-4 md:mt-8" />
          </Reveal>
        </div>
      </div>

      <div className="flex flex-col gap-[32px]">
        <Reveal index={9}>
          <TextSection heading="Check-in">
            <p>The daily check-in consists of three steps: logging drinks, spinning the reward wheel and chatting with Tipple.</p>
          </TextSection>
        </Reveal>

        <Reveal index={10}>
          <TippleDeviceVideo
            {...REPORT_VIDEO}
            label="Logging yesterday’s drinks in the Tipple daily check-in"
          />
        </Reveal>

        <Reveal index={11}>
          <Prose>
            <p>
              To encourage accountability without guilt, we reward participation rather than performance. Regardless of how many drinks they log, users get to spin the wheel and win an accessory for
              Tipple as a reward.
            </p>
          </Prose>
        </Reveal>
      </div>

      <div className="flex flex-col gap-[32px]">
        <Reveal index={13}>
          <TextSection heading="Introducing Chat">
            <p>Around six weeks after launch, we introduced chat. Four in five subscribers used it in their first week, and day 6 retention more than tripled in July, the month of its launch, from 5% to 18%.</p>
            <p>
              At the time, we were weighing up educational content, a stats dashboard, social features and new game levels. With limited user insights and a short window to show traction, we had to
              choose carefully.
            </p>
            <p>
              Chat offered the broadest value: it could help users plan their drinking, give emotional support and answer questions about the game. It also gave our mascot a bigger role, and was
              relatively fast to ship because we could build on the chat infrastructure from Leti.
            </p>
            <p>Before launch, we set a target: 30% trial to paid, even as we grew. In July we reached 31%, with around five times as many trials as in June.</p>
            <ResultsTable
              columns={[
                { key: "metric", label: "" },
                { key: "before", label: "June, before chat", align: "right" },
                { key: "after", label: "July, with chat", align: "right" },
              ]}
              rows={[
                { metric: "Day 6 retention", before: "5%", after: "18%" },
                { metric: "Trial to paid", before: "23%", after: "31%" },
                { metric: "Chatted in their first week", before: "–", after: "81%" },
                { metric: "Chatted on 2+ days that week", before: "–", after: "41%" },
              ]}
              note="iOS subscribers, including free trials. Day 6 retention means logging drinks, or a dry day, six days after subscribing."
            />
            <p>Keeping the scene visible meant giving the conversation less screen space, but we felt that preserving the sense of place was more important to the overall experience.</p>
          </TextSection>
        </Reveal>

        <Reveal index={14}>
          <TippleDeviceVideo
            {...CHAT_VIDEO}
            label="Chatting with Tipple about what made yesterday’s low drink count possible"
          />
        </Reveal>
      </div>

      <div className="flex flex-col gap-[32px]">
        <Reveal index={15}>
          <TextSection heading="Intention">
            <p>
              While the check-in rewards showing up, the intention rewards sticking to a personal commitment. After launch, four in five subscribers set one in their first week, and more than half did so on two or more days. Day 6 retention rose from 18% in July to 23% in August, and trial to paid from 31% to 36%.
            </p>
            <ResultsTable
              columns={[
                { key: "metric", label: "" },
                { key: "before", label: "July, before daily intentions", align: "right" },
                { key: "after", label: "August, with daily intentions", align: "right" },
              ]}
              rows={[
                { metric: "Day 6 retention", before: "18%", after: "23%" },
                { metric: "Trial to paid", before: "31%", after: "36%" },
                { metric: "Set an intention in their first week", before: "–", after: "81%" },
                { metric: "Set intentions on 2+ days that week", before: "–", after: "53%" },
              ]}
              note="iOS subscribers, including free trials. Day 6 retention means logging drinks, or a dry day, six days after subscribing."
            />
            <p>Users set a daily drinking limit and hold a button to commit to it. If they stick to their intention, they earn coins the following day. If they go over, there’s no penalty.</p>
            <p>Until then, users only had a weekly target, which could feel distant and arbitrary.</p>
            <p>As with the chat, we wanted to preserve the sense of place and immersion. Rather than opening a separate screen, the scene changes and the intention controls appear within it.</p>
          </TextSection>
        </Reveal>

        <Reveal index={16}>
          <TippleDeviceVideo
            {...INTENTION_VIDEO}
            label="Setting a daily drinking intention in Tipple and holding to commit"
          />
        </Reveal>

        <Reveal index={17}>
          <Prose>
            <p>
              Users spend the coins repairing and upgrading Tipple’s scene. Once the scene is fully upgraded, users unlock a new scene. This connects daily drinking decisions with progression through
              Tipple’s world.
            </p>
          </Prose>
        </Reveal>
      </div>

      <div className="flex flex-col gap-[32px]">
        <Reveal index={18}>
          <TextSection heading="Weekly settlement">
            <p>
              At the end of each week, users get a report of their week, making the benefits of drinking less tangible. After launch, four in five paying subscribers who finished their first week came
              back for a second recap.
            </p>
            <ResultsTable
              columns={[
                { key: "metric", label: "" },
                { key: "before", label: "August, before weekly recap", align: "right" },
                { key: "after", label: "September, with weekly recap", align: "right" },
              ]}
              rows={[
                { metric: "Logged the day after their first week", before: "74%", after: "80%" },
                { metric: "Logged on 3+ days the following week", before: "75%", after: "82%" },
                { metric: "Saw their first recap", before: "–", after: "97%" },
                { metric: "Came back for a second recap", before: "–", after: "79%" },
              ]}
              note="iOS paying subscribers who reached their first weekly review. August covers 1–21 August, before the recap launched. Logging means recording drinks, or a dry day."
            />
            <p>
              Calories, sleep and money each get their own slide because we can estimate them numerically. Benefits like energy, focus and a sense of control are harder to quantify, so they share a
              slide.
            </p>
            <p>
              The hardest part was designing for people who’d had a bad week. If you drank more than usual, we skipped the celebration, adjusted your plan and showed what you could gain next week.
            </p>
            <p>
              We presented the report as a story users tap through, drawing on familiar interaction patterns from Spotify Wrapped and Instagram Stories. I designed and coded a functional prototype,
              including motion, before handing it over to engineering for production implementation.
            </p>
          </TextSection>
        </Reveal>

        <Reveal index={19}>
          <TippleDeviceVideo
            src="/assets/tipple/weekly-recap-screen-v3.mp4"
            poster="/assets/tipple/weekly-recap-screen-poster-v3.png"
            label="Tipple weekly recap walkthrough"
          />
        </Reveal>
      </div>

      <div className="flex flex-col gap-[32px]">
        <Reveal index={20}>
          <TextSection heading="6-Week Plan">
            <p>
              Daily intentions helped with today, but people couldn’t see where it was all leading. The 6-Week Plan gave them a longer-term path. After we launched the plan in mid-August, day 30 retention rose from 8% to 12%. A lot was changing at once, so it’s hard to isolate the plan’s impact. We were also testing a new onboarding and higher prices, which may be why trial to
              paid dipped slightly, from 37% to 35%.
            </p>
            <ResultsTable
              columns={[
                { key: "metric", label: "" },
                { key: "before", label: "Early August, before 6-Week Plan", align: "right" },
                { key: "after", label: "September, with 6-Week Plan", align: "right" },
              ]}
              rows={[
                { metric: "Day 6 retention", before: "22%", after: "28%" },
                { metric: "Day 30 retention", before: "8%", after: "12%" },
              ]}
              note="iOS subscribers, including free trials. Early August covers 1–16 August, before the plan launched; retention leaves out days affected by a tracking gap on 10 August. Day 6 and day 30 retention mean logging drinks, or a dry day, that many days after subscribing."
            />
            <p>
              During onboarding, users choose a goal and a pace, which determine their weekly drinking targets. If users struggle to meet those targets, the plan adjusts the remaining weeks and
              extends the timeline if needed, keeping the final goal within reach without discouraging them.
            </p>
            <p>I contributed to the onboarding experience and designed the plan view on the home screen, where users track their progress.</p>
          </TextSection>
        </Reveal>

        <Reveal index={21}>
          <TippleDeviceVideo
            {...EXTENDED_CALENDAR_VIDEO}
            label="Opening the Tipple calendar to see the 6-Week Plan’s weekly progress"
          />
        </Reveal>

        <Reveal index={22}>
          <Prose>
            <p>
              With trial conversion and first month renewal as our priorities, we focused our efforts on the earlier stages of the experience. Designing for plan completion remains an opportunity for
              longer term retention.
            </p>
          </Prose>
        </Reveal>
      </div>

      <Reveal index={23}>
        <TextSection heading="Bringing it all together">
          <p>
            We shipped quickly, and the features overlapped with each other and with other tests, so I can’t credit the growth to any single one. But the direction is clear: with each stage, more
            people kept coming back.
          </p>
          <p>Trial to paid grew too, from 24% to 35%. It peaked at 37%, then dipped slightly in the final stage, when we were also testing higher prices.</p>
          <ResultsTable
            columns={[
              { key: "stage", label: "" },
              { key: "d1", label: "Day 1 retention", align: "right" },
              { key: "d6", label: "Day 6 retention", align: "right" },
              { key: "d30", label: "Day 30 retention", align: "right" },
              { key: "t2p", label: "Trial to paid", align: "right" },
            ]}
            rows={[
              { stage: "Before chat", d1: "29%", d6: "5%", d30: "2%", t2p: "24%" },
              { stage: "+ Chat", d1: "52%", d6: "18%", d30: "5%", t2p: "32%" },
              { stage: "+ Daily intentions", d1: "58%", d6: "22%", d30: "8%", t2p: "37%" },
              { stage: "+ 6-Week Plan and weekly recap", d1: "63%", d6: "27%", d30: "11%", t2p: "35%" },
            ]}
            note="People who subscribed or started a free trial between 1 June and 30 September 2026, grouped by what had launched when they joined. Retention covers iOS subscribers, including free trials, and means logging drinks, or a dry day, that many days after subscribing. It leaves out days affected by a tracking gap on 10 August."
          />
        </TextSection>
      </Reveal>

      <div className="flex flex-col gap-[32px]">
        <Reveal index={24}>
          <TextSection heading="Designing for an Underserved User Segment">
            <p>
              Four months after launch, we identified an opportunity to better serve users who wanted to take a break or stop drinking entirely. Together with our CPO, we found that 29% of their
              trials converted to paid, compared with 38% for moderators. Closing this gap represented a potential 5% improvement in ROAS, as well as an opportunity to reach a wider audience and
              explore new angles for our ads.
            </p>
            <p>
              The existing experience had two limitations. The 6-Week Plan only supported gradual reduction, and the reward economy was better suited to moderators. Users who consistently logged
              zero drinks had few opportunities to earn coins outside of intentions and weekly settlements.
            </p>
            <p>
              We initially explored a more ambitious solution: a dedicated mode for users looking to stop drinking, centered around a sobriety timer, a common pattern in sobriety apps. However, we were
              one week away from a gate meeting that would decide the app’s next stage, so we narrowed it down to two changes that were quick to build and easy to defend. The first was a plan that
              reduced the drinking goal to zero immediately, set as the default for these users during onboarding. The second was a streak that rewards consecutive dry days with coins.
            </p>
            <p>
              I owned the initiative end to end. I made the business case, defined the strategy, wrote the PRD, and scoped, designed and prototyped the experience, working closely with our CPO
              throughout.
            </p>
          </TextSection>
        </Reveal>

        <Reveal index={25}>
          <TippleDeviceVideo
            {...DRY_DAY_STREAK_VIDEO}
            label="Claiming coins for a two-day dry streak in Tipple and returning to the calendar"
          />
        </Reveal>

        <Reveal index={26}>
          <Prose>
            <p>
              Despite these changes, the conversion gap persisted. This led me to question whether the problem was more fundamental to the product experience. While tracking alcohol consumption makes
              sense for users looking to moderate, those pursuing sobriety may find tracking time since their last drink more meaningful. It also raised a broader question about whether Tipple’s
              playful, gamified approach was equally suited to both audiences, or whether users pursuing sobriety would respond better to a more analytical experience.
            </p>
          </Prose>
        </Reveal>
      </div>

      <Reveal index={27}>
        <TextSection heading="Takeaways">
          <h3 className="font-medium mt-1">Connecting virtual rewards with real world progress</h3>
          <p>
            Virtual rewards can make progress feel tangible, while real world progress takes longer to materialize. I was surprised by how invested users became in Tipple’s world, from requesting new
            locations to caring deeply about their coins. This made me particularly interested in exploring both the potential and the limitations of virtual progression in supporting real world
            goals.
          </p>
          <h3 className="font-medium mt-2">Clear product bets simplify prioritization</h3>
          <p>
            Our core hypothesis was that an emotional connection with a character and its world could encourage adherence. Having a clear understanding of what made Tipple different gave us a
            framework for deciding what belonged in the MVP, where to invest and what could wait.
          </p>
          <h3 className="font-medium mt-2">Designing for the product’s stage of maturity</h3>
          <p>
            Building Tipple taught me to become more comfortable with leaving parts of an experience deliberately underdeveloped. As the product matured, our priorities shifted from trial acquisition
            to paid conversion, renewal and growth optimization. Rather than trying to perfect the entire experience at once, we focused our efforts on the most consequential bottlenecks at each
            stage.
          </p>
          <p>
            The art followed the same logic. I generated the first mascot and scenes with AI, because we didn’t want to invest heavily before the app had proved its potential. Once it had, a lead tech
            artist joined and improved the art style.
          </p>
        </TextSection>
      </Reveal>

      <Reveal index={28} className="max-w-[560px] mx-auto flex flex-col gap-1 text-sm text-[var(--color-fg-muted)]">
        <h2 className="font-medium">Acknowledgments</h2>
        <p className="font-normal leading-[1.4em]">The work shown here was made alongside three brilliant people: Will Wynne (CPO), Hakan Özdemir (full stack engineer) and Uģis Bērziņš (lead tech artist).</p>
      </Reveal>

      <Reveal index={29} className="max-w-[560px] mx-auto w-full flex flex-col mt-10 md:mt-0">
        <div className="h-px bg-[var(--color-border)]" />
        <div className="h-[80px]" />
        <Link href="/case-studies/leti" className="group block">
          <article className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] cursor-pointer hover:bg-[var(--color-surface)] active:scale-[0.99] transition-colors">
            <ImageBlock
              src={LETI_COVER_POSTER}
              alt="Leti: a voice-first conversation app"
              width={1120}
              height={840}
              className="shadow-[inset_0_0_0_1px_rgba(0,0,0,0.07)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)] rounded-none"
            />
            <div className="flex flex-col gap-1 p-4">
              <h2 className="text-base font-medium leading-[1.3] text-[var(--color-fg)]">Leti: a voice-first conversation app</h2>
              <p className="text-sm leading-[1.45] text-[var(--color-fg-muted)]">Owning product design end to end, from system prompt to shipped App Store product.</p>
            </div>
          </article>
        </Link>
        <div className="flex justify-between gap-6 mt-[80px]">
          {socials.map((s) => (
            <DirectionalUnderline
              as="a"
              key={s.label}
              href={s.href}
              target={s.href.startsWith("mailto:") ? undefined : "_blank"}
              className="group flex items-center text-base font-medium"
              style={{ lineHeight: 1.5, color: "var(--color-fg)" }}
            >
              {s.label}
              <svg className="ml-[0.3em] size-[0.55em]" fill="none" viewBox="-1 -1 12 12" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M1.004 9.166 9.337.833m0 0v8.333m0-8.333H1.004" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </DirectionalUnderline>
          ))}
        </div>
      </Reveal>
    </CaseStudyLayout>
  )
}
