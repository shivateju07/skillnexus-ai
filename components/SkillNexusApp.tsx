"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart3, Bookmark, Bot, CalendarDays, CheckCircle2, ChevronDown, ChevronRight,
  Flame, FolderKanban, GraduationCap, LayoutDashboard, LogOut,
  PlayCircle, Search, Settings, Sparkles, Target, Timer, Trophy, AlertTriangle,
  BookOpen, Send, Trash2, Pencil, Plus, RotateCcw, Star,
} from "lucide-react";
import { CAREER_PATHS, allTopics, findTopic, getPath, pathStats, type Topic } from "@/lib/curriculum";
import {
  QUESTION_BANK, emptyUserData, moduleProgress, nextTopic, pathProgress, readiness,
  streakDays, todayKey, topicProgress, topicQuestions, weeklyActivity,
  type Project, type Question, type Status, type UserData,
} from "@/lib/logic";

interface Account { id: string; name: string; email: string; pass: string; pathId: string }
interface Store { accounts: Account[]; sessionId: string | null; data: Record<string, UserData> }
type View = "landing" | "auth" | "onboarding" | "dashboard" | "learn" | "planner" | "mentor" | "assessments" | "projects" | "analytics" | "settings";

const STORE_KEY = "skillnexus-ai-v1";
const hash = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return String(h); };
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

function Ring({ pct, label }: { pct: number; label: string }) {
  return (
    <div className="ring" style={{ ["--pct" as string]: pct }} role="img" aria-label={`${label}: ${pct}%`}>
      <div><div><div className="text-2xl font-extrabold">{pct}%</div><div className="text-[11px] text-[#D1D5DB] px-2">{label}</div></div></div>
    </div>
  );
}
function Bar({ pct }: { pct: number }) {
  return <div className="progress-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><div className="progress-fill" style={{ width: `${pct}%` }} /></div>;
}
function Stat({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string; sub?: string }) {
  return (
    <div className="glass p-4">
      <div className="flex items-center gap-2 text-[#D1D5DB] text-xs font-semibold uppercase tracking-wide">{icon}{label}</div>
      <div className="text-2xl font-extrabold mt-1">{value}</div>
      {sub && <div className="text-xs text-[#D1D5DB] mt-1">{sub}</div>}
    </div>
  );
}

export default function SkillNexusApp() {
  const [mounted, setMounted] = useState(false);
  const [store, setStore] = useState<Store>({ accounts: [], sessionId: null, data: {} });
  const [view, setView] = useState<View>("landing");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Store;
        setStore(parsed);
        if (parsed.sessionId) setView("dashboard");
      }
    } catch { /* fresh start */ }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) localStorage.setItem(STORE_KEY, JSON.stringify(store));
  }, [store, mounted]);

  const account = store.accounts.find((a) => a.id === store.sessionId) ?? null;
  const data: UserData = (account && store.data[account.id]) || emptyUserData();
  const path = getPath(account?.pathId ?? "ai-engineer");

  const updateData = (fn: (d: UserData) => UserData) => {
    if (!account) return;
    setStore((s) => ({ ...s, data: { ...s.data, [account.id]: fn(s.data[account.id] ?? emptyUserData()) } }));
  };
  const touch = (d: UserData, type: string): UserData => ({
    ...d, activity: [...d.activity, { date: todayKey(), type }],
  });

  const flash = (msg: string) => { setNotice(msg); window.setTimeout(() => setNotice(""), 3500); };

  if (!mounted) return <main className="min-h-screen grid place-items-center"><p className="text-[#E5E7EB]">Loading SKILLNEXUS AI…</p></main>;

  return (
    <div className="min-h-screen">
      {notice && (
        <div role="status" className="fixed top-4 left-1/2 -translate-x-1/2 z-50 glass px-4 py-2 text-sm font-semibold" style={{ borderColor: "rgba(20,163,176,.7)" }}>
          {notice}
        </div>
      )}
      {view === "landing" && (
        <Landing
          onStart={() => setView(account ? "dashboard" : "auth")}
          onExplore={(pathId) => {
            if (account) {
              setStore((s) => ({ ...s, accounts: s.accounts.map((a) => a.id === account.id ? { ...a, pathId } : a) }));
              setView("learn");
            } else setView("auth");
          }}
          loggedIn={Boolean(account)}
        />
      )}
      {view === "auth" && (
        <Auth
          store={store}
          onBack={() => setView("landing")}
          onAuth={(acc, isNew) => {
            setStore((s) => ({
              accounts: isNew ? [...s.accounts, acc] : s.accounts,
              sessionId: acc.id,
              data: { ...s.data, [acc.id]: s.data[acc.id] ?? emptyUserData() },
            }));
            setView(isNew ? "onboarding" : "dashboard");
          }}
          onResetPassword={(email, newPass) => {
            setStore((s) => ({ ...s, accounts: s.accounts.map((a) => a.email === email ? { ...a, pass: hash(newPass) } : a) }));
            flash("Local demo password reset. Log in with your new password.");
          }}
        />
      )}
      {account && view !== "landing" && view !== "auth" && (
        <Shell
          account={account} view={view} setView={setView}
          onLogout={() => { setStore((s) => ({ ...s, sessionId: null })); setView("landing"); }}
          onHome={() => setView("landing")}
        >
          {view === "onboarding" && (
            <Onboarding
              current={account.pathId}
              onPick={(pathId) => {
                setStore((s) => ({ ...s, accounts: s.accounts.map((a) => a.id === account.id ? { ...a, pathId } : a) }));
                setView("dashboard"); flash("Career path saved. Your roadmap is ready.");
              }}
            />
          )}
          {view === "dashboard" && <Dashboard account={account} data={data} path={path} go={setView} />}
          {view === "learn" && <Learn data={data} path={path} updateData={updateData} touch={touch} flash={flash} go={setView} />}
          {view === "planner" && <Planner data={data} path={path} updateData={updateData} flash={flash} />}
          {view === "mentor" && <Mentor data={data} path={path} updateData={updateData} />}
          {view === "assessments" && <Assessments data={data} path={path} updateData={updateData} touch={touch} flash={flash} />}
          {view === "projects" && <Projects data={data} updateData={updateData} touch={touch} flash={flash} />}
          {view === "analytics" && <Analytics data={data} path={path} go={setView} />}
          {view === "settings" && (
            <SettingsView
              account={account} data={data}
              onPath={(pathId) => setStore((s) => ({ ...s, accounts: s.accounts.map((a) => a.id === account.id ? { ...a, pathId } : a) }))}
              onName={(name) => setStore((s) => ({ ...s, accounts: s.accounts.map((a) => a.id === account.id ? { ...a, name } : a) }))}
              onReset={() => { updateData(() => emptyUserData()); flash("Progress reset for this local account."); }}
              flash={flash}
            />
          )}
        </Shell>
      )}
      {!account && view !== "landing" && view !== "auth" && (
        <main className="min-h-screen grid place-items-center p-6">
          <div className="glass p-8 max-w-md text-center">
            <h1 className="text-2xl font-extrabold">Please log in first</h1>
            <p className="text-[#D1D5DB] mt-2">Your dashboard is protected. Create a local demo account to continue.</p>
            <button className="btn btn-primary mt-5" onClick={() => setView("auth")}>Go to login</button>
          </div>
        </main>
      )}
    </div>
  );
}

function Logo() {
  return (
    <span className="inline-flex items-center gap-2 font-extrabold tracking-tight">
      <span className="grid place-items-center w-9 h-9 rounded-[4px]" style={{ background: "#14A3B0" }}>
        <Sparkles size={18} color="#111827" aria-hidden />
      </span>
      SKILL<span className="text-[#14A3B0]">NEXUS</span>&nbsp;AI
    </span>
  );
}

