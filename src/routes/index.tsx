import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDown,
  BookOpen,
  Coffee,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sprout,
  Wind,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Exam Week Without the Crash | INT335 Student Toolkit" },
      {
        name: "description",
        content:
          "A student-centered exam week planner, focus timer, and daily wellbeing checklist from INT335 Design Thinking at Lovely Professional University.",
      },
      { property: "og:title", content: "Exam Week Without the Crash | INT335" },
      {
        property: "og:description",
        content:
          "Plan study time, take restorative breaks, and protect the habits that help you feel your best during exam week.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type TimerMode = "focus" | "break";
type ScheduleBlock = {
  kind: "focus" | "break";
  start: string;
  end: string;
  minutes: number;
};

const TIMER_SECONDS: Record<TimerMode, number> = { focus: 25 * 60, break: 5 * 60 };
const CIRCLE_LENGTH = 307.9;

const HABITS = [
  { id: "sleep", label: "Get 6+ hours of sleep", detail: "Rest is part of the revision plan." },
  { id: "walk", label: "Take a 15-minute walk", detail: "A little movement can clear your head." },
  {
    id: "topics",
    label: "No new topics 2 hours before the exam",
    detail: "Use that time for a calm review instead.",
  },
  { id: "water", label: "Drink water regularly", detail: "Keep a glass within reach." },
] as const;

type HabitId = (typeof HABITS)[number]["id"];

function formatTime(totalMinutes: number) {
  const hour = Math.floor(totalMinutes / 60) % 24;
  const minute = totalMinutes % 60;
  const displayHour = hour % 12 || 12;
  const period = hour < 12 ? "AM" : "PM";
  return `${displayHour}:${String(minute).padStart(2, "0")} ${period}`;
}

function makeSchedule(availableHours: number): ScheduleBlock[] {
  let minutesLeft = Math.round(Math.min(12, Math.max(1, availableHours)) * 60);
  let clock = 9 * 60;
  const blocks: ScheduleBlock[] = [];

  while (minutesLeft > 0) {
    const focusMinutes = Math.min(50, minutesLeft);
    blocks.push({
      kind: "focus",
      start: formatTime(clock),
      end: formatTime(clock + focusMinutes),
      minutes: focusMinutes,
    });
    clock += focusMinutes;
    minutesLeft -= focusMinutes;

    if (minutesLeft > 0) {
      const breakMinutes = Math.min(10, minutesLeft);
      blocks.push({
        kind: "break",
        start: formatTime(clock),
        end: formatTime(clock + breakMinutes),
        minutes: breakMinutes,
      });
      clock += breakMinutes;
      minutesLeft -= breakMinutes;
    }
  }

  return blocks;
}

function Index() {
  const [subject, setSubject] = useState("");
  const [daysLeft, setDaysLeft] = useState("2");
  const [hoursAvailable, setHoursAvailable] = useState("6");
  const [timerMode, setTimerMode] = useState<TimerMode>("focus");
  const [remainingSeconds, setRemainingSeconds] = useState(TIMER_SECONDS.focus);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathRemaining, setBreathRemaining] = useState(60);
  const [habits, setHabits] = useState<Record<HabitId, boolean>>({
    sleep: false,
    walk: false,
    topics: false,
    water: false,
  });

  const availableHours = Math.max(1, Math.min(12, Number(hoursAvailable) || 1));
  const schedule = useMemo(() => makeSchedule(availableHours), [availableHours]);
  const completedHabits = HABITS.filter((habit) => habits[habit.id]).length;
  const duration = TIMER_SECONDS[timerMode];
  const progress = (duration - remainingSeconds) / duration;
  const ringOffset = CIRCLE_LENGTH * (1 - progress);
  const displayMinutes = String(Math.floor(remainingSeconds / 60)).padStart(2, "0");
  const displaySeconds = String(remainingSeconds % 60).padStart(2, "0");
  const breathPhase = (60 - breathRemaining) % 12;
  const breathCue = breathPhase < 4 ? "Breathe in" : breathPhase < 6 ? "Hold" : "Breathe out";

  useEffect(() => {
    if (!isRunning || remainingSeconds === 0) return;

    const interval = window.setInterval(() => {
      setRemainingSeconds((seconds) => Math.max(0, seconds - 1));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isRunning, remainingSeconds]);

  useEffect(() => {
    if (remainingSeconds === 0) setIsRunning(false);
  }, [remainingSeconds]);

  useEffect(() => {
    if (!isBreathing) return;

    const interval = window.setInterval(() => {
      setBreathRemaining((seconds) => Math.max(0, seconds - 1));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isBreathing]);

  useEffect(() => {
    if (breathRemaining === 0) setIsBreathing(false);
  }, [breathRemaining]);

  function chooseTimerMode(mode: TimerMode) {
    setTimerMode(mode);
    setRemainingSeconds(TIMER_SECONDS[mode]);
    setIsRunning(false);
  }

  function resetChecklist() {
    setHabits({ sleep: false, walk: false, topics: false, water: false });
  }

  return (
    <div className="app-shell" id="top">
      <header className="site-header">
        <div className="site-header__inner">
          <a className="brand-lockup" href="#top" aria-label="Exam Week Without the Crash, home">
            <span className="brand-mark" aria-hidden="true"><Sprout /></span>
            <span className="brand-copy">
              <span className="brand-name">Exam week, gently.</span>
              <span className="brand-context">INT335 · Lovely Professional University</span>
            </span>
          </a>
          <nav className="main-nav" aria-label="Main navigation">
            <a href="#research">Student insights</a>
            <a href="#toolkit">Toolkit</a>
            <a href="#survival">Daily checklist</a>
          </nav>
          <Button asChild size="sm" className="header-cta">
            <a href="#toolkit">Try the planner <ArrowDown aria-hidden="true" /></a>
          </Button>
        </div>
      </header>

      <main>
        <section className="hero-section" aria-labelledby="page-title">
          <div className="content-frame hero-grid">
            <div className="hero-copy">
              <p className="eyebrow"><span className="eyebrow-dot" /> A student-led Design Thinking project</p>
              <h1 id="page-title">Exam Week<br />Without the Crash</h1>
              <p className="hero-mission">
                A student-built toolkit to help you get through exam week without burnout, all-nighters, or losing sight of your wellbeing.
              </p>
              <Button asChild size="lg" className="hero-cta">
                <a href="#toolkit">Try the Planner <ArrowDown aria-hidden="true" /></a>
              </Button>
              <p className="hero-note">A calmer plan starts with today.</p>
            </div>

            <aside className="hero-aside" aria-label="A gentler study rhythm">
              <p className="hero-aside__label">A gentler rhythm</p>
              <p className="hero-aside__title">Make room for<br />the reset, too.</p>
              <div className="rhythm-list">
                <div className="rhythm-row">
                  <span className="rhythm-mark rhythm-mark--study" aria-hidden="true" />
                  <span><strong>50 minutes</strong><small>One focused session</small></span>
                </div>
                <div className="rhythm-row">
                  <span className="rhythm-mark rhythm-mark--break" aria-hidden="true" />
                  <span><strong>10 minutes</strong><small>Step away and reset</small></span>
                </div>
                <div className="rhythm-row">
                  <span className="rhythm-mark rhythm-mark--rest" aria-hidden="true" />
                  <span><strong>10:30 PM</strong><small>Wind-down cutoff</small></span>
                </div>
              </div>
              <p className="hero-aside__footnote">Your wellbeing belongs in the plan.</p>
            </aside>
          </div>
          <div className="content-frame hero-bottomline">
            <span>INT335 · Design Thinking</span>
            <span>Team 13 · Project P13</span>
          </div>
        </section>

        <section className="research-section" id="research" aria-labelledby="research-title">
          <div className="content-frame">
            <div className="section-heading section-heading--compact">
              <div>
                <p className="eyebrow">What students told us</p>
                <h2 id="research-title">A clearer picture of exam week.</h2>
              </div>
              <p className="section-intro">Early research signals that shaped our project direction.</p>
            </div>
            <div className="insight-grid">
              <article className="insight-item">
                <span className="insight-index">01</span>
                <p className="insight-value">72<span>%</span></p>
                <h3>Get under 5 hours of sleep</h3>
                <p className="insight-caption">Sleep often gets squeezed out during exam week.</p>
              </article>
              <article className="insight-item">
                <span className="insight-index">02</span>
                <p className="insight-value">4.2<span className="insight-denominator">/5</span></p>
                <h3>Average stress level</h3>
                <p className="insight-caption">A high-pressure week deserves a steadier approach.</p>
              </article>
              <article className="insight-item">
                <span className="insight-index">03</span>
                <p className="insight-value insight-value--text">Time<br />management</p>
                <h3>Top struggle</h3>
                <p className="insight-caption">Knowing what to do next can be its own challenge.</p>
              </article>
              <article className="insight-item">
                <span className="insight-index">04</span>
                <p className="insight-value">65<span>%</span></p>
                <h3>Start studying 2–3 days before</h3>
                <p className="insight-caption">A little planning can make that time feel more manageable.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="toolkit-section" id="toolkit" aria-labelledby="toolkit-title">
          <div className="content-frame">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Your exam-week toolkit</p>
                <h2 id="toolkit-title">Make a plan that leaves room to breathe.</h2>
              </div>
              <p className="section-intro">Small, steady steps for the day in front of you.</p>
            </div>

            <div className="tool-grid">
              <section className="tool-panel planner-panel" aria-labelledby="planner-title">
                <div className="tool-panel__heading">
                  <div className="tool-icon" aria-hidden="true"><BookOpen /></div>
                  <div>
                    <p className="tool-kicker">Plan your day</p>
                    <h3 id="planner-title">Crash-Free Day Planner</h3>
                  </div>
                </div>

                <div className="planner-form">
                  <label className="field-group field-group--wide" htmlFor="subject">
                    <span>Subject</span>
                    <input
                      className="field-control"
                      id="subject"
                      type="text"
                      placeholder="e.g. Human-computer interaction"
                      value={subject}
                      onChange={(event) => setSubject(event.target.value)}
                    />
                  </label>
                  <label className="field-group" htmlFor="days-left">
                    <span>Days left</span>
                    <input
                      className="field-control"
                      id="days-left"
                      type="number"
                      min="1"
                      max="30"
                      inputMode="numeric"
                      value={daysLeft}
                      onChange={(event) => setDaysLeft(event.target.value)}
                    />
                  </label>
                  <label className="field-group" htmlFor="hours-available">
                    <span>Hours available today</span>
                    <input
                      className="field-control"
                      id="hours-available"
                      type="number"
                      min="1"
                      max="12"
                      inputMode="numeric"
                      value={hoursAvailable}
                      onChange={(event) => setHoursAvailable(event.target.value)}
                    />
                  </label>
                </div>

                <div className="schedule-output" aria-live="polite">
                  <div className="schedule-heading">
                    <div>
                      <p className="schedule-eyebrow">A steady start at 9:00 AM</p>
                      <h4>Today’s study blocks</h4>
                    </div>
                    <span className="schedule-days">{Math.max(1, Number(daysLeft) || 1)} days left</span>
                  </div>
                  <p className="schedule-subject">{subject.trim() || "Your subject"} · {availableHours} {availableHours === 1 ? "hour" : "hours"} set aside</p>
                  <ol className="schedule-list">
                    {schedule.map((block, index) => (
                      <li className="schedule-row" key={`${block.kind}-${index}`}>
                        <span className={`schedule-kind schedule-kind--${block.kind}`} aria-hidden="true">
                          {block.kind === "focus" ? <BookOpen /> : <Coffee />}
                        </span>
                        <span className="schedule-time">{block.start} – {block.end}</span>
                        <span className="schedule-label">{block.kind === "focus" ? `Focus on ${subject.trim() || "your subject"}` : "Take a proper break"}</span>
                        <span className="schedule-length">{block.minutes} min</span>
                      </li>
                    ))}
                  </ol>
                  <div className="cutoff-note"><Moon aria-hidden="true" /> Wrap up by 10:30 PM to protect your sleep.</div>
                </div>
              </section>

              <section className="tool-panel timer-panel" aria-labelledby="timer-title">
                <div className="tool-panel__heading">
                  <div className="tool-icon" aria-hidden="true"><Wind /></div>
                  <div>
                    <p className="tool-kicker">Find your focus</p>
                    <h3 id="timer-title">Focus &amp; Calm Timer</h3>
                  </div>
                </div>

                <div className="timer-modes" role="group" aria-label="Timer mode">
                  <Button
                    type="button"
                    variant={timerMode === "focus" ? "secondary" : "ghost"}
                    aria-pressed={timerMode === "focus"}
                    onClick={() => chooseTimerMode("focus")}
                  >
                    Focus · 25 min
                  </Button>
                  <Button
                    type="button"
                    variant={timerMode === "break" ? "secondary" : "ghost"}
                    aria-pressed={timerMode === "break"}
                    onClick={() => chooseTimerMode("break")}
                  >
                    Break · 5 min
                  </Button>
                </div>

                <div className="timer-face" aria-label={`${displayMinutes} minutes ${displaySeconds} seconds remaining`}>
                  <svg className="timer-ring" viewBox="0 0 120 120" aria-hidden="true">
                    <circle className="timer-ring__track" cx="60" cy="60" r="49" />
                    <circle
                      className="timer-ring__progress"
                      cx="60"
                      cy="60"
                      r="49"
                      strokeDasharray={CIRCLE_LENGTH}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>
                  <span className="timer-readout" aria-hidden="true">{displayMinutes}:{displaySeconds}</span>
                </div>

                <p className="timer-caption" aria-live="off">{isRunning ? (timerMode === "focus" ? "One thing at a time." : "Rest is productive, too.") : "Ready when you are."}</p>
                <div className="timer-actions">
                  <Button
                    type="button"
                    onClick={() => setIsRunning((running) => !running)}
                    aria-label={isRunning ? "Pause timer" : "Start timer"}
                  >
                    {isRunning ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
                    {isRunning ? "Pause" : "Start"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsRunning(false);
                      setRemainingSeconds(TIMER_SECONDS[timerMode]);
                    }}
                  >
                    <RotateCcw aria-hidden="true" /> Reset
                  </Button>
                </div>

                <div className={`breathing-tool${isBreathing ? " breathing-tool--active" : ""}`}>
                  <div className="breathing-copy">
                    <span className="breathing-icon" aria-hidden="true"><Wind /></span>
                    <div>
                      <h4>Need a moment?</h4>
                      <p>{isBreathing ? `${breathCue} · ${breathRemaining}s` : "Take a 60-second breathing reset."}</p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (isBreathing) {
                        setIsBreathing(false);
                        setBreathRemaining(60);
                      } else {
                        setBreathRemaining(60);
                        setIsBreathing(true);
                      }
                    }}
                  >
                    {isBreathing ? "End reset" : "Begin"}
                  </Button>
                </div>
              </section>
            </div>
          </div>
        </section>

        <section className="survival-section" id="survival" aria-labelledby="survival-title">
          <div className="content-frame survival-layout">
            <div className="survival-intro">
              <p className="eyebrow">A check-in with yourself</p>
              <h2 id="survival-title">Daily Survival Checklist</h2>
              <p>Four small ways to look after the person doing the studying.</p>
            </div>
            <div className="checklist-panel">
              <div className="checklist-header">
                <div>
                  <p className="tool-kicker">Today, at your pace</p>
                  <h3>{completedHabits} of 4 habits checked</h3>
                </div>
                <Button type="button" variant="ghost" size="icon" onClick={resetChecklist} aria-label="Clear checklist" title="Clear checklist">
                  <RotateCcw aria-hidden="true" />
                </Button>
              </div>
              <progress className="checklist-progress" value={completedHabits} max={4} aria-label={`${completedHabits} of 4 habits checked`} />
              <div className="habit-list">
                {HABITS.map((habit) => (
                  <div className="habit-row" key={habit.id}>
                    <Checkbox
                      id={`habit-${habit.id}`}
                      checked={habits[habit.id]}
                      onCheckedChange={(checked) => {
                        setHabits((current) => ({ ...current, [habit.id]: checked === true }));
                      }}
                    />
                    <label className="habit-label" htmlFor={`habit-${habit.id}`}>
                      <span className="habit-title">{habit.label}</span>
                      <span className="habit-detail">{habit.detail}</span>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="content-frame footer-content">
          <div className="footer-project">
            <span className="footer-mark" aria-hidden="true"><Sprout /></span>
            <p>INT335 Design Thinking — Team 13 (Project P13)</p>
          </div>
          <p className="footer-credits">
            Team: Divyanshu Sisodiya, Raj Dhar Dwivedi, Astha Kumari, Kadimisetti Navadeep Sai<br />
            Mentor: Amandeep Kaur <span aria-hidden="true">·</span> Lovely Professional University
          </p>
        </div>
      </footer>
    </div>
  );
}