function Landing({ onStart, onExplore, loggedIn }: { onStart: () => void; onExplore: (id: string) => void; loggedIn: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const paths = [
    { id: "ai-engineer", name: "AI Engineer", panelName: "AI Engineer", sub: "Roadmap · Live" },
    { id: "ml-engineer", name: "ML Engineer", panelName: "Machine Learning Engineer", sub: "Assessments · Live" },
    { id: "data-analyst", name: "Data Analyst", panelName: "Data Analyst", sub: "SQL · Analytics" },
    { id: "python-developer", name: "Python Developer", panelName: "Python Developer", sub: "Projects · Proof" },
    { id: "software-engineer", name: "Software Engineer", panelName: "Software Engineer", sub: "DSA · Interview prep" },
  ];
  const cards = [
    { title: "Roadmaps with sequence", text: "Level → Module → Topic → Subtopic. Always know what to learn next, and why it comes next." },
    { title: "Tracker that tells truth", text: "Status, notes, bookmarks, difficult flags, target dates and time logging. Percentages are derived, never stored twice." },
    { title: "Assessments & weak areas", text: "Topic checks and module tests with explanations, attempt history and weak-area detection across Python, SQL, ML and DSA." },
    { title: "Daily study planner", text: "Daily and weekly goals with a 7-day topic planner, streaks and upcoming tasks from your real activity." },
    { title: "Nexus Mentor", text: "Context-aware guidance using your path, current topic and weak areas. Live LLM answers with your own key; honest local fallback otherwise." },
    { title: "Project portfolio", text: "Record projects with technologies, GitHub and live links — the proof layer recruiters actually open." },
  ];
  const steps = [
    { title: "Pick a path", text: "Choose one career direction. One path, finished, beats five paths sampled." },
    { title: "Study subtopics", text: "Small units, daily plan, notes in your own words. Confidence from revision." },
    { title: "Test & build", text: "Assessments expose weak areas. Projects turn knowledge into evidence." },
    { title: "Prove readiness", text: "A transparent score from curriculum, tests, projects and consistency." },
  ];
  const bars = [
    { label: "Curriculum", weight: 35 },
    { label: "Assessments", weight: 25 },
    { label: "Projects", weight: 20 },
    { label: "Consistency", weight: 10 },
    { label: "Interview / DSA", weight: 10 },
  ];

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const q = <T extends Element>(sel: string) => root.querySelector<T>(sel);
    const qa = <T extends Element>(sel: string) => Array.from(root.querySelectorAll<T>(sel));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) root.classList.add("snx-reduced");

    // Portfolio-style scroll intro: dark -> letters -> floating cards -> melt to cover
    const intro = q<HTMLElement>(".snx-intro");
    const stage = q<HTMLElement>(".snx-stage");
    const core = q<HTMLElement>(".snx-intro-core");
    const eyebrow = q<HTMLElement>(".snx-intro-eyebrow");
    const sub = q<HTMLElement>(".snx-intro-sub");
    const rings = q<HTMLElement>(".snx-rings");
    const cue = q<HTMLElement>(".snx-scroll-cue");
    const letters = qa<HTMLElement>(".snx-flex-name span");
    const floatCards = qa<HTMLElement>(".snx-float-card");
    const badges = qa<HTMLElement>(".snx-badge");
    const clamp = (v: number) => Math.max(0, Math.min(1, v));
    const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const from = [[-260, -150, -14], [280, -170, 12], [-300, 190, 10], [300, 180, -11], [0, 260, 5]];

    const renderIntro = () => {
      if (!intro || !stage || !core || !eyebrow || !sub || !rings || !cue) return;
      if (reduced) return;
      const r = intro.getBoundingClientRect();
      const total = intro.offsetHeight - window.innerHeight;
      const p = total > 0 ? clamp(-r.top / total) : 1;
      const melt = ease(seg(p, 0.72, 0.98));
      const bg = [lerp(11, 248, melt), lerp(18, 250, melt), lerp(32, 252, melt)];
      stage.style.background = `rgb(${bg.map(Math.round).join(",")})`;
      stage.style.setProperty("--snx-grid-o", String(1 - melt));
      const eo = ease(seg(p, 0.03, 0.14));
      eyebrow.style.opacity = String(eo * (1 - melt));
      eyebrow.style.transform = `translateY(${16 * (1 - eo)}px)`;
      letters.forEach((el, i) => {
        const t = ease(seg(p, 0.06 + i * 0.018, 0.24 + i * 0.018));
        el.style.opacity = String(t);
        el.style.transform = `translateY(${70 * (1 - t)}px) rotate(${4 * (1 - t)}deg)`;
      });
      const so = ease(seg(p, 0.3, 0.42));
      sub.style.opacity = String(so * (1 - melt));
      sub.style.transform = `translateY(${22 * (1 - so)}px)`;
      const ro = ease(seg(p, 0.34, 0.58));
      rings.style.opacity = String(ro * 0.9 * (1 - melt));
      rings.style.transform = `scale(${0.72 + 0.28 * ro}) rotate(${p * 38}deg)`;
      floatCards.forEach((el, i) => {
        const t = ease(seg(p, 0.38 + i * 0.045, 0.62 + i * 0.045));
        const f = from[i] ?? [0, 0, 0];
        el.style.opacity = String(t * (1 - melt * 0.92));
        el.style.transform = `translate(${f[0] * (1 - t) + (i % 2 ? -1 : 1) * melt * 70}px,${f[1] * (1 - t) - melt * 90}px) rotate(${f[2] * (1 - t)}deg) scale(${0.86 + 0.14 * t - melt * 0.08})`;
      });
      badges.forEach((el, i) => {
        const t = ease(seg(p, 0.52 + i * 0.05, 0.7 + i * 0.05));
        el.style.opacity = String(t * (1 - melt));
        el.style.transform = `translateY(${24 * (1 - t)}px) scale(${0.85 + 0.15 * t})`;
      });
      core.style.transform = `translateY(${-melt * 90}px) scale(${1 - melt * 0.16})`;
      core.style.opacity = String(1 - melt * 0.96);
      cue.style.opacity = String((1 - seg(p, 0.08, 0.2)) * (1 - melt));
    };

    // Scroll-linked progress bar + hero panel parallax
    const prog = q<HTMLElement>(".snx-progress");
    const panel = q<HTMLElement>(".snx-panel");
    const hero = q<HTMLElement>(".snx-hero");
    const onScroll = () => {
      renderIntro();
      const h = document.documentElement;
      if (prog && h.scrollHeight > h.clientHeight) {
        prog.style.width = `${(h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100}%`;
      }
      if (panel && hero && !reduced) {
        const hy = hero.offsetTop;
        if (window.scrollY > hy - 900 && window.scrollY < hy + 900) {
          panel.style.transform = `translateY(${(window.scrollY - hy) * -0.06}px)`;
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    // Staggered reveal
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e, i) => {
        if (e.isIntersecting) {
          (e.target as HTMLElement).style.transitionDelay = `${(i % 4) * 90}ms`;
          e.target.classList.add("snx-in");
          io.unobserve(e.target);
        }
      }),
      { threshold: 0.12 },
    );
    qa(".snx-rv").forEach((el) => io.observe(el));
    const revealTimer = window.setTimeout(() => {
      qa<HTMLElement>(".snx-rv").forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("snx-in");
      });
    }, 1200);

    // Readiness bars animate on scroll into view
    const rpanel = q<HTMLElement>(".snx-rpanel");
    const barIo = rpanel
      ? new IntersectionObserver(
          (entries, obs) => entries.forEach((e) => {
            if (e.isIntersecting) {
              qa<HTMLElement>(".snx-fill").forEach((f, i) => {
                window.setTimeout(() => { f.style.width = `${Number(f.dataset.w ?? 0) * 2.4}%`; }, i * 140);
              });
              obs.disconnect();
            }
          }),
          { threshold: 0.4 },
        )
      : null;
    if (rpanel && barIo) barIo.observe(rpanel);

    // Lightweight canvas network hero (no library)
    const canvas = q<HTMLCanvasElement>(".snx-net");
    let raf = 0;
    let onPointer: ((e: PointerEvent) => void) | null = null;
    let onCanvasResize: (() => void) | null = null;
    if (canvas && hero && !reduced) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        let W = 0;
        let H = 0;
        let mx = -999;
        let my = -999;
        let pts: { x: number; y: number; vx: number; vy: number }[] = [];
        const size = () => {
          W = canvas.width = canvas.offsetWidth;
          H = canvas.height = canvas.offsetHeight;
          pts = Array.from({ length: Math.min(70, Math.max(10, W / 18)) }, () => ({
            x: Math.random() * W,
            y: Math.random() * H,
            vx: (Math.random() - 0.5) * 0.35,
            vy: (Math.random() - 0.5) * 0.35,
          }));
        };
        size();
        onCanvasResize = size;
        window.addEventListener("resize", size);
        onPointer = (e: PointerEvent) => {
          const r = canvas.getBoundingClientRect();
          mx = e.clientX - r.left;
          my = e.clientY - r.top;
        };
        hero.addEventListener("pointermove", onPointer);
        const tick = () => {
          ctx.clearRect(0, 0, W, H);
          for (const p of pts) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0 || p.x > W) p.vx *= -1;
            if (p.y < 0 || p.y > H) p.vy *= -1;
            const d = Math.hypot(p.x - mx, p.y - my);
            ctx.beginPath();
            ctx.arc(p.x, p.y, d < 140 ? 2.6 : 1.6, 0, 7);
            ctx.fillStyle = d < 140 ? "rgba(14,124,134,.9)" : "rgba(100,116,139,.45)";
            ctx.fill();
          }
          for (let i = 0; i < pts.length; i++) {
            for (let j = i + 1; j < pts.length; j++) {
              const a = pts[i];
              const b = pts[j];
              const d = Math.hypot(a.x - b.x, a.y - b.y);
              if (d < 130) {
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.strokeStyle = `rgba(14,124,134,${(1 - d / 130) * 0.22})`;
                ctx.stroke();
              }
            }
          }
          raf = requestAnimationFrame(tick);
        };
        tick();
      }
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (onCanvasResize) window.removeEventListener("resize", onCanvasResize);
      if (hero && onPointer) hero.removeEventListener("pointermove", onPointer);
      window.clearTimeout(revealTimer);
      io.disconnect();
      barIo?.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="snx-landing" ref={rootRef}>
      <div className="snx-progress" aria-hidden />

      <section className="snx-intro" aria-label="SKILLNEXUS AI cover intro">
        <div className="snx-stage">
          <div className="snx-rings" aria-hidden />
          <div className="snx-badge snx-b1">982 SUBTOPICS</div>
          <div className="snx-badge snx-b2">READINESS SCORE</div>
          <div className="snx-badge snx-b3">LEARN → BUILD → TEACH</div>
          {paths.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className={`snx-float-card snx-fc${i + 1}`}
              onClick={() => onExplore(p.id)}
              aria-label={`Explore ${p.panelName}`}
            >
              <small>Path {String(i + 1).padStart(2, "0")}</small>
              <b>{p.name}</b>
              <i>{p.sub}</i>
            </button>
          ))}
          <div className="snx-intro-core">
            <div className="snx-intro-eyebrow">Career learning, structured</div>
            <div className="snx-flex-name" aria-label="SKILLNEXUS AI">
              {"SKILLNEXUS".split("").map((ch, i) => (
                <span key={i} aria-hidden>{ch}</span>
              ))}
              <span className="snx-ai" aria-hidden>AI</span>
            </div>
            <p className="snx-intro-sub">One path. Every topic. Proof you’re ready.</p>
          </div>
          <div className="snx-scroll-cue" aria-hidden>Scroll</div>
        </div>
      </section>

      <nav className="snx-nav" aria-label="Landing">
        <div className="snx-wrap snx-navin">
          <div className="snx-logo">SKILLNEXUS <b>AI</b></div>
          <div className="snx-links">
            <a href="#snx-paths">Paths</a>
            <a href="#snx-system">System</a>
            <a href="#snx-readiness">Readiness</a>
          </div>
          <button type="button" className="snx-btn snx-btn-small" onClick={onStart}>
            {loggedIn ? "Open dashboard" : "Start learning"} →
          </button>
        </div>
      </nav>

      <header className="snx-hero">
        <canvas className="snx-net" aria-hidden />
        <div className="snx-wrap snx-grid12">
          <div className="snx-eyebrow snx-rv">Career learning, structured</div>
          <h1 className="snx-h1 snx-rv">One path.<br />Every topic.<br /><em>Proof you’re ready.</em></h1>
          <aside className="snx-panel snx-rv">
            <h3>Five career paths</h3>
            {paths.map((p) => (
              <button key={p.id} type="button" className="snx-path" onClick={() => onExplore(p.id)}>
                {p.panelName} <span>Live</span>
              </button>
            ))}
            <div className="snx-ring">
              <b>982</b>
              <p>subtopics tracked one by one — progress is derived from real activity, never faked.</p>
            </div>
          </aside>
          <p className="snx-lede snx-rv">
            SKILLNEXUS AI turns a career goal into a guided system: roadmaps, a subtopic tracker,
            daily planning, assessments and transparent readiness analytics.
          </p>
          <div className="snx-cta snx-rv">
            <button type="button" className="snx-btn" onClick={onStart}>
              {loggedIn ? "Open dashboard" : "Choose your path"} →
            </button>
            <a className="snx-btn snx-btn-ghost" href="#snx-system">See how it works</a>
            <span className="snx-note">Free demo · data stays in your browser</span>
          </div>
        </div>
      </header>

      <div className="snx-stats">
        <div className="snx-wrap snx-grid12">
          <div className="snx-stat snx-rv"><b>5</b><p>career paths, Beginner → Industry-ready</p></div>
          <div className="snx-stat snx-rv"><b>48</b><p>modules across all paths</p></div>
          <div className="snx-stat snx-rv"><b>199</b><p>topics, broken into subtopics</p></div>
          <div className="snx-stat snx-rv"><b>982<i>.</i></b><p>subtopics you can track, note and revisit</p></div>
        </div>
      </div>

      <section className="snx-section" id="snx-paths">
        <div className="snx-wrap">
          <div className="snx-kicker snx-rv">The system</div>
          <h2 className="snx-h2 snx-rv">Not another tutorial list.<br />A learning operating system.</h2>
          <p className="snx-sub snx-rv">Scattered videos don’t make you job-ready. Sequence, tracking and evidence do.</p>
          <div className="snx-grid12 snx-cards">
            {cards.map((c, i) => (
              <article key={c.title} className="snx-card snx-rv">
                <div className="snx-num">{String(i + 1).padStart(2, "0")}</div>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="snx-section snx-dark" id="snx-system">
        <div className="snx-wrap">
          <div className="snx-kicker snx-rv">How it works</div>
          <h2 className="snx-h2 snx-rv">Learn. Build. <em>Teach.</em><br />In that order.</h2>
          <div className="snx-grid12 snx-steps">
            {steps.map((s, i) => (
              <div key={s.title} className="snx-step snx-rv">
                <b>{i + 1}</b>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="snx-section snx-readiness" id="snx-readiness">
        <div className="snx-wrap snx-grid12">
          <div className="snx-rtext">
            <div className="snx-kicker snx-rv">Career readiness</div>
            <h2 className="snx-h2 snx-rv">A score you can explain in an interview.</h2>
            <p className="snx-sub snx-rv">
              Weighted, transparent, and honest: readiness is evidence of preparation — not a job
              guarantee. No inflated percentages, no fake analytics.
            </p>
          </div>
          <div className="snx-rpanel snx-rv">
            {bars.map((b) => (
              <div key={b.label} className="snx-bar">
                <label>{b.label} <span>{b.weight}%</span></label>
                <div className="snx-track"><div className="snx-fill" data-w={b.weight} /></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="snx-final">
        <div className="snx-wrap">
          <div className="snx-kicker snx-rv">Start today</div>
          <h2 className="snx-h2 snx-rv">Your next topic is<br />already waiting.</h2>
          <p className="snx-sub snx-rv">
            Create a free local demo account, choose a path, and track your first subtopic in under a minute.
          </p>
          <button type="button" className="snx-btn snx-rv" onClick={onStart}>
            {loggedIn ? "Open dashboard" : "Start learning free"} →
          </button>
        </div>
      </section>

      <footer className="snx-footer">
        <div className="snx-wrap snx-foot">
          <span><b>SKILLNEXUS AI</b> · Built by C. Shiva Theju</span>
          <span>Free local demo · data stays in your browser · mentor live answers need your own key</span>
        </div>
      </footer>
    </div>
  );
}

function Auth({ store, onBack, onAuth, onResetPassword }: {
  store: Store; onBack: () => void;
  onAuth: (a: Account, isNew: boolean) => void;
  onResetPassword: (email: string, pass: string) => void;
}) {
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("signup");
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setError("");
    const em = email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return setError("Enter a valid email address.");
    if (pass.length < 6) return setError("Password must be at least 6 characters.");
    if (mode === "forgot") {
      if (!store.accounts.some((a) => a.email === em)) return setError("No local demo account found for that email.");
      onResetPassword(em, pass); setMode("login"); return;
    }
    if (mode === "signup") {
      if (name.trim().length < 2) return setError("Enter your name.");
      if (store.accounts.some((a) => a.email === em)) return setError("Account already exists. Log in instead.");
      onAuth({ id: uid(), name: name.trim(), email: em, pass: hash(pass), pathId: "ai-engineer" }, true);
    } else {
      const acc = store.accounts.find((a) => a.email === em && a.pass === hash(pass));
      if (!acc) return setError("Incorrect email or password for this local demo account.");
      onAuth(acc, false);
    }
  };
  return (
    <main className="min-h-screen grid place-items-center p-5">
      <div className="glass p-8 w-full max-w-md fade-up">
        <button className="btn btn-ghost btn-sm" onClick={onBack}>← Back to home</button>
        <div className="mt-5"><Logo /></div>
        <h1 className="text-2xl font-extrabold mt-4">
          {mode === "signup" ? "Create your account" : mode === "login" ? "Welcome back" : "Reset local password"}
        </h1>
        <p className="text-sm text-[#D1D5DB] mt-1">
          Local demo auth: your account and progress stay in this browser. Production uses Supabase/Cognito — see docs.
        </p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          {mode === "signup" && (
            <div><label className="lbl" htmlFor="name">Full name</label>
              <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required /></div>
          )}
          <div><label className="lbl" htmlFor="email">Email</label>
            <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></div>
          <div><label className="lbl" htmlFor="pass">{mode === "forgot" ? "New password" : "Password"}</label>
            <input id="pass" type="password" className="input" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} required /></div>
          {error && <p role="alert" className="text-sm text-[#F9FAFB]">{error}</p>}
          <button className="btn btn-primary w-full" type="submit">
            {mode === "signup" ? "Sign up and choose career" : mode === "login" ? "Log in" : "Reset password"}
          </button>
        </form>
        <div className="flex justify-between mt-5 text-sm">
          {mode !== "login" && <button className="text-[#14A3B0] font-semibold" onClick={() => setMode("login")}>Log in</button>}
          {mode !== "signup" && <button className="text-[#14A3B0] font-semibold" onClick={() => setMode("signup")}>Sign up</button>}
          {mode !== "forgot" && <button className="text-[#D1D5DB] font-semibold" onClick={() => setMode("forgot")}>Forgot password?</button>}
        </div>
        <p className="text-xs text-[#9CA3AF] mt-5">Google sign-in and email verification are production features via Supabase Auth / Amazon Cognito; they are not faked in this local MVP.</p>
      </div>
    </main>
  );
}

function Shell({ account, view, setView, onLogout, onHome, children }: {
  account: Account; view: View; setView: (v: View) => void; onLogout: () => void; onHome: () => void; children: React.ReactNode;
}) {
  const nav: [View, string, React.ReactNode][] = [
    ["dashboard", "Dashboard", <LayoutDashboard size={18} />],
    ["learn", "Learning tracker", <BookOpen size={18} />],
    ["planner", "Study planner", <CalendarDays size={18} />],
    ["mentor", "Nexus Mentor", <Bot size={18} />],
    ["assessments", "Assessments", <Target size={18} />],
    ["projects", "Projects", <FolderKanban size={18} />],
    ["analytics", "Career readiness", <BarChart3 size={18} />],
    ["settings", "Profile & settings", <Settings size={18} />],
  ];
  return (
    <div className="lg:grid lg:grid-cols-[260px_1fr] min-h-screen">
      <aside className="lg:sticky lg:top-0 lg:h-screen p-4 border-b lg:border-b-0 lg:border-r border-[#F9FAFB]/15">
        <button onClick={onHome} aria-label="SKILLNEXUS AI home"><Logo /></button>
        <p className="text-xs text-[#D1D5DB] mt-3 px-1">{account.name}<br />{account.email}</p>
        <nav className="mt-5 flex lg:flex-col gap-2 overflow-x-auto pb-1" aria-label="App">
          {nav.map(([v, label, icon]) => (
            <button key={v} className={`navbtn shrink-0 ${view === v ? "active" : ""}`} onClick={() => setView(v)} aria-current={view === v ? "page" : undefined}>
              {icon}<span>{label}</span>
            </button>
          ))}
          <button className="navbtn shrink-0" onClick={onLogout}><LogOut size={18} /><span>Log out</span></button>
        </nav>
      </aside>
      <main className="p-5 md:p-8 max-w-7xl w-full mx-auto">{children}</main>
    </div>
  );
}

function Onboarding({ current, onPick }: { current: string; onPick: (id: string) => void }) {
  const [picked, setPicked] = useState(current);
  return (
    <section>
      <h1 className="text-3xl font-extrabold">Choose your career path</h1>
      <p className="text-[#D1D5DB] mt-2">You can switch later in settings. Progress is tracked separately per account.</p>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5 mt-7" role="radiogroup" aria-label="Career path">
        {CAREER_PATHS.map((p, pi) => {
          const s = pathStats(p);
          return (
            <button key={p.id} role="radio" aria-checked={picked === p.id} onClick={() => setPicked(p.id)}
              className="glass p-6 text-left" style={picked === p.id ? { borderColor: p.accent, boxShadow: `0 0 0 2px ${p.accent}55` } : undefined}>
              <GraduationCap style={{ color: p.accent }} />
              <h2 className="text-lg font-extrabold mt-2">{p.name}</h2>
              <p className="text-sm text-[#D1D5DB] mt-1">{p.description}</p>
              <p className="text-xs text-[#9CA3AF] mt-3">{s.topics} topics · {s.subtopics} subtopics · ~{s.hours} hrs</p>
            </button>
          );
        })}
      </div>
      <button className="btn btn-primary mt-7" onClick={() => onPick(picked)}>Start my roadmap</button>
    </section>
  );
}

function Dashboard({ account, data, path, go }: { account: Account; data: UserData; path: ReturnType<typeof getPath>; go: (v: View) => void }) {
  const pp = pathProgress(path, data.progress);
  const next = nextTopic(path, data.progress);
  const week = weeklyActivity(data);
  const maxMin = Math.max(30, ...week.map((w) => w.minutes));
  const todayMin = data.timeLog.filter((x) => x.date === todayKey()).reduce((n, x) => n + x.minutes, 0);
  const r = readiness(path, data);
  const topics = allTopics(path);
  const mastered = topics.filter((t) => topicProgress(t, data.progress).status === "completed").slice(-5).reverse();
  const inProgress = topics.filter((t) => topicProgress(t, data.progress).status === "in-progress").slice(0, 5);
  const achievements: string[] = [];
  if (pp.completedTopics >= 1) achievements.push("First topic completed");
  if (pp.completedTopics >= 10) achievements.push("10 topics completed");
  if (data.attempts.length >= 1) achievements.push("First assessment taken");
  if (data.projects.length >= 1) achievements.push("First project added");
  if (streakDays(data) >= 3) achievements.push("3-day learning streak");
  const plannedToday = (data.plan[todayKey()] ?? []).map((id) => findTopic(id)?.topic).filter(Boolean) as Topic[];

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">Welcome back, {account.name.split(" ")[0]} 👋</h1>
          <p className="text-[#D1D5DB] mt-1">{path.name} · {path.tagline}</p>
        </div>
        <button className="btn btn-primary" onClick={() => go("learn")}><PlayCircle size={18} /> {next ? `Resume: ${next.name}` : "Review roadmap"}</button>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Stat icon={<CheckCircle2 size={15} />} label="Overall progress" value={`${pp.pct}%`} sub={`${pp.completedTopics}/${pp.totalTopics} topics · ${pp.doneSubs}/${pp.totalSubs} subtopics`} />
        <Stat icon={<BookOpen size={15} />} label="Remaining topics" value={String(pp.remainingTopics)} sub={`${pp.inProgressTopics} in progress`} />
        <Stat icon={<Flame size={15} />} label="Learning streak" value={`${streakDays(data)} day${streakDays(data) === 1 ? "" : "s"}`} sub="Based on your recorded activity" />
        <Stat icon={<Timer size={15} />} label="Study time today" value={`${todayMin} min`} sub={`Daily goal: ${data.goals.dailyMinutes} min`} />
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="glass p-6 flex items-center gap-6">
          <Ring pct={r.total} label="readiness" />
          <div>
            <h2 className="font-extrabold">Career readiness</h2>
            <p className="text-sm text-[#D1D5DB] mt-1">Evidence of preparation across curriculum, assessments, projects, consistency and interview prep — not a job guarantee.</p>
            <button className="btn btn-ghost btn-sm mt-3" onClick={() => go("analytics")}>View breakdown</button>
          </div>
        </div>
        <div className="glass p-6 lg:col-span-2">
          <h2 className="font-extrabold">Weekly learning activity</h2>
          {week.every((w) => w.minutes === 0)
            ? <p className="text-sm text-[#D1D5DB] mt-3">No study time logged yet. Open a topic in the tracker and log your first session — this chart is built only from your real activity.</p>
            : (
              <div className="flex items-end gap-3 h-36 mt-4" role="img" aria-label="Bar chart of study minutes for the last seven days">
                {week.map((w) => (
                  <div key={w.date} className="flex-1 text-center">
                    <div className="text-xs text-[#D1D5DB]">{w.minutes}m</div>
                    <div className="mx-auto mt-1 rounded-t-lg" style={{ height: `${Math.max(4, (w.minutes / maxMin) * 90)}px`, width: "70%", background: "#14A3B0" }} />
                    <div className="text-xs text-[#9CA3AF] mt-1">{w.label}</div>
                  </div>
                ))}
              </div>
            )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="glass p-6">
          <h2 className="font-extrabold">Upcoming tasks</h2>
          {plannedToday.length || next ? (
            <ul className="mt-3 space-y-2 text-sm text-[#E5E7EB]">
              {plannedToday.map((t) => <li key={t.id}>📌 {t.name} <span className="text-[#9CA3AF]">({t.moduleTitle})</span></li>)}
              {next && !plannedToday.some((t) => t.id === next.id) && <li>▶ Next up: {next.name}</li>}
            </ul>
          ) : <p className="text-sm text-[#D1D5DB] mt-3">Nothing planned. Add topics in the study planner.</p>}
          <button className="btn btn-ghost btn-sm mt-4" onClick={() => go("planner")}>Open planner</button>
        </div>
        <div className="glass p-6">
          <h2 className="font-extrabold">Skills in progress</h2>
          {inProgress.length
            ? <ul className="mt-3 space-y-2 text-sm text-[#E5E7EB]">{inProgress.map((t) => <li key={t.id}>{t.name} — {topicProgress(t, data.progress).pct}%</li>)}</ul>
            : <p className="text-sm text-[#D1D5DB] mt-3">Start a subtopic in the tracker and it will appear here.</p>}
          <h2 className="font-extrabold mt-5">Recently mastered</h2>
          {mastered.length
            ? <ul className="mt-2 space-y-1 text-sm text-[#E5E7EB]">{mastered.map((t) => <li key={t.id}>✓ {t.name}</li>)}</ul>
            : <p className="text-sm text-[#D1D5DB] mt-2">Complete every subtopic of a topic to master it.</p>}
        </div>
        <div className="glass p-6">
          <h2 className="font-extrabold flex items-center gap-2"><Trophy size={18} className="text-[#14A3B0]" /> Achievements</h2>
          {achievements.length
            ? <ul className="mt-3 space-y-2 text-sm text-[#E5E7EB]">{achievements.map((a) => <li key={a}>🏆 {a}</li>)}</ul>
            : <p className="text-sm text-[#D1D5DB] mt-3">Complete a topic, take an assessment or add a project to earn your first achievement.</p>}
          <button className="btn btn-ghost btn-sm mt-4" onClick={() => go("mentor")}><Bot size={16} /> Ask Nexus Mentor for today’s plan</button>
        </div>
      </div>
    </section>
  );
}

type UpdateData = (fn: (d: UserData) => UserData) => void;
type Touch = (d: UserData, type: string) => UserData;

function Learn({ data, path, updateData, touch, flash, go }: {
  data: UserData; path: ReturnType<typeof getPath>; updateData: UpdateData; touch: Touch;
  flash: (m: string) => void; go: (v: View) => void;
}) {
  const topics = useMemo(() => allTopics(path), [path]);
  const [filter, setFilter] = useState<"all" | Status | "bookmarked" | "difficult">("all");
  const [query, setQuery] = useState("");
  const [openModules, setOpenModules] = useState<Record<string, boolean>>({ [path.modules[0]?.id ?? ""]: true });
  const [selectedId, setSelectedId] = useState<string>(data.lastTopicId && topics.some((t) => t.id === data.lastTopicId) ? data.lastTopicId : topics[0]?.id ?? "");
  const selected = topics.find((t) => t.id === selectedId) ?? topics[0];
  const [minutes, setMinutes] = useState(30);
  const pp = pathProgress(path, data.progress);
  const resume = nextTopic(path, data.progress);

  const matches = (t: Topic) => {
    const st = topicProgress(t, data.progress).status;
    if (filter === "bookmarked" && !data.bookmarks.includes(t.id)) return false;
    if (filter === "difficult" && !data.difficult.includes(t.id)) return false;
    if (["not-started", "in-progress", "completed"].includes(filter) && st !== filter) return false;
    if (query && !`${t.name} ${t.moduleTitle} ${t.subtopics.map((s) => s.name).join(" ")}`.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  };

  const setSubStatus = (subId: string, status: Status) => {
    updateData((d) => touch({
      ...d,
      progress: { ...d.progress, [subId]: status },
      lastTopicId: selected?.id,
    }, "progress"));
  };
  const toggleList = (key: "bookmarks" | "difficult", topicId: string) => {
    updateData((d) => ({ ...d, [key]: d[key].includes(topicId) ? d[key].filter((x) => x !== topicId) : [...d[key], topicId] }));
  };

  if (!selected) return <p>No topics found.</p>;
  const selProg = topicProgress(selected, data.progress);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">{path.name} learning tracker</h1>
          <p className="text-[#D1D5DB] mt-1">{pp.pct}% complete · {pp.completedTopics}/{pp.totalTopics} topics · progress is derived from subtopics.</p>
          <div className="mt-3 max-w-md"><Bar pct={pp.pct} /></div>
        </div>
        <div className="flex gap-2 flex-wrap">
          {resume && <button className="btn btn-primary btn-sm" onClick={() => setSelectedId(resume.id)}><PlayCircle size={16} /> Resume: {resume.name}</button>}
          <button className="btn btn-danger btn-sm" onClick={() => {
            if (window.confirm("Reset all progress, notes, attempts, projects and chat for this local account?")) {
              updateData(() => emptyUserData()); flash("Progress reset.");
            }
          }}><RotateCcw size={16} /> Reset progress</button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-56">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]" aria-hidden />
          <input className="input pl-9" placeholder="Search topics and subtopics…" value={query}
            onChange={(e) => setQuery(e.target.value)} aria-label="Search topics" />
        </div>
        {(["all", "not-started", "in-progress", "completed", "bookmarked", "difficult"] as const).map((f) => (
          <button key={f} className={`btn btn-sm ${filter === f ? "btn-primary" : "btn-ghost"}`} onClick={() => setFilter(f)} aria-pressed={filter === f}>
            {f.replace("-", " ")}
          </button>
        ))}
      </div>

      <div className="grid xl:grid-cols-[1fr_420px] gap-6 items-start">
        <div className="space-y-4">
          {path.modules.map((m) => {
            const visible = m.topics.filter(matches);
            if (!visible.length) return null;
            const open = openModules[m.id] ?? Boolean(query || filter !== "all");
            return (
              <div key={m.id} className="glass p-5">
                <button className="w-full flex items-center justify-between gap-3 text-left"
                  onClick={() => setOpenModules((o) => ({ ...o, [m.id]: !open }))} aria-expanded={open}>
                  <span>
                    <span className="chip mr-2">{m.level}</span>
                    <strong>{m.title}</strong>
                    <span className="text-[#9CA3AF] text-sm"> · {moduleProgress(m.topics, data.progress)}%</span>
                  </span>
                  {open ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                </button>
                <div className="mt-3"><Bar pct={moduleProgress(m.topics, data.progress)} /></div>
                {open && (
                  <ul className="mt-4 space-y-2">
                    {visible.map((t) => {
                      const tp = topicProgress(t, data.progress);
                      return (
                        <li key={t.id}>
                          <button onClick={() => { setSelectedId(t.id); updateData((d) => ({ ...d, lastTopicId: t.id })); }}
                            className="w-full text-left rounded-xl px-4 py-3 border transition"
                            style={{
                              borderColor: selected.id === t.id ? "rgba(20,163,176,.8)" : "rgba(249,250,251,.08)",
                              background: selected.id === t.id ? "rgba(20,163,176,.10)" : "rgba(249,250,251,.03)",
                            }}
                            aria-current={selected.id === t.id ? "true" : undefined}>
                            <span className="flex flex-wrap items-center gap-2">
                              <strong className="text-sm">{t.name}</strong>
                              <span className="chip">{tp.status.replace("-", " ")}</span>
                              {data.bookmarks.includes(t.id) && <Bookmark size={14} className="text-[#14A3B0]" aria-label="Bookmarked" />}
                              {data.difficult.includes(t.id) && <AlertTriangle size={14} className="text-[#14A3B0]" aria-label="Marked difficult" />}
                              <span className="ml-auto text-xs text-[#9CA3AF]">{tp.done}/{tp.total} subtopics · {tp.pct}%</span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
          {topics.filter(matches).length === 0 && (
            <div className="glass p-8 text-center text-[#D1D5DB]">No topics match this filter. Try clearing search or choosing “all”.</div>
          )}
        </div>

        <article className="glass p-6 xl:sticky xl:top-6" aria-label={`Topic detail: ${selected.name}`}>
          <span className="chip">{selected.level}</span> <span className="chip">{selected.moduleTitle}</span>
          <h2 className="text-2xl font-extrabold mt-3">{selected.name}</h2>
          <p className="text-sm text-[#E5E7EB] mt-2">{selected.summary}</p>
          <p className="text-xs text-[#9CA3AF] mt-3">
            ~{selected.estimatedMinutes} min · {selected.difficulty} · Prerequisite: {selected.prerequisites.join(", ")}
          </p>
          <div className="mt-3"><Bar pct={selProg.pct} /></div>
          <p className="text-xs text-[#9CA3AF] mt-1">{selProg.done}/{selProg.total} subtopics completed</p>

          <h3 className="font-bold mt-5">Learning objectives</h3>
          <ul className="list-disc pl-5 text-sm text-[#E5E7EB] mt-1 space-y-1">
            {selected.objectives.map((o) => <li key={o}>{o}</li>)}
          </ul>

          <h3 className="font-bold mt-5">Subtopics</h3>
          <ul className="space-y-2 mt-2">
            {selected.subtopics.map((s) => {
              const st = data.progress[s.id] ?? "not-started";
              return (
                <li key={s.id} className="rounded-xl border border-[#F9FAFB]/15 p-3">
                  <p className="text-sm font-semibold">{s.name}</p>
                  <div className="flex gap-2 mt-2 flex-wrap" role="group" aria-label={`Status for ${s.name}`}>
                    {(["not-started", "in-progress", "completed"] as Status[]).map((status) => (
                      <button key={status} onClick={() => setSubStatus(s.id, status)} aria-pressed={st === status}
                        className={`btn btn-sm ${st === status ? "btn-primary" : "btn-ghost"}`}>
                        {status.replace("-", " ")}
                      </button>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>

          <h3 className="font-bold mt-5">Practical exercise</h3>
          <p className="text-sm text-[#E5E7EB] mt-1">{selected.exercise}</p>
          {selected.miniProject && <><h3 className="font-bold mt-4">Mini-project</h3><p className="text-sm text-[#E5E7EB] mt-1">{selected.miniProject}</p></>}
          <h3 className="font-bold mt-4">Assessment</h3>
          <p className="text-sm text-[#E5E7EB] mt-1">{selected.assessment}</p>
          <button className="btn btn-ghost btn-sm mt-2" onClick={() => go("assessments")}><Target size={15} /> Go to assessments</button>

          <h3 className="font-bold mt-5">Recommended resources</h3>
          <ul className="text-sm mt-1 space-y-1">
            {selected.resources.map((r) => (
              <li key={r.url}><a className="text-[#14A3B0] underline" href={r.url} target="_blank" rel="noreferrer">{r.label}</a></li>
            ))}
          </ul>

          <div className="grid grid-cols-2 gap-3 mt-5">
            <button className="btn btn-ghost btn-sm" onClick={() => toggleList("bookmarks", selected.id)} aria-pressed={data.bookmarks.includes(selected.id)}>
              <Bookmark size={15} /> {data.bookmarks.includes(selected.id) ? "Bookmarked" : "Bookmark"}
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => toggleList("difficult", selected.id)} aria-pressed={data.difficult.includes(selected.id)}>
              <AlertTriangle size={15} /> {data.difficult.includes(selected.id) ? "Difficult ✓" : "Mark difficult"}
            </button>
          </div>

          <div className="mt-5">
            <label className="lbl" htmlFor="target-date">Target completion date</label>
            <input id="target-date" type="date" className="input" value={data.targets[selected.id] ?? ""}
              onChange={(e) => updateData((d) => ({ ...d, targets: { ...d.targets, [selected.id]: e.target.value } }))} />
          </div>
          <div className="mt-4">
            <label className="lbl" htmlFor="notes">Personal notes</label>
            <textarea id="notes" className="input" rows={4} placeholder="Key ideas, mistakes, links, questions for Nexus Mentor…"
              value={data.notes[selected.id] ?? ""}
              onChange={(e) => updateData((d) => ({ ...d, notes: { ...d.notes, [selected.id]: e.target.value } }))} />
          </div>
          <div className="flex gap-2 mt-4 items-end">
            <div className="flex-1">
              <label className="lbl" htmlFor="minutes">Log study time (minutes)</label>
              <input id="minutes" type="number" min={1} max={600} className="input" value={minutes}
                onChange={(e) => setMinutes(Number(e.target.value))} />
            </div>
            <button className="btn btn-primary" onClick={() => {
              if (!minutes || minutes < 1) return flash("Enter at least 1 minute.");
              updateData((d) => touch({ ...d, timeLog: [...d.timeLog, { date: todayKey(), minutes, topicId: selected.id }] }, "study"));
              flash(`Logged ${minutes} minutes on ${selected.name}.`);
            }}><Timer size={16} /> Log time</button>
          </div>
          <p className="text-xs text-[#9CA3AF] mt-3">
            Time on this topic: {data.timeLog.filter((x) => x.topicId === selected.id).reduce((n, x) => n + x.minutes, 0)} min
          </p>
        </article>
      </div>
    </section>
  );
}

function Planner({ data, path, updateData, flash }: {
  data: UserData; path: ReturnType<typeof getPath>; updateData: UpdateData; flash: (m: string) => void;
}) {
  const topics = allTopics(path);
  const [date, setDate] = useState(todayKey());
  const [topicId, setTopicId] = useState(topics[0]?.id ?? "");
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() + i);
    return { key: todayKey(d), label: d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) };
  });
  const thisWeekPlanned = days.reduce((n, d) => n + (data.plan[d.key]?.length ?? 0), 0);
  const todayMin = data.timeLog.filter((x) => x.date === todayKey()).reduce((n, x) => n + x.minutes, 0);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">Study planner</h1>
        <p className="text-[#D1D5DB] mt-1">Set goals and plan topics for the week ahead.</p>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        <div className="glass p-5">
          <label className="lbl" htmlFor="daily-goal">Daily study goal (minutes)</label>
          <input id="daily-goal" type="number" min={5} max={600} className="input" value={data.goals.dailyMinutes}
            onChange={(e) => updateData((d) => ({ ...d, goals: { ...d.goals, dailyMinutes: Number(e.target.value) || 0 } }))} />
          <p className="text-sm text-[#D1D5DB] mt-2">Today: {todayMin}/{data.goals.dailyMinutes} min</p>
          <div className="mt-2"><Bar pct={data.goals.dailyMinutes ? Math.min(100, Math.round((todayMin / data.goals.dailyMinutes) * 100)) : 0} /></div>
        </div>
        <div className="glass p-5">
          <label className="lbl" htmlFor="weekly-goal">Weekly topic goal</label>
          <input id="weekly-goal" type="number" min={1} max={50} className="input" value={data.goals.weeklyTopics}
            onChange={(e) => updateData((d) => ({ ...d, goals: { ...d.goals, weeklyTopics: Number(e.target.value) || 0 } }))} />
          <p className="text-sm text-[#D1D5DB] mt-2">Planned this week: {thisWeekPlanned} topics</p>
        </div>
        <div className="glass p-5">
          <h2 className="font-extrabold">Add to plan</h2>
          <label className="lbl mt-3" htmlFor="plan-date">Date</label>
          <input id="plan-date" type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
          <label className="lbl mt-3" htmlFor="plan-topic">Topic</label>
          <select id="plan-topic" className="input" value={topicId} onChange={(e) => setTopicId(e.target.value)}>
            {topics.map((t) => <option key={t.id} value={t.id}>{t.moduleTitle} — {t.name}</option>)}
          </select>
          <button className="btn btn-primary btn-sm mt-3" onClick={() => {
            if (!date || !topicId) return flash("Choose a date and topic.");
            updateData((d) => ({ ...d, plan: { ...d.plan, [date]: [...new Set([...(d.plan[date] ?? []), topicId])] } }));
            flash("Added to your study plan.");
          }}><Plus size={15} /> Add topic</button>
        </div>
      </div>
      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
        {days.map((day) => (
          <div key={day.key} className="glass p-5">
            <h2 className="font-bold">{day.label}{day.key === todayKey() ? " · Today" : ""}</h2>
            {(data.plan[day.key] ?? []).length ? (
              <ul className="mt-3 space-y-2 text-sm">
                {(data.plan[day.key] ?? []).map((id) => {
                  const t = findTopic(id)?.topic;
                  if (!t) return null;
                  return (
                    <li key={id} className="flex items-start justify-between gap-2 rounded-lg border border-[#F9FAFB]/15 px-3 py-2">
                      <span>{t.name}<span className="block text-xs text-[#9CA3AF]">{t.moduleTitle}</span></span>
                      <button aria-label={`Remove ${t.name} from ${day.label}`} className="text-[#F9FAFB]"
                        onClick={() => updateData((d) => ({ ...d, plan: { ...d.plan, [day.key]: (d.plan[day.key] ?? []).filter((x) => x !== id) } }))}>
                        <Trash2 size={15} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : <p className="text-sm text-[#9CA3AF] mt-3">No topics planned.</p>}
          </div>
        ))}
      </div>
    </section>
  );
}

function Mentor({ data, path, updateData }: { data: UserData; path: ReturnType<typeof getPath>; updateData: UpdateData }) {
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [mode, setMode] = useState<string>("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const pp = pathProgress(path, data.progress);
  const current = data.lastTopicId ? findTopic(data.lastTopicId)?.topic : undefined;
  const next = nextTopic(path, data.progress);
  const r = readiness(path, data);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [data.chat.length, typing]);

  const send = async (text: string) => {
    const message = text.trim();
    if (!message || typing) return;
    setInput("");
    const history = data.chat.slice(-10).map((c) => ({ role: c.role, text: c.text }));
    updateData((d) => ({ ...d, chat: [...d.chat, { role: "user", text: message, ts: Date.now() }] }));
    setTyping(true);
    try {
      const res = await fetch("/api/mentor", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message, history,
          context: {
            pathName: path.name, progressPct: pp.pct, currentTopic: current?.name,
            nextTopic: next?.name, weakAreas: r.weakAreas, completedTopics: pp.completedTopics,
          },
        }),
      });
      const json = await res.json();
      setMode(json.mode ?? "");
      updateData((d) => ({ ...d, chat: [...d.chat, { role: "mentor", text: json.reply ?? "I could not generate a reply.", ts: Date.now(), mode: json.mode }] }));
    } catch {
      updateData((d) => ({ ...d, chat: [...d.chat, { role: "mentor", text: "The mentor service is unreachable right now. Your chat history is saved locally — try again in a moment.", ts: Date.now() }] }));
    } finally { setTyping(false); }
  };

  const renderText = (text: string) => {
    const parts = text.split(/```(?:\w+)?\n?([\s\S]*?)```/g);
    return parts.map((part, i) => i % 2 === 1
      ? <pre key={i} className="codeblock my-2">{part.trim()}</pre>
      : <span key={i} className="whitespace-pre-wrap">{part}</span>);
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold flex items-center gap-2"><Bot className="text-[#14A3B0]" /> Nexus Mentor</h1>
          <p className="text-[#D1D5DB] mt-1">
            Context: {path.name} · {pp.pct}% complete{current ? ` · current topic: ${current.name}` : ""}
            {mode === "llm" ? " · Live LLM connected" : mode === "local-guidance" ? " · Local study-guidance mode (no LLM key configured)" : ""}
          </p>
        </div>
        {data.chat.length > 0 && (
          <button className="btn btn-ghost btn-sm" onClick={() => updateData((d) => ({ ...d, chat: [] }))}>
            <Trash2 size={15} /> Clear history
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {["Give me a daily plan", "What should I study next?", "Give me a practice question", "Suggest a portfolio project", "Help me prepare for interviews"].map((q) => (
          <button key={q} className="btn btn-ghost btn-sm" onClick={() => send(q)} disabled={typing}>{q}</button>
        ))}
      </div>

      <div className="glass p-5 min-h-[420px] max-h-[62vh] overflow-y-auto space-y-4" aria-live="polite" aria-label="Mentor conversation">
        {data.chat.length === 0 && (
          <div className="text-[#D1D5DB] text-sm space-y-2">
            <p><strong className="text-[#FFFFFF]">Ask me anything about your learning.</strong></p>
            <p>Try: “Explain Python decorators with an example”, “Quiz me on SQL joins”, or “I am stuck on recursion — give me a hint, not the answer.”</p>
          </div>
        )}
        {data.chat.map((c, i) => (
          <div key={i} className={`flex ${c.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className="max-w-[85%] rounded-2xl px-4 py-3 text-sm"
              style={c.role === "user"
                ? { background: "#14A3B0", color: "#111827" }
                : { background: "rgba(249,250,251,.06)", border: "1px solid rgba(249,250,251,.1)" }}>
              <div className="text-[11px] font-bold uppercase tracking-wide opacity-70 mb-1">
                {c.role === "user" ? "You" : "Nexus Mentor"}{c.mode === "local-guidance" ? " · local guidance" : c.mode === "llm" ? " · live AI" : ""}
              </div>
              {renderText(c.text)}
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex justify-start" aria-label="Mentor is typing">
            <div className="rounded-2xl px-4 py-3 border border-[#F9FAFB]/15 bg-[#F9FAFB]/5 flex gap-1.5">
              <span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <label className="sr-only" htmlFor="mentor-input">Message Nexus Mentor</label>
        <input id="mentor-input" className="input flex-1" value={input} onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Nexus Mentor… (explain, quiz, hint, plan, debug)" disabled={typing} />
        <button className="btn btn-primary" type="submit" disabled={typing || !input.trim()}><Send size={17} /> Send</button>
      </form>
      <p className="text-xs text-[#9CA3AF]">
        Live AI is bring-your-own-key: set LLM_API_KEY in .env.local (server-side only). Without it, the mentor uses clearly labelled local study guidance from your curriculum and progress.
      </p>
    </section>
  );
}

function Assessments({ data, path, updateData, touch, flash }: {
  data: UserData; path: ReturnType<typeof getPath>; updateData: UpdateData; touch: Touch; flash: (m: string) => void;
}) {
  const topics = allTopics(path);
  const categories = [...new Set(QUESTION_BANK.map((q) => q.tag))];
  const [source, setSource] = useState<string>("topic:" + (topics[0]?.id ?? ""));
  const [quiz, setQuiz] = useState<{ label: string; topicId?: string; questions: Question[] } | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const start = () => {
    let label = ""; let questions: Question[] = []; let topicId: string | undefined;
    if (source.startsWith("topic:")) {
      const t = topics.find((x) => x.id === source.slice(6));
      if (!t) return;
      label = `${t.name} topic check`; topicId = t.id; questions = topicQuestions(t);
    } else if (source.startsWith("module:")) {
      const m = path.modules.find((x) => x.id === source.slice(7));
      if (!m) return;
      label = `${m.title} module test`;
      questions = m.topics.flatMap((t) => topicQuestions(t).slice(0, 2)).slice(0, 8);
    } else {
      const cat = source.slice(4);
      label = `${cat} core quiz`;
      questions = QUESTION_BANK.filter((q) => q.tag === cat);
    }
    // Deterministic shuffle by label length so options are not always in the same place.
    const shuffled = questions.map((q, qi) => {
      const order = q.options.map((o, i) => ({ o, i })).sort((a, b) => ((a.i * 7 + qi * 3 + label.length) % 5) - ((b.i * 7 + qi * 3 + label.length) % 5));
      return { ...q, options: order.map((x) => x.o), answer: order.findIndex((x) => x.i === q.answer) };
    });
    setQuiz({ label, topicId, questions: shuffled }); setAnswers({}); setSubmitted(false);
  };

  const score = quiz ? quiz.questions.filter((q, i) => answers[i] === q.answer).length : 0;

  const submit = () => {
    if (!quiz) return;
    if (Object.keys(answers).length < quiz.questions.length) return flash("Answer every question before submitting.");
    const weakTags = [...new Set(quiz.questions.filter((q, i) => answers[i] !== q.answer).map((q) => q.tag))];
    updateData((d) => touch({
      ...d,
      attempts: [{ id: uid(), date: todayKey(), label: quiz.label, topicId: quiz.topicId, score, total: quiz.questions.length, weakTags }, ...d.attempts],
    }, "assessment"));
    setSubmitted(true);
    flash(`Scored ${score}/${quiz.questions.length} on ${quiz.label}.`);
  };

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">Assessments</h1>
        <p className="text-[#D1D5DB] mt-1">Topic checks, module tests and curated core quizzes. Scores feed your readiness analytics and mentor context.</p>
      </div>
      <div className="glass p-5 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-64">
          <label className="lbl" htmlFor="quiz-source">Choose assessment</label>
          <select id="quiz-source" className="input" value={source} onChange={(e) => setSource(e.target.value)}>
            <optgroup label="Topic checks">
              {topics.map((t) => <option key={t.id} value={`topic:${t.id}`}>{t.moduleTitle} — {t.name}</option>)}
            </optgroup>
            <optgroup label="Module tests">
              {path.modules.map((m) => <option key={m.id} value={`module:${m.id}`}>{m.title} module test</option>)}
            </optgroup>
            <optgroup label="Curated core quizzes">
              {categories.map((c) => <option key={c} value={`cat:${c}`}>{c} core quiz</option>)}
            </optgroup>
          </select>
        </div>
        <button className="btn btn-primary" onClick={start}><PlayCircle size={17} /> Start assessment</button>
      </div>

      {quiz && (
        <div className="glass p-6 space-y-6">
          <h2 className="text-xl font-extrabold">{quiz.label}</h2>
          {quiz.questions.map((q, qi) => (
            <fieldset key={qi} className="border border-[#F9FAFB]/15 rounded-2xl p-4">
              <legend className="font-semibold px-1">{qi + 1}. {q.q}</legend>
              <div className="space-y-2 mt-2">
                {q.options.map((opt, oi) => {
                  const chosen = answers[qi] === oi;
                  const correct = submitted && oi === q.answer;
                  const wrong = submitted && chosen && oi !== q.answer;
                  return (
                    <label key={oi} className="flex items-center gap-3 rounded-xl px-3 py-2 cursor-pointer border"
                      style={{
                        borderColor: correct ? "rgba(20,163,176,.85)" : wrong ? "rgba(249,250,251,.4)" : "rgba(249,250,251,.1)",
                        background: correct ? "rgba(20,163,176,.12)" : wrong ? "rgba(249,250,251,.06)" : chosen ? "rgba(20,163,176,.14)" : "transparent",
                      }}>
                      <input type="radio" name={`q-${qi}`} checked={chosen} disabled={submitted}
                        onChange={() => setAnswers((a) => ({ ...a, [qi]: oi }))} />
                      <span className="text-sm">{opt}</span>
                    </label>
                  );
                })}
              </div>
              {submitted && <p className="text-sm text-[#E5E7EB] mt-3"><strong>{answers[qi] === q.answer ? "✓ Correct." : "✗ Not quite."}</strong> {q.explanation}</p>}
            </fieldset>
          ))}
          {!submitted
            ? <button className="btn btn-primary" onClick={submit}>Submit answers</button>
            : (
              <div className="space-y-2">
                <p className="text-lg font-extrabold">Score: {score}/{quiz.questions.length} ({Math.round((score / quiz.questions.length) * 100)}%)</p>
                <p className="text-sm text-[#D1D5DB]">
                  {score / quiz.questions.length >= 0.8 ? "Strong work — move to the practical exercise or next topic."
                    : score / quiz.questions.length >= 0.5 ? "Good base. Revisit the explanations above, mark weak topics difficult, then retry."
                    : "This exposed useful gaps. Re-study the topic subtopics, ask Nexus Mentor for hints, then retake."}
                </p>
                <button className="btn btn-ghost btn-sm" onClick={start}>Retake</button>
              </div>
            )}
        </div>
      )}

      <div className="glass p-6">
        <h2 className="font-extrabold">Attempt history</h2>
        {data.attempts.length ? (
          <ul className="mt-3 space-y-2 text-sm">
            {data.attempts.slice(0, 12).map((a) => (
              <li key={a.id} className="flex flex-wrap justify-between gap-2 border border-[#F9FAFB]/15 rounded-xl px-4 py-3">
                <span>{a.label} <span className="text-[#9CA3AF]">· {a.date}</span>
                  {a.weakTags.length > 0 && <span className="block text-xs text-[#14A3B0]">Weak: {a.weakTags.join(", ")}</span>}
                </span>
                <strong>{a.score}/{a.total} ({Math.round((a.score / Math.max(1, a.total)) * 100)}%)</strong>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-[#D1D5DB] mt-2">No attempts yet. Your first score establishes the assessment component of readiness.</p>}
      </div>
    </section>
  );
}

function Projects({ data, updateData, touch, flash }: {
  data: UserData; updateData: UpdateData; touch: Touch; flash: (m: string) => void;
}) {
  const blank: Project = { id: "", name: "", description: "", technologies: "", githubUrl: "", liveUrl: "", skills: "", completionDate: "" };
  const [form, setForm] = useState<Project>(blank);
  const [error, setError] = useState("");
  const validUrl = (u: string) => !u || /^https?:\/\/[^\s]+\.[^\s]+$/.test(u);

  const save = (e: React.FormEvent) => {
    e.preventDefault(); setError("");
    if (form.name.trim().length < 3) return setError("Project name must be at least 3 characters.");
    if (form.description.trim().length < 10) return setError("Add a description of at least 10 characters.");
    if (!form.technologies.trim()) return setError("List the technologies used.");
    if (!validUrl(form.githubUrl) || !validUrl(form.liveUrl)) return setError("GitHub/live URLs must be valid http(s) links, or left empty.");
    const project = { ...form, id: form.id || uid() };
    updateData((d) => touch({
      ...d,
      projects: form.id ? d.projects.map((p) => p.id === form.id ? project : p) : [project, ...d.projects],
    }, "project"));
    setForm(blank); flash(form.id ? "Project updated." : "Project added to your portfolio.");
  };

  const field = (label: string, key: keyof Project, placeholder: string, type = "text") => (
    <div>
      <label className="lbl" htmlFor={`proj-${key}`}>{label}</label>
      <input id={`proj-${key}`} type={type} className="input" placeholder={placeholder}
        value={form[key]} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} />
    </div>
  );

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">Project portfolio</h1>
        <p className="text-[#D1D5DB] mt-1">Evidence beats checklists. Four solid projects max out the project component of readiness.</p>
      </div>
      <form onSubmit={save} className="glass p-6 grid md:grid-cols-2 gap-4">
        <h2 className="font-extrabold md:col-span-2">{form.id ? "Edit project" : "Add a project"}</h2>
        {field("Project name *", "name", "e.g. Document Q&A with RAG")}
        {field("Technologies *", "technologies", "Python, FastAPI, FAISS, React")}
        <div className="md:col-span-2">
          <label className="lbl" htmlFor="proj-desc">Description *</label>
          <textarea id="proj-desc" className="input" rows={3} placeholder="Problem, approach, result, what you learned…"
            value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
        </div>
        {field("GitHub URL", "githubUrl", "https://github.com/you/project", "url")}
        {field("Live deployment URL", "liveUrl", "https://your-app.vercel.app", "url")}
        {field("Skills demonstrated", "skills", "RAG, embeddings, API design")}
        {field("Completion date", "completionDate", "", "date")}
        {error && <p role="alert" className="text-sm text-[#F9FAFB] md:col-span-2">{error}</p>}
        <div className="md:col-span-2 flex gap-2">
          <button className="btn btn-primary" type="submit"><Plus size={16} /> {form.id ? "Save changes" : "Add project"}</button>
          {form.id && <button type="button" className="btn btn-ghost" onClick={() => setForm(blank)}>Cancel edit</button>}
        </div>
      </form>

      {data.projects.length ? (
        <div className="grid md:grid-cols-2 gap-5">
          {data.projects.map((p) => (
            <article key={p.id} className="glass p-6">
              <h3 className="font-extrabold text-lg">{p.name}</h3>
              <p className="text-sm text-[#E5E7EB] mt-1">{p.description}</p>
              <p className="text-xs text-[#9CA3AF] mt-3">Tech: {p.technologies}{p.skills ? ` · Skills: ${p.skills}` : ""}{p.completionDate ? ` · Completed ${p.completionDate}` : ""}</p>
              <div className="flex flex-wrap gap-2 mt-4">
                {p.githubUrl && <a className="btn btn-ghost btn-sm" href={p.githubUrl} target="_blank" rel="noreferrer">GitHub</a>}
                {p.liveUrl && <a className="btn btn-ghost btn-sm" href={p.liveUrl} target="_blank" rel="noreferrer">Live demo</a>}
                <button className="btn btn-ghost btn-sm" onClick={() => setForm(p)}><Pencil size={14} /> Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => {
                  if (window.confirm(`Delete project “${p.name}”?`)) {
                    updateData((d) => ({ ...d, projects: d.projects.filter((x) => x.id !== p.id) }));
                    flash("Project deleted.");
                  }
                }}><Trash2 size={14} /> Delete</button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="glass p-8 text-center text-[#D1D5DB]">
          No projects yet. Finish a mini-project from your current topic and add it here with links.
        </div>
      )}
    </section>
  );
}

function Analytics({ data, path, go }: { data: UserData; path: ReturnType<typeof getPath>; go: (v: View) => void }) {
  const r = readiness(path, data);
  const pp = pathProgress(path, data.progress);
  const topics = allTopics(path);
  const dsaTopics = topics.filter((t) => /dsa|algorithm|data structures|interview|problem-solving/i.test(t.name));
  const dsaPct = dsaTopics.length ? Math.round(dsaTopics.reduce((n, t) => n + topicProgress(t, data.progress).pct, 0) / dsaTopics.length) : 0;
  const quizAvg = data.attempts.length
    ? Math.round((data.attempts.reduce((n, a) => n + a.score / Math.max(1, a.total), 0) / data.attempts.length) * 100) : 0;

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">Career readiness analytics</h1>
        <p className="text-[#D1D5DB] mt-1 max-w-3xl">
          Transparent scoring from your actual activity. This measures <strong className="text-[#FFFFFF]">evidence of preparation</strong> —
          completing checklists does not by itself make anyone industry-ready or guarantee a job.
        </p>
      </div>
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="glass p-6 flex flex-col items-center gap-4">
          <Ring pct={r.total} label="readiness score" />
          <p className="text-sm text-[#D1D5DB] text-center">{path.name} · {pp.completedTopics}/{pp.totalTopics} topics complete</p>
        </div>
        <div className="glass p-6 lg:col-span-2 space-y-4">
          <h2 className="font-extrabold">Score breakdown</h2>
          {r.components.map((c) => (
            <div key={c.label}>
              <div className="flex justify-between text-sm">
                <span>{c.label} <span className="text-[#9CA3AF]">(weight {c.weight}%)</span></span>
                <span>{c.pct}% → <strong>{c.points}/{c.weight} pts</strong></span>
              </div>
              <div className="mt-1"><Bar pct={c.pct} /></div>
              <p className="text-xs text-[#9CA3AF] mt-1">{c.hint}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Stat icon={<BookOpen size={15} />} label="Curriculum" value={`${pp.pct}%`} sub={`${pp.doneSubs}/${pp.totalSubs} subtopics`} />
        <Stat icon={<Target size={15} />} label="Assessment average" value={data.attempts.length ? `${quizAvg}%` : "—"} sub={`${data.attempts.length} attempt(s)`} />
        <Stat icon={<FolderKanban size={15} />} label="Projects" value={String(data.projects.length)} sub="4 projects = full component" />
        <Stat icon={<Star size={15} />} label="DSA / interview prep" value={`${dsaPct}%`} sub={`${dsaTopics.length} relevant topics in path`} />
      </div>
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="glass p-6">
          <h2 className="font-extrabold flex items-center gap-2"><AlertTriangle size={18} className="text-[#14A3B0]" /> Weak areas</h2>
          {r.weakAreas.length
            ? <ul className="mt-3 space-y-2 text-sm text-[#E5E7EB]">{r.weakAreas.map((w) => <li key={w}>• {w}</li>)}</ul>
            : <p className="text-sm text-[#D1D5DB] mt-3">None detected yet. Low quiz scores and topics you mark difficult will appear here.</p>}
          <button className="btn btn-ghost btn-sm mt-4" onClick={() => go("assessments")}>Take an assessment</button>
        </div>
        <div className="glass p-6">
          <h2 className="font-extrabold">Recommended next steps</h2>
          <ol className="list-decimal pl-5 mt-3 space-y-2 text-sm text-[#E5E7EB]">
            {r.nextSteps.map((s) => <li key={s}>{s}</li>)}
          </ol>
          <div className="flex gap-2 mt-4 flex-wrap">
            <button className="btn btn-primary btn-sm" onClick={() => go("learn")}>Continue learning</button>
            <button className="btn btn-ghost btn-sm" onClick={() => go("mentor")}><Bot size={15} /> Ask Nexus Mentor</button>
          </div>
        </div>
      </div>
    </section>
  );
}

function SettingsView({ account, data, onPath, onName, onReset, flash }: {
  account: Account; data: UserData; onPath: (id: string) => void; onName: (n: string) => void;
  onReset: () => void; flash: (m: string) => void;
}) {
  const [name, setName] = useState(account.name);
  return (
    <section className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-extrabold">Profile & settings</h1>
        <p className="text-[#D1D5DB] mt-1">Local demo account — data is stored only in this browser.</p>
      </div>
      <div className="glass p-6 space-y-4">
        <div>
          <label className="lbl" htmlFor="set-name">Display name</label>
          <div className="flex gap-2">
            <input id="set-name" className="input flex-1" value={name} onChange={(e) => setName(e.target.value)} />
            <button className="btn btn-primary" onClick={() => { if (name.trim().length >= 2) { onName(name.trim()); flash("Name updated."); } }}>Save</button>
          </div>
        </div>
        <p className="text-sm text-[#D1D5DB]">Email: {account.email}</p>
        <div>
          <label className="lbl" htmlFor="set-path">Career path</label>
          <select id="set-path" className="input" value={account.pathId} onChange={(e) => { onPath(e.target.value); flash("Career path changed."); }}>
            {CAREER_PATHS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <p className="text-xs text-[#9CA3AF] mt-1">Progress is stored per subtopic, so switching paths does not delete your work.</p>
        </div>
      </div>
      <div className="glass p-6">
        <h2 className="font-extrabold">Your local data</h2>
        <p className="text-sm text-[#D1D5DB] mt-2">
          {Object.values(data.progress).filter((s) => s === "completed").length} completed subtopics · {data.attempts.length} assessment attempts · {data.projects.length} projects · {data.chat.length} mentor messages.
        </p>
        <button className="btn btn-danger btn-sm mt-4" onClick={() => {
          if (window.confirm("Reset ALL progress and data for this local account? This cannot be undone.")) onReset();
        }}><RotateCcw size={15} /> Reset all my data</button>
      </div>
      <div className="glass p-6 text-sm text-[#D1D5DB] space-y-2">
        <h2 className="font-extrabold text-[#FFFFFF]">Production upgrade path</h2>
        <p>Connect Supabase (free tier) for real authentication, email verification, Google sign-in and per-user database progress, or Amazon Cognito + Amplify if you prefer AWS. Add an LLM API key server-side for live Nexus Mentor answers. See the docs folder in the repository.</p>
      </div>
    </section>
  );
}
