import React, { useState, useEffect } from "react";

// Seed data matching Wellness_App_SOW.docx (v1.2) and Wellness_App_Wireframes.docx
const DEPARTMENTS = [
  "Computer Science",
  "Mechanical Engineering",
  "Business Administration",
  "Psychology",
  "Biotechnology",
];

const CATEGORIES = [
  {
    id: "stress",
    name: "Stress Level",
    description: "How often academic pressure has felt hard to manage.",
    order: 1,
    active: true,
  },
  {
    id: "social",
    name: "Social Interaction",
    description: "How connected and supported you have felt lately.",
    order: 2,
    active: true,
  },
];

const QUESTIONS = [
  {
    id: "q1",
    categoryId: "stress",
    order: 1,
    type: "rating",
    text: "In the past two weeks, how often have you felt overwhelmed by academic work?",
    leftCaption: "Never",
    rightCaption: "Very often",
    higherIsHigherConcern: true,
  },
  {
    id: "q2",
    categoryId: "stress",
    order: 2,
    type: "rating",
    text: "I have been able to sleep enough to feel rested.",
    leftCaption: "Rarely",
    rightCaption: "Almost always",
    higherIsHigherConcern: false,
  },
  {
    id: "q3",
    categoryId: "social",
    order: 1,
    type: "rating",
    text: "How often do you talk with someone you trust?",
    leftCaption: "Never",
    rightCaption: "Very often",
    higherIsHigherConcern: false,
  },
  {
    id: "q4",
    categoryId: "social",
    order: 2,
    type: "mcq",
    text: "Which best describes your time with other students lately?",
    options: [
      { label: "Often", concernPercent: 0 },
      { label: "Sometimes", concernPercent: 25 },
      { label: "Rarely", concernPercent: 75 },
      { label: "I have been keeping to myself", concernPercent: 100 },
    ],
  },
];

const RECOMMENDATIONS = [
  {
    id: "r1",
    categoryId: "stress",
    band: "Moderate Concern",
    title: "Protect one block of sleep",
    body: "Pick a lights-out time for the next three nights and keep homework out of that window.",
  },
  {
    id: "r2",
    categoryId: "stress",
    band: "High Concern",
    title: "Protect one block of sleep",
    body: "Pick a lights-out time for the next three nights and keep homework out of that window.",
  },
  {
    id: "r3",
    categoryId: "stress",
    band: "All",
    title: "Take a ten-minute reset",
    body: "Once a day, step away from the desk for ten minutes. A short walk counts.",
  },
  {
    id: "r4",
    categoryId: "social",
    band: "Moderate Concern",
    title: "Send one short message",
    body: "Send one message this week to someone you trust, even a short one.",
  },
  {
    id: "r5",
    categoryId: "social",
    band: "High Concern",
    title: "Reach out to someone you trust",
    body: "Send one message this week to someone you trust, even a short one.",
  },
  {
    id: "r6",
    categoryId: "social",
    band: "All",
    title: "Share a space with others",
    body: "Sit with other people once this week, such as a meal or a class.",
  },
  {
    id: "r7",
    categoryId: "All",
    band: "High Concern",
    title: "Consider campus support",
    body: "If the strain feels hard to carry alone, contact a campus counselor or call Tele-MANAS on 14416.",
  },
];

const BAND_SUMMARIES = {
  Healthy:
    "Your answers suggest you are coping well at the moment. The notes below are small ways to keep that going. You can take this check again whenever you want a fresh picture.",
  "Moderate Concern":
    "Some answers suggest strain. The notes below are a practical place to start. Taking the check again in two weeks will show whether things have eased.",
  "High Concern":
    "Several answers suggest you are under a lot of strain. Please consider talking with a campus counselor or someone you trust soon. This result is a self-check, not a diagnosis.",
};

const SELF_CHECK_NOTICE =
  "This is a self-check, not a medical diagnosis. If you feel unsafe or in crisis, contact a campus counselor or local emergency services.";

const DEFAULT_ACTIVITY = {
  id: "act1",
  title: "5-Minute Box Breathing",
  summary: "A quick breathing reset between lectures or before sleep.",
  publishedAt: "2026-12-05",
  readTime: "3 min read",
  body: "Inhale slowly for 4 seconds, hold for 4 seconds, exhale slowly for 4 seconds, and hold for 4 seconds. Repeat this cycle four times while relaxing your shoulders away from your ears.",
};

const getBand = (score) => {
  if (score <= 30) return "Healthy";
  if (score <= 60) return "Moderate Concern";
  return "High Concern";
};

const getBandStyle = (band) => {
  if (band === "Healthy")
    return {
      bg: "#dcfce7",
      soft: "#f0fdf4",
      text: "#166534",
      border: "#86efac",
      dot: "#16a34a",
    };
  if (band === "Moderate Concern")
    return {
      bg: "#fef3c7",
      soft: "#fffbeb",
      text: "#92400e",
      border: "#fcd34d",
      dot: "#d97706",
    };
  return {
    bg: "#fee2e2",
    soft: "#fef2f2",
    text: "#991b1b",
    border: "#fca5a5",
    dot: "#dc2626",
  };
};

const getAgeGroup = (dob) => {
  if (!dob) return "19–21";
  const birth = new Date(dob);
  const age = Math.floor(
    (Date.now() - birth.getTime()) / (365.25 * 24 * 3600 * 1000)
  );
  if (age <= 18) return "16–18";
  if (age <= 21) return "19–21";
  if (age <= 25) return "22–25";
  return "26+";
};

const calculateScore = (answers) => {
  const catScores = CATEGORIES.filter((c) => c.active).map((cat) => {
    const qs = QUESTIONS.filter((q) => q.categoryId === cat.id);
    const vals = qs.map((q) => {
      const a = answers[q.id];
      if (q.type === "mcq") {
        const opt = q.options.find((o) => o.label === a);
        return opt ? opt.concernPercent : 0;
      }
      const r = Number(a || 1);
      return q.higherIsHigherConcern
        ? ((r - 1) / 4) * 100
        : ((5 - r) / 4) * 100;
    });
    const avg = Math.round(vals.reduce((s, v) => s + v, 0) / vals.length);
    return { id: cat.id, name: cat.name, score: avg, band: getBand(avg) };
  });

  const overall = Math.round(
    catScores.reduce((s, c) => s + c.score, 0) / catScores.length
  );
  const band = getBand(overall);

  const highestCat = [...catScores].sort((a, b) => b.score - a.score)[0];
  const primaryTips = RECOMMENDATIONS.filter(
    (r) => r.categoryId === highestCat.id && r.band === band
  );
  const bandTips = RECOMMENDATIONS.filter(
    (r) => r.band === band && !primaryTips.includes(r)
  );
  const fallbackTips = RECOMMENDATIONS.filter(
    (r) =>
      r.band === "All" && !primaryTips.includes(r) && !bandTips.includes(r)
  );
  const tips = [...primaryTips, ...bandTips, ...fallbackTips].slice(0, 3);

  return { overall, band, catScores, tips };
};

const STORAGE_KEY = "hapytude_v12_state";

const DEMO_USER = {
  fullName: "Aarav Sharma",
  email: "aarav@college.edu",
  mobile: "9876543210",
  password: "password123",
  dob: "2005-05-12",
  department: "Computer Science",
  studentId: "CS2024018",
  prefs: {
    assessmentReminders: true,
    followUpReminders: true,
    activityAlerts: true,
  },
};

function useIsMobile(breakpoint = 480) {
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth <= breakpoint : false
  );
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= breakpoint);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [breakpoint]);
  return isMobile;
}

const Icon = ({ name, size = 18, color = "currentColor" }) => {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };
  switch (name) {
    case "home":
      return (
        <svg {...props}>
          <path d="M3 10.5 12 3l9 7.5" />
          <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
        </svg>
      );
    case "check":
      return (
        <svg {...props}>
          <rect x="4" y="4" width="16" height="16" rx="4" />
          <path d="m8.5 12 2.5 2.5 4.5-5" />
        </svg>
      );
    case "history":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case "user":
      return (
        <svg {...props}>
          <circle cx="12" cy="8" r="4" />
          <path d="M5 20a7 7 0 0 1 14 0" />
        </svg>
      );
    case "bell":
      return (
        <svg {...props}>
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
      );
    case "back":
      return (
        <svg {...props}>
          <path d="M15 18l-6-6 6-6" />
        </svg>
      );
    case "close":
      return (
        <svg {...props}>
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      );
    case "chevron":
      return (
        <svg {...props}>
          <path d="m9 18 6-6-6-6" />
        </svg>
      );
    case "download":
      return (
        <svg {...props}>
          <path d="M12 3v12m0 0-4-4m4 4 4-4" />
          <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
        </svg>
      );
    case "edit":
      return (
        <svg {...props}>
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
      );
    case "lock":
      return (
        <svg {...props}>
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      );
    case "eye":
      return (
        <svg {...props}>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case "eye-off":
      return (
        <svg {...props}>
          <path d="M17.9 17.9A10.1 10.1 0 0 1 12 19c-6.5 0-10-7-10-7a18.5 18.5 0 0 1 5.1-5.9" />
          <path d="M9.9 5.2A9.1 9.1 0 0 1 12 5c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.2 3.2" />
          <path d="M14.1 14.1a3 3 0 0 1-4.2-4.2" />
          <path d="M2 2l20 20" />
        </svg>
      );
    case "spark":
      return (
        <svg {...props}>
          <path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2Z" />
        </svg>
      );
    case "shield":
      return (
        <svg {...props}>
          <path d="M12 3 5 6v6c0 5 3.5 8.5 7 9 3.5-.5 7-4 7-9V6l-7-3Z" />
        </svg>
      );
    case "book":
      return (
        <svg {...props}>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z" />
          <path d="M8 7h8M8 11h6" />
        </svg>
      );
    default:
      return null;
  }
};

function PasswordInput({ value, onChange, placeholder, required }) {
  const [show, setShow] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <input
        required={required}
        type={show ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={{ ...styles.input, paddingRight: 40 }}
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        aria-label={show ? "Hide password" : "Show password"}
        style={styles.eyeBtn}
      >
        <Icon name={show ? "eye-off" : "eye"} size={17} color="#64748b" />
      </button>
    </div>
  );
}

function ScoreRing({ score, band, size = 136 }) {
  const b = getBandStyle(band);
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(100, Math.max(0, score)) / 100) * c;

  return (
    <div style={{ position: "relative", width: size, height: size, margin: "0 auto" }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={b.dot}
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ fontSize: 34, fontWeight: 800, color: "#0f172a", lineHeight: 1 }}>
          {score}
        </div>
        <div
          style={{
            fontSize: 10,
            fontWeight: 700,
            color: b.text,
            background: b.bg,
            padding: "2px 8px",
            borderRadius: 999,
            marginTop: 6,
          }}
        >
          {band}
        </div>
      </div>
    </div>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <div
      onClick={onChange}
      style={{
        width: 44,
        height: 24,
        borderRadius: 999,
        background: checked
          ? "linear-gradient(135deg, #0284c7, #10b981)"
          : "#cbd5e1",
        padding: 3,
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        justifyContent: checked ? "flex-end" : "flex-start",
        cursor: "pointer",
        transition: "all 0.2s ease",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width: 18,
          height: 18,
          borderRadius: "50%",
          background: "#fff",
          boxShadow: "0 1px 4px rgba(15,23,42,0.25)",
        }}
      />
    </div>
  );
}

export default function App() {
  const isMobile = useIsMobile();
  const [screen, setScreen] = useState("S01");
  const [session, setSession] = useState(null);
  const [history, setHistory] = useState([]);
  const [inProgress, setInProgress] = useState(null);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [activeAttempt, setActiveAttempt] = useState(null);
  const [consentChecked, setConsentChecked] = useState(false);
  const [showLeaveSheet, setShowLeaveSheet] = useState(false);
  const [toast, setToast] = useState("");
  const [notifications, setNotifications] = useState([
    {
      id: "n1",
      type: "reminder",
      title: "Time for a wellness check",
      body: "You have not taken a check in a while.",
      time: "2h ago",
      unread: true,
    },
    {
      id: "n2",
      type: "activity",
      title: DEFAULT_ACTIVITY.title,
      body: DEFAULT_ACTIVITY.summary,
      time: "1d ago",
      unread: true,
    },
  ]);

  // Pre-filled demo credentials (no visible hint line on login screen)
  const [loginId, setLoginId] = useState("aarav@college.edu");
  const [loginPw, setLoginPw] = useState("password123");
  const [loginErr, setLoginErr] = useState("");
  const [failedLogins, setFailedLogins] = useState(0);
  const [otpMode, setOtpMode] = useState("register");
  const [otpInput, setOtpInput] = useState("");
  const [otpErr, setOtpErr] = useState("");
  const [otpAttempts, setOtpAttempts] = useState(0);
  const [regForm, setRegForm] = useState({
    fullName: "",
    email: "",
    mobile: "",
    password: "",
    confirm: "",
    dob: "2006-01-15",
    department: DEPARTMENTS[0],
    studentId: "",
  });
  const [regErr, setRegErr] = useState("");
  const [forgotMobile, setForgotMobile] = useState("");
  const [forgotSent, setForgotSent] = useState(false);
  const [newPw, setNewPw] = useState({ pw: "", confirm: "" });
  const [editProfile, setEditProfile] = useState(null);
  const [changePw, setChangePw] = useState({
    current: "",
    next: "",
    confirm: "",
  });

  // Load cursive font for the hapytude logo
  useEffect(() => {
    const id = "hapytude-cursive-font";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Pacifico&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved) {
        if (saved.session) setSession(saved.session);
        if (saved.history) setHistory(saved.history);
        if (saved.inProgress) setInProgress(saved.inProgress);
      }
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ session, history, inProgress })
    );
  }, [session, history, inProgress]);

  useEffect(() => {
    if (screen === "S01") {
      const t = setTimeout(() => {
        setScreen(session ? "S07" : "S02");
      }, 900);
      return () => clearTimeout(t);
    }
  }, [screen, session]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  };

  const unreadCount = notifications.filter((n) => n.unread).length;
  const latestResult = history[0] || null;

  const handleSignIn = (e) => {
    e.preventDefault();
    if (failedLogins >= 5) return;
    if (
      (loginId === DEMO_USER.email || loginId === DEMO_USER.mobile) &&
      loginPw === DEMO_USER.password
    ) {
      setFailedLogins(0);
      setLoginErr("");
      setSession(DEMO_USER);
      setScreen("S07");
    } else {
      const next = failedLogins + 1;
      setFailedLogins(next);
      setLoginErr(
        next >= 5
          ? "Try again in 15 minutes."
          : "Email, mobile, or password is incorrect."
      );
    }
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    if (regForm.password.length < 8)
      return setRegErr("Password must be at least 8 characters.");
    if (regForm.password !== regForm.confirm)
      return setRegErr("Passwords do not match.");
    const age =
      (Date.now() - new Date(regForm.dob).getTime()) /
      (365.25 * 24 * 3600 * 1000);
    if (age < 16) return setRegErr("You must be 16 or older to register.");
    setRegErr("");
    setOtpMode("register");
    setOtpInput("");
    setOtpErr("");
    setScreen("S04");
  };

  const handleVerifyOtp = () => {
    if (otpAttempts >= 5) return;
    if (otpInput.length === 6) {
      setOtpErr("");
      if (otpMode === "register") {
        setSession({
          fullName: regForm.fullName || "Student",
          email: regForm.email,
          mobile: regForm.mobile,
          password: regForm.password,
          dob: regForm.dob,
          department: regForm.department,
          studentId: regForm.studentId,
          prefs: {
            assessmentReminders: true,
            followUpReminders: true,
            activityAlerts: true,
          },
        });
        setHistory([]);
        setInProgress(null);
        setScreen("S07");
      } else {
        setScreen("S06");
      }
    } else {
      const next = otpAttempts + 1;
      setOtpAttempts(next);
      setOtpErr(
        next >= 5 ? "Locked for 15 minutes." : "Enter any 6 digits (demo OTP)."
      );
    }
  };

  const startOrContinueAssessment = () => {
    if (inProgress) {
      const firstUnanswered = QUESTIONS.findIndex((q) => !inProgress[q.id]);
      setCurrentQIndex(firstUnanswered >= 0 ? firstUnanswered : 0);
      setScreen("S09");
    } else {
      setConsentChecked(false);
      setScreen("S08");
    }
  };

  const handleAnswer = (qId, val) => {
    setInProgress((prev) => ({ ...(prev || {}), [qId]: val }));
  };

  const handleSubmitAssessment = () => {
    const scored = calculateScore(inProgress || {});
    const attempt = {
      id: "att-" + Date.now(),
      date: new Date().toISOString(),
      displayDate: new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      answers: { ...(inProgress || {}) },
      ...scored,
    };
    setHistory((prev) => [attempt, ...prev]);
    setActiveAttempt(attempt);
    setInProgress(null);
    setScreen("S11");
  };

  const handleDownloadPdf = (attempt) => {
    const dateStr = attempt.date.slice(0, 10);
    const content = [
      `HAPYTUDE WELLNESS REPORT (${dateStr})`,
      `Name: ${session?.fullName?.split(" ")[0] || "Student"}`,
      `Department: ${session?.department || "-"}`,
      `Age group: ${getAgeGroup(session?.dob)}`,
      `Concern score: ${attempt.overall} (${attempt.band})`,
      `Summary: ${BAND_SUMMARIES[attempt.band]}`,
      "",
      "Category Scores:",
      ...attempt.catScores.map((c) => `- ${c.name}: ${c.score} (${c.band})`),
      "",
      "Recommendations:",
      ...attempt.tips.map((t) => `- ${t.title}: ${t.body}`),
      "",
      SELF_CHECK_NOTICE,
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Wellness-report-${dateStr}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Report saved");
  };

  const loadDemoData = () => {
    const s1 = calculateScore({ q1: 4, q2: 2, q3: 2, q4: "Rarely" });
    const s2 = calculateScore({ q1: 2, q2: 4, q3: 4, q4: "Sometimes" });
    setSession(DEMO_USER);
    setHistory([
      {
        id: "demo-2",
        date: "2026-12-12T10:00:00Z",
        displayDate: "12 Dec 2026",
        ...s2,
      },
      {
        id: "demo-1",
        date: "2026-11-28T09:30:00Z",
        displayDate: "28 Nov 2026",
        ...s1,
      },
    ]);
    setInProgress(null);
    setScreen("S07");
  };

  const resetEmpty = () => {
    setSession(DEMO_USER);
    setHistory([]);
    setInProgress(null);
    setScreen("S07");
  };

  const currentQ = QUESTIONS[currentQIndex];
  const currentCat = CATEGORIES.find((c) => c.id === currentQ?.categoryId);

  return (
    <div
      style={{
        ...styles.outer,
        padding: isMobile ? 0 : "10px 12px",
        background: isMobile
          ? "#f1f5f9"
          : "linear-gradient(135deg, #e0f2fe 0%, #d1fae5 100%)",
      }}
    >
      {/* Reviewer toolbar */}
      <div
        style={{
          ...styles.toolbar,
          maxWidth: isMobile ? "100%" : 344,
          borderRadius: isMobile ? 0 : 12,
          marginBottom: isMobile ? 0 : 8,
          borderBottom: isMobile ? "1px solid #e2e8f0" : "none",
        }}
      >
        <span style={{ fontWeight: 700, color: "#0f172a" }}>
          hapytude · {screen}
        </span>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button style={styles.tbBtn} onClick={resetEmpty}>
            Empty
          </button>
          <button style={styles.tbBtn} onClick={loadDemoData}>
            Demo Data
          </button>
        </div>
      </div>

      {/* Responsive Frame: 344px on desktop, full-screen on mobile */}
      <div
        style={{
          ...styles.phoneFrame,
          maxWidth: isMobile ? "100%" : 344,
          maxHeight: isMobile ? "none" : 844,
          borderRadius: isMobile ? 0 : 30,
          border: isMobile ? "none" : "6px solid #0f172a",
          boxShadow: isMobile ? "none" : "0 24px 60px rgba(2,132,199,0.22)",
        }}
      >
        {toast && <div style={styles.toast}>{toast}</div>}

        {/* S01 Splash */}
        {screen === "S01" && (
          <div style={styles.splash}>
            <div style={styles.splashHalo} />
            <div style={styles.logoTextSpace}>
              <span style={styles.logoTextGrad}>hapytude</span>
            </div>
            <p
              style={{
                margin: "10px 0 0",
                color: "#0d9488",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              A private self-check for students
            </p>
          </div>
        )}

        {/* S02 Sign in */}
        {screen === "S02" && (
          <div style={styles.authScroll}>
            <div style={styles.authHero}>
              <div style={styles.heroBubble1} />
              <div style={styles.logoSpaceWhite}>
                <span style={styles.logoTextWhite}>hapytude</span>
              </div>
              <h2
                style={{
                  margin: "14px 0 4px",
                  fontSize: 21,
                  fontWeight: 800,
                  color: "#fff",
                }}
              >
                Welcome back
              </h2>
              <p style={{ margin: 0, fontSize: 12, color: "#e0f2fe" }}>
                Sign in to your private wellness space
              </p>
            </div>
            <form onSubmit={handleSignIn} style={{ ...styles.form, padding: 18 }}>
              <label style={{ ...styles.label, marginTop: 4 }}>
                Email or mobile
              </label>
              <input
                required
                style={styles.input}
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="you@college.edu or 10-digit mobile"
              />
              <label style={styles.label}>Password</label>
              <PasswordInput
                required
                value={loginPw}
                onChange={(e) => setLoginPw(e.target.value)}
                placeholder="Enter your password"
              />
              <button
                type="button"
                style={{
                  ...styles.linkBtn,
                  alignSelf: "flex-end",
                  marginBottom: 4,
                  marginTop: 2,
                }}
                onClick={() => {
                  setForgotSent(false);
                  setScreen("S05");
                }}
              >
                Forgot password?
              </button>
              {failedLogins >= 5 ? (
                <div style={styles.errBox}>Try again in 15 minutes.</div>
              ) : (
                <button type="submit" style={styles.primaryBtn}>
                  Sign in
                </button>
              )}
              {loginErr && failedLogins < 5 && (
                <p style={styles.errText}>{loginErr}</p>
              )}
              <div
                style={{
                  textAlign: "center",
                  marginTop: 14,
                  fontSize: 13,
                  color: "#475569",
                }}
              >
                New student?{" "}
                <button
                  type="button"
                  style={styles.linkBtn}
                  onClick={() => setScreen("S03")}
                >
                  Create account
                </button>
              </div>
            </form>
          </div>
        )}

        {/* S03 Create account */}
        {screen === "S03" && (
          <div style={styles.mainLayout}>
            <div style={styles.topBar}>
              <button style={styles.iconBtn} onClick={() => setScreen("S02")}>
                <Icon name="back" size={18} />
              </button>
              <span style={styles.topTitle}>Create account</span>
              <div style={{ width: 32 }} />
            </div>
            <form onSubmit={handleRegisterSubmit} style={styles.scrollBody}>
              <div style={styles.cardStatic}>
                <label style={{ ...styles.label, marginTop: 0 }}>
                  Full name
                </label>
                <input
                  required
                  style={styles.input}
                  placeholder="Enter your full name"
                  value={regForm.fullName}
                  onChange={(e) =>
                    setRegForm({ ...regForm, fullName: e.target.value })
                  }
                />
                <label style={styles.label}>Email</label>
                <input
                  required
                  type="email"
                  style={styles.input}
                  placeholder="you@college.edu"
                  value={regForm.email}
                  onChange={(e) =>
                    setRegForm({ ...regForm, email: e.target.value })
                  }
                />
                <label style={styles.label}>Mobile (10 digits)</label>
                <input
                  required
                  maxLength={10}
                  style={styles.input}
                  placeholder="10-digit mobile number"
                  value={regForm.mobile}
                  onChange={(e) =>
                    setRegForm({ ...regForm, mobile: e.target.value })
                  }
                />
                <label style={styles.label}>Date of birth (16+)</label>
                <input
                  required
                  type="date"
                  style={styles.input}
                  value={regForm.dob}
                  onChange={(e) =>
                    setRegForm({ ...regForm, dob: e.target.value })
                  }
                />
                <label style={styles.label}>Department</label>
                <select
                  style={styles.input}
                  value={regForm.department}
                  onChange={(e) =>
                    setRegForm({ ...regForm, department: e.target.value })
                  }
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
                <label style={styles.label}>Student ID</label>
                <input
                  required
                  style={styles.input}
                  placeholder="Enter your student ID"
                  value={regForm.studentId}
                  onChange={(e) =>
                    setRegForm({ ...regForm, studentId: e.target.value })
                  }
                />
                <label style={styles.label}>Password (min 8 characters)</label>
                <PasswordInput
                  required
                  value={regForm.password}
                  onChange={(e) =>
                    setRegForm({ ...regForm, password: e.target.value })
                  }
                  placeholder="Create a password"
                />
                <label style={styles.label}>Confirm password</label>
                <PasswordInput
                  required
                  value={regForm.confirm}
                  onChange={(e) =>
                    setRegForm({ ...regForm, confirm: e.target.value })
                  }
                  placeholder="Re-enter password"
                />
                {regErr && <p style={styles.errText}>{regErr}</p>}
                <button
                  type="submit"
                  style={{ ...styles.primaryBtn, marginTop: 14 }}
                >
                  Send verification code
                </button>
              </div>
            </form>
          </div>
        )}

        {/* S04 Verify code */}
        {screen === "S04" && (
          <div style={styles.mainLayout}>
            <div style={styles.topBar}>
              <button
                style={styles.iconBtn}
                onClick={() => setScreen(otpMode === "register" ? "S03" : "S05")}
              >
                <Icon name="back" size={18} />
              </button>
              <span style={styles.topTitle}>
                {otpMode === "register" ? "Verify mobile" : "Reset password"}
              </span>
              <div style={{ width: 32 }} />
            </div>
            <div style={styles.scrollBody}>
              <div
                style={{ ...styles.cardStatic, textAlign: "center", padding: 20 }}
              >
                <div
                  style={{
                    ...styles.iconBadge,
                    background: "#e0f2fe",
                    color: "#0284c7",
                    margin: "0 auto 12px",
                    width: 48,
                    height: 48,
                  }}
                >
                  <Icon name="shield" size={22} />
                </div>
                <div style={{ fontWeight: 700, fontSize: 16, color: "#0f172a" }}>
                  Enter 6-digit code
                </div>
                <p style={{ ...styles.sub, marginTop: 4 }}>
                  Sent via SMS to your mobile. (Demo: enter any 6 digits)
                </p>
                <input
                  maxLength={6}
                  style={{
                    ...styles.input,
                    textAlign: "center",
                    letterSpacing: 10,
                    fontSize: 22,
                    fontWeight: 800,
                    margin: "12px 0 16px",
                    background: "#f8fafc",
                  }}
                  value={otpInput}
                  onChange={(e) =>
                    setOtpInput(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="••••••"
                />
                {otpErr && <p style={styles.errText}>{otpErr}</p>}
                <button style={styles.primaryBtn} onClick={handleVerifyOtp}>
                  Verify & continue
                </button>
              </div>
            </div>
          </div>
        )}

        {/* S05 Forgot password */}
        {screen === "S05" && (
          <div style={styles.mainLayout}>
            <div style={styles.topBar}>
              <button style={styles.iconBtn} onClick={() => setScreen("S02")}>
                <Icon name="back" size={18} />
              </button>
              <span style={styles.topTitle}>Forgot password</span>
              <div style={{ width: 32 }} />
            </div>
            <div style={styles.scrollBody}>
              <div style={styles.cardStatic}>
                <p style={styles.sub}>
                  Enter your registered mobile number and we will send a 6-digit
                  reset code.
                </p>
                <label style={styles.label}>Mobile number</label>
                <input
                  style={styles.input}
                  value={forgotMobile}
                  onChange={(e) => setForgotMobile(e.target.value)}
                  placeholder="10-digit mobile"
                />
                {forgotSent && (
                  <div style={styles.infoBox}>
                    If this number is registered, a code is on its way.
                  </div>
                )}
                <button
                  style={{ ...styles.primaryBtn, marginTop: 14 }}
                  onClick={() => {
                    setForgotSent(true);
                    setOtpMode("reset");
                    setOtpInput("");
                    setTimeout(() => setScreen("S04"), 600);
                  }}
                >
                  Send code
                </button>
              </div>
            </div>
          </div>
        )}

        {/* S06 Set new password */}
        {screen === "S06" && (
          <div style={styles.mainLayout}>
            <div style={styles.topBar}>
              <span style={styles.topTitle}>New password</span>
            </div>
            <div style={styles.scrollBody}>
              <div style={styles.cardStatic}>
                <label style={{ ...styles.label, marginTop: 0 }}>
                  New password (min 8 chars)
                </label>
                <PasswordInput
                  value={newPw.pw}
                  onChange={(e) => setNewPw({ ...newPw, pw: e.target.value })}
                  placeholder="Enter new password"
                />
                <label style={styles.label}>Confirm password</label>
                <PasswordInput
                  value={newPw.confirm}
                  onChange={(e) =>
                    setNewPw({ ...newPw, confirm: e.target.value })
                  }
                  placeholder="Re-enter password"
                />
                <button
                  style={{ ...styles.primaryBtn, marginTop: 16 }}
                  onClick={() => {
                    if (newPw.pw.length >= 8 && newPw.pw === newPw.confirm) {
                      showToast("Password updated. Sign in.");
                      setScreen("S02");
                    }
                  }}
                >
                  Save password
                </button>
              </div>
            </div>
          </div>
        )}

        {/* S07 Home */}
        {screen === "S07" && (
          <div style={styles.mainLayout}>
            <div style={styles.homeHeader}>
              <div style={styles.heroBubble1} />
              <div style={{ position: "relative", zIndex: 1 }}>
                <span style={styles.logoTextWhite}>hapytude</span>
              </div>
              <button style={styles.bellBtn} onClick={() => setScreen("S15")}>
                <Icon name="bell" size={18} color="#fff" />
                {unreadCount > 0 && <span style={styles.dot} />}
              </button>
            </div>

            <div style={styles.scrollBody}>
              {/* Shifted down from the header */}
              <div style={{ padding: "2px 2px 0" }}>
                <div
                  style={{
                    fontSize: 12,
                    color: "#0d9488",
                    fontWeight: 700,
                  }}
                >
                  {session?.department || "Student Wellness"}
                </div>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: "#0f172a",
                    marginTop: 2,
                  }}
                >
                  Hello, {session?.fullName?.split(" ")[0] || "Student"}
                </div>
              </div>

              {inProgress && (
                <div style={styles.inProgBanner}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Icon name="spark" size={16} color="#0284c7" />
                    <span style={{ fontWeight: 600 }}>Check in progress</span>
                  </div>
                  <button
                    style={styles.pillSmallBtn}
                    onClick={startOrContinueAssessment}
                  >
                    Continue
                  </button>
                </div>
              )}

              {!latestResult ? (
                <div style={styles.heroCard}>
                  <div
                    style={{
                      ...styles.iconBadge,
                      background: "rgba(255,255,255,0.22)",
                      color: "#fff",
                      marginBottom: 10,
                    }}
                  >
                    <Icon name="spark" size={18} />
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: "#fff" }}>
                    Take your first wellness check
                  </div>
                  <p
                    style={{
                      margin: "6px 0 14px",
                      fontSize: 12,
                      color: "#e0f2fe",
                      lineHeight: 1.5,
                    }}
                  >
                    A private 5–8 minute check-in to reflect on your stress and
                    social support.
                  </p>
                  <button
                    style={styles.whiteBtn}
                    onClick={startOrContinueAssessment}
                  >
                    Take assessment
                  </button>
                </div>
              ) : (
                <div style={styles.cardStatic}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 10,
                    }}
                  >
                    <span
                      style={{
                        ...styles.chip,
                        background: getBandStyle(latestResult.band).bg,
                        color: getBandStyle(latestResult.band).text,
                      }}
                    >
                      {latestResult.band}
                    </span>
                    <span
                      style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}
                    >
                      {latestResult.displayDate}
                    </span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                      marginBottom: 14,
                    }}
                  >
                    <div
                      style={{
                        width: 62,
                        height: 62,
                        borderRadius: 16,
                        background: getBandStyle(latestResult.band).soft,
                        border: `2px solid ${getBandStyle(latestResult.band).border}`,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 24,
                          fontWeight: 800,
                          color: getBandStyle(latestResult.band).text,
                          lineHeight: 1,
                        }}
                      >
                        {latestResult.overall}
                      </span>
                      <span
                        style={{
                          fontSize: 9,
                          color: "#64748b",
                          fontWeight: 600,
                        }}
                      >
                        SCORE
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: "#475569",
                        lineHeight: 1.45,
                      }}
                    >
                      Concern score out of 100. Lower means less concern.
                    </div>
                  </div>
                  <button
                    style={styles.outlineBtn}
                    onClick={() => {
                      setActiveAttempt(latestResult);
                      setScreen("S12");
                    }}
                  >
                    View full report
                  </button>
                </div>
              )}

              <div style={styles.cardStatic}>
                <div style={styles.sectionTitle}>Wellness trend</div>
                {history.length < 2 ? (
                  <p style={{ ...styles.sub, marginBottom: 0 }}>
                    A trend appears after your second check.
                  </p>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-end",
                      gap: 12,
                      height: 86,
                      paddingTop: 10,
                    }}
                  >
                    {[...history].reverse().map((h) => (
                      <div key={h.id} style={{ flex: 1, textAlign: "center" }}>
                        <div
                          style={{
                            fontSize: 11,
                            fontWeight: 800,
                            color: "#0369a1",
                          }}
                        >
                          {h.overall}
                        </div>
                        <div
                          style={{
                            height: `${Math.max(14, h.overall * 0.56)}px`,
                            background:
                              "linear-gradient(180deg, #0284c7, #10b981)",
                            borderRadius: 8,
                            margin: "4px auto",
                            maxWidth: 36,
                          }}
                        />
                        <div
                          style={{
                            fontSize: 10,
                            color: "#64748b",
                            fontWeight: 500,
                          }}
                        >
                          {h.displayDate.slice(0, 6)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {latestResult && (
                <div style={styles.cardStatic}>
                  <div style={styles.sectionTitle}>For you</div>
                  {latestResult.tips.map((t, idx) => (
                    <div
                      key={t.id}
                      style={{
                        display: "flex",
                        gap: 10,
                        padding: "9px 0",
                        borderTop: idx > 0 ? "1px solid #f1f5f9" : "none",
                      }}
                    >
                      <div
                        style={{
                          ...styles.iconBadgeSm,
                          background: "#dcfce7",
                          color: "#059669",
                        }}
                      >
                        <Icon name="spark" size={13} />
                      </div>
                      <div>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: 13,
                            color: "#0f172a",
                          }}
                        >
                          {t.title}
                        </div>
                        <div
                          style={{
                            fontSize: 12,
                            color: "#475569",
                            marginTop: 2,
                            lineHeight: 1.4,
                          }}
                        >
                          {t.body}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div style={styles.activityCard} onClick={() => setScreen("S14")}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      ...styles.iconBadge,
                      background: "#e0f2fe",
                      color: "#0284c7",
                    }}
                  >
                    <Icon name="book" size={18} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        color: "#0d9488",
                        textTransform: "uppercase",
                        letterSpacing: 0.5,
                      }}
                    >
                      Wellness Activity · {DEFAULT_ACTIVITY.readTime}
                    </div>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: 14,
                        color: "#0f172a",
                        marginTop: 2,
                      }}
                    >
                      {DEFAULT_ACTIVITY.title}
                    </div>
                    <div
                      style={{ fontSize: 12, color: "#475569", marginTop: 2 }}
                    >
                      {DEFAULT_ACTIVITY.summary}
                    </div>
                  </div>
                  <Icon name="chevron" size={16} color="#94a3b8" />
                </div>
              </div>

              {history.length > 0 && (
                <div style={styles.cardStatic}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 6,
                    }}
                  >
                    <span style={styles.sectionTitle}>Previous reports</span>
                    <button style={styles.linkBtn} onClick={() => setScreen("S13")}>
                      See all
                    </button>
                  </div>
                  {history.slice(0, 3).map((h, i) => (
                    <div
                      key={h.id}
                      style={{
                        ...styles.listRow,
                        borderTop: i > 0 ? "1px solid #f1f5f9" : "none",
                        cursor: "pointer",
                      }}
                      onClick={() => {
                        setActiveAttempt(h);
                        setScreen("S12");
                      }}
                    >
                      <span
                        style={{
                          fontSize: 13,
                          fontWeight: 600,
                          color: "#0f172a",
                        }}
                      >
                        {h.displayDate}
                      </span>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: getBandStyle(h.band).text,
                        }}
                      >
                        {h.overall} · {h.band}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <BottomNav
              current="home"
              setScreen={setScreen}
              onAssess={startOrContinueAssessment}
            />
          </div>
        )}

        {/* S08 Before you begin */}
        {screen === "S08" && (
          <div style={styles.mainLayout}>
            <div style={styles.topBar}>
              <button style={styles.iconBtn} onClick={() => setScreen("S07")}>
                <Icon name="close" size={18} />
              </button>
              <span style={styles.topTitle}>Wellness check</span>
              <div style={{ width: 32 }} />
            </div>
            <div style={styles.scrollBody}>
              <div style={styles.cardStatic}>
                <div
                  style={{
                    ...styles.iconBadge,
                    background: "#dcfce7",
                    color: "#059669",
                    marginBottom: 12,
                  }}
                >
                  <Icon name="shield" size={20} />
                </div>
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 800,
                    color: "#0f172a",
                    marginBottom: 6,
                  }}
                >
                  Before you begin
                </div>
                <p
                  style={{
                    fontSize: 13,
                    color: "#475569",
                    lineHeight: 1.55,
                    margin: "0 0 12px",
                  }}
                >
                  This check covers <strong>Stress Level</strong> and{" "}
                  <strong>Social Interaction</strong>. It takes 5 to 8 minutes,
                  and your answers auto-save if you leave.
                </p>
                <div style={styles.infoBox}>{SELF_CHECK_NOTICE}</div>
                <div
                  onClick={() => setConsentChecked(!consentChecked)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    marginTop: 16,
                    padding: 12,
                    borderRadius: 12,
                    background: consentChecked ? "#f0fdf4" : "#f8fafc",
                    border: `1.5px solid ${consentChecked ? "#10b981" : "#e2e8f0"}`,
                    cursor: "pointer",
                  }}
                >
                  <div
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 6,
                      background: consentChecked ? "#10b981" : "#fff",
                      border: `2px solid ${consentChecked ? "#10b981" : "#cbd5e1"}`,
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 12,
                      fontWeight: 800,
                      flexShrink: 0,
                    }}
                  >
                    {consentChecked ? "✓" : ""}
                  </div>
                  <span
                    style={{ fontSize: 12, fontWeight: 600, color: "#0f172a" }}
                  >
                    I understand this is a self-check, not a diagnosis.
                  </span>
                </div>
                <button
                  disabled={!consentChecked}
                  style={{
                    ...styles.primaryBtn,
                    marginTop: 16,
                    opacity: consentChecked ? 1 : 0.45,
                  }}
                  onClick={() => {
                    setCurrentQIndex(0);
                    setScreen("S09");
                  }}
                >
                  Start check
                </button>
              </div>
            </div>
          </div>
        )}

        {/* S09 Question */}
        {screen === "S09" && currentQ && (
          <div style={styles.mainLayout}>
            <div style={styles.topBar}>
              <button
                style={styles.iconBtn}
                onClick={() => setShowLeaveSheet(true)}
              >
                <Icon name="close" size={18} />
              </button>
              <span style={styles.topTitle}>{currentCat?.name}</span>
              <span
                style={{ fontSize: 11, fontWeight: 700, color: "#0284c7" }}
              >
                {currentQIndex + 1}/{QUESTIONS.length}
              </span>
            </div>
            <div style={styles.scrollBody}>
              <div style={styles.progressTrack}>
                <div
                  style={{
                    ...styles.progressFill,
                    width: `${((currentQIndex + 1) / QUESTIONS.length) * 100}%`,
                  }}
                />
              </div>

              <div style={{ ...styles.cardStatic, marginTop: 4 }}>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: "#0d9488",
                    textTransform: "uppercase",
                  }}
                >
                  Question {currentQIndex + 1}
                </span>
                <h3
                  style={{
                    margin: "8px 0 18px",
                    fontSize: 17,
                    color: "#0f172a",
                    lineHeight: 1.45,
                  }}
                >
                  {currentQ.text}
                </h3>

                {currentQ.type === "mcq" ? (
                  <div
                    style={{ display: "flex", flexDirection: "column", gap: 10 }}
                  >
                    {currentQ.options.map((opt) => {
                      const selected = inProgress?.[currentQ.id] === opt.label;
                      return (
                        <button
                          key={opt.label}
                          style={{
                            ...styles.optionBtn,
                            borderColor: selected ? "#0284c7" : "#e2e8f0",
                            background: selected ? "#e0f2fe" : "#f8fafc",
                            color: selected ? "#0369a1" : "#0f172a",
                            fontWeight: selected ? 700 : 500,
                          }}
                          onClick={() => handleAnswer(currentQ.id, opt.label)}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div>
                    <div style={{ display: "flex", gap: 8 }}>
                      {[1, 2, 3, 4, 5].map((n) => {
                        const selected =
                          Number(inProgress?.[currentQ.id]) === n;
                        return (
                          <button
                            key={n}
                            style={{
                              ...styles.rateBtn,
                              background: selected
                                ? "linear-gradient(135deg, #0284c7, #10b981)"
                                : "#f8fafc",
                              color: selected ? "#fff" : "#0f172a",
                              borderColor: selected ? "transparent" : "#cbd5e1",
                              boxShadow: selected
                                ? "0 6px 14px rgba(2,132,199,0.25)"
                                : "none",
                            }}
                            onClick={() => handleAnswer(currentQ.id, n)}
                          >
                            {n}
                          </button>
                        );
                      })}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 11,
                        color: "#64748b",
                        marginTop: 10,
                        fontWeight: 600,
                      }}
                    >
                      <span>{currentQ.leftCaption}</span>
                      <span>{currentQ.rightCaption}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div style={styles.footerBar}>
              {currentQIndex > 0 ? (
                <button
                  style={{
                    ...styles.outlineBtn,
                    width: "auto",
                    padding: "10px 18px",
                  }}
                  onClick={() => setCurrentQIndex(currentQIndex - 1)}
                >
                  Back
                </button>
              ) : (
                <div />
              )}
              <button
                disabled={!inProgress?.[currentQ.id]}
                style={{
                  ...styles.primaryBtn,
                  width: "auto",
                  padding: "10px 24px",
                  opacity: inProgress?.[currentQ.id] ? 1 : 0.45,
                }}
                onClick={() => {
                  if (currentQIndex < QUESTIONS.length - 1)
                    setCurrentQIndex(currentQIndex + 1);
                  else setScreen("S10");
                }}
              >
                {currentQIndex < QUESTIONS.length - 1 ? "Next" : "Review"}
              </button>
            </div>

            {showLeaveSheet && (
              <div style={styles.sheetOverlay}>
                <div style={styles.sheet}>
                  <div
                    style={{ fontWeight: 800, fontSize: 16, marginBottom: 4 }}
                  >
                    Leave this check?
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      color: "#475569",
                      marginBottom: 16,
                    }}
                  >
                    Your answers so far are saved and you can continue later.
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      style={styles.outlineBtn}
                      onClick={() => setShowLeaveSheet(false)}
                    >
                      Stay
                    </button>
                    <button
                      style={styles.primaryBtn}
                      onClick={() => {
                        setShowLeaveSheet(false);
                        setScreen("S07");
                      }}
                    >
                      Leave
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* S10 Review */}
        {screen === "S10" && (
          <div style={styles.mainLayout}>
            <div style={styles.topBar}>
              <button style={styles.iconBtn} onClick={() => setScreen("S09")}>
                <Icon name="back" size={18} />
              </button>
              <span style={styles.topTitle}>Review answers</span>
              <div style={{ width: 32 }} />
            </div>
            <div style={styles.scrollBody}>
              {QUESTIONS.map((q, idx) => (
                <div
                  key={q.id}
                  style={styles.card}
                  onClick={() => {
                    setCurrentQIndex(idx);
                    setScreen("S09");
                  }}
                >
                  <div
                    style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}
                  >
                    Q{idx + 1}
                  </div>
                  <div
                    style={{ fontSize: 13, color: "#334155", marginTop: 2 }}
                  >
                    {q.text}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginTop: 8,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: "#0284c7",
                      }}
                    >
                      {inProgress?.[q.id] ?? "Not answered"}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        color: "#0d9488",
                        fontWeight: 600,
                      }}
                    >
                      Edit
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div style={styles.footerBar}>
              <button
                disabled={QUESTIONS.some((q) => !inProgress?.[q.id])}
                style={styles.primaryBtn}
                onClick={handleSubmitAssessment}
              >
                Submit check
              </button>
            </div>
          </div>
        )}

        {/* S11 Result */}
        {screen === "S11" && activeAttempt && (
          <div style={styles.mainLayout}>
            <div style={styles.topBar}>
              <span style={styles.topTitle}>Your result</span>
              <span
                style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}
              >
                {activeAttempt.displayDate}
              </span>
            </div>
            <div style={styles.scrollBody}>
              <div style={{ ...styles.cardStatic, textAlign: "center" }}>
                <ScoreRing
                  score={activeAttempt.overall}
                  band={activeAttempt.band}
                />
                <div style={{ fontSize: 11, color: "#64748b", marginTop: 10 }}>
                  Lower score means less concern
                </div>
                <p
                  style={{
                    fontSize: 13,
                    color: "#334155",
                    lineHeight: 1.5,
                    margin: "12px 0 0",
                    textAlign: "left",
                  }}
                >
                  {BAND_SUMMARIES[activeAttempt.band]}
                </p>
              </div>

              {activeAttempt.band === "High Concern" && (
                <div
                  style={{
                    ...styles.infoBox,
                    background: "#fee2e2",
                    borderColor: "#fca5a5",
                    color: "#991b1b",
                    marginTop: 0,
                  }}
                >
                  Consider talking with a campus counselor or someone you trust.
                  Helpline: <strong>Tele-MANAS 14416</strong>
                </div>
              )}

              <div style={styles.cardStatic}>
                <div style={styles.sectionTitle}>Category breakdown</div>
                {activeAttempt.catScores.map((c) => (
                  <div key={c.id} style={{ marginBottom: 12 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 12,
                        marginBottom: 4,
                      }}
                    >
                      <span style={{ fontWeight: 600, color: "#0f172a" }}>
                        {c.name}
                      </span>
                      <span
                        style={{
                          fontWeight: 700,
                          color: getBandStyle(c.band).text,
                        }}
                      >
                        {c.score} · {c.band}
                      </span>
                    </div>
                    <div style={styles.progressTrack}>
                      <div
                        style={{
                          ...styles.progressFill,
                          width: `${c.score}%`,
                          background: getBandStyle(c.band).dot,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button
                style={styles.primaryBtn}
                onClick={() => setScreen("S12")}
              >
                View full report
              </button>
              <button
                style={styles.outlineBtn}
                onClick={() => setScreen("S07")}
              >
                Back to home
              </button>
            </div>
          </div>
        )}

        {/* S12 Report */}
        {screen === "S12" && activeAttempt && (
          <div style={styles.mainLayout}>
            <div style={styles.topBar}>
              <button style={styles.iconBtn} onClick={() => setScreen("S07")}>
                <Icon name="back" size={18} />
              </button>
              <span style={styles.topTitle}>Wellness report</span>
              <button
                style={styles.iconBtn}
                onClick={() => handleDownloadPdf(activeAttempt)}
              >
                <Icon name="download" size={18} color="#0284c7" />
              </button>
            </div>
            <div style={styles.scrollBody}>
              <div style={styles.heroCard}>
                <div style={{ fontSize: 12, color: "#e0f2fe" }}>
                  {session?.fullName?.split(" ")[0]} · {session?.department} ·
                  Age {getAgeGroup(session?.dob)}
                </div>
                <div
                  style={{
                    fontSize: 28,
                    fontWeight: 800,
                    color: "#fff",
                    marginTop: 6,
                  }}
                >
                  {activeAttempt.overall} / 100
                </div>
                <div
                  style={{
                    display: "inline-block",
                    marginTop: 6,
                    background: "#fff",
                    color: getBandStyle(activeAttempt.band).text,
                    fontSize: 11,
                    fontWeight: 800,
                    padding: "3px 10px",
                    borderRadius: 999,
                  }}
                >
                  {activeAttempt.band}
                </div>
              </div>

              <div style={styles.cardStatic}>
                <div style={styles.sectionTitle}>Summary</div>
                <p
                  style={{
                    fontSize: 13,
                    color: "#334155",
                    lineHeight: 1.5,
                    margin: 0,
                  }}
                >
                  {BAND_SUMMARIES[activeAttempt.band]}
                </p>
              </div>

              <div style={styles.cardStatic}>
                <div style={styles.sectionTitle}>Recommendations</div>
                {activeAttempt.tips.map((t, i) => (
                  <div
                    key={t.id}
                    style={{
                      padding: "8px 0",
                      borderTop: i > 0 ? "1px solid #f1f5f9" : "none",
                    }}
                  >
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: 13,
                        color: "#0f172a",
                      }}
                    >
                      {t.title}
                    </div>
                    <div
                      style={{ fontSize: 12, color: "#475569", marginTop: 2 }}
                    >
                      {t.body}
                    </div>
                  </div>
                ))}
              </div>

              <div style={styles.infoBox}>{SELF_CHECK_NOTICE}</div>
            </div>
          </div>
        )}

        {/* S13 History */}
        {screen === "S13" && (
          <div style={styles.mainLayout}>
            <div style={styles.topBar}>
              <span style={styles.topTitle}>History</span>
              <span
                style={{ fontSize: 11, fontWeight: 700, color: "#0d9488" }}
              >
                {history.length} {history.length === 1 ? "check" : "checks"}
              </span>
            </div>
            <div style={styles.scrollBody}>
              {history.length === 0 ? (
                <div
                  style={{ ...styles.cardStatic, textAlign: "center", padding: 28 }}
                >
                  <div
                    style={{
                      ...styles.iconBadge,
                      background: "#e0f2fe",
                      color: "#0284c7",
                      margin: "0 auto 12px",
                    }}
                  >
                    <Icon name="history" size={20} />
                  </div>
                  <div
                    style={{ fontWeight: 700, fontSize: 15, color: "#0f172a" }}
                  >
                    No checks yet
                  </div>
                  <p style={styles.sub}>
                    Your completed wellness reports will appear here.
                  </p>
                  <button
                    style={styles.primaryBtn}
                    onClick={startOrContinueAssessment}
                  >
                    Take assessment
                  </button>
                </div>
              ) : (
                history.map((h) => {
                  const b = getBandStyle(h.band);
                  return (
                    <div
                      key={h.id}
                      style={{
                        ...styles.card,
                        borderLeft: `4px solid ${b.dot}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                      onClick={() => {
                        setActiveAttempt(h);
                        setScreen("S12");
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: 14,
                            color: "#0f172a",
                          }}
                        >
                          {h.displayDate}
                        </div>
                        <span
                          style={{
                            ...styles.chip,
                            background: b.bg,
                            color: b.text,
                            marginTop: 6,
                          }}
                        >
                          {h.band}
                        </span>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 22,
                            fontWeight: 800,
                            color: "#0f172a",
                          }}
                        >
                          {h.overall}
                        </span>
                        <Icon name="chevron" size={16} color="#94a3b8" />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            <BottomNav
              current="history"
              setScreen={setScreen}
              onAssess={startOrContinueAssessment}
            />
          </div>
        )}

        {/* S14 Activity */}
        {screen === "S14" && (
          <div style={styles.mainLayout}>
            <div style={styles.topBar}>
              <button style={styles.iconBtn} onClick={() => setScreen("S07")}>
                <Icon name="back" size={18} />
              </button>
              <span style={styles.topTitle}>Activity</span>
              <div style={{ width: 32 }} />
            </div>
            <div style={styles.scrollBody}>
              <div style={styles.heroCard}>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    background: "rgba(255,255,255,0.22)",
                    padding: "3px 8px",
                    borderRadius: 999,
                  }}
                >
                  {DEFAULT_ACTIVITY.readTime}
                </span>
                <div style={{ fontSize: 20, fontWeight: 800, marginTop: 10 }}>
                  {DEFAULT_ACTIVITY.title}
                </div>
                <div style={{ fontSize: 11, color: "#e0f2fe", marginTop: 4 }}>
                  Published {DEFAULT_ACTIVITY.publishedAt}
                </div>
              </div>
              <div style={styles.cardStatic}>
                <p
                  style={{
                    fontSize: 14,
                    lineHeight: 1.65,
                    color: "#334155",
                    margin: 0,
                  }}
                >
                  {DEFAULT_ACTIVITY.body}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* S15 Notifications */}
        {screen === "S15" && (
          <div style={styles.mainLayout}>
            <div style={styles.topBar}>
              <button style={styles.iconBtn} onClick={() => setScreen("S07")}>
                <Icon name="back" size={18} />
              </button>
              <span style={styles.topTitle}>Notifications</span>
              <button
                style={styles.linkBtn}
                onClick={() =>
                  setNotifications((ns) =>
                    ns.map((n) => ({ ...n, unread: false }))
                  )
                }
              >
                Read all
              </button>
            </div>
            <div style={styles.scrollBody}>
              {notifications.map((n) => (
                <div
                  key={n.id}
                  style={{
                    ...styles.card,
                    borderLeft: n.unread
                      ? "4px solid #0284c7"
                      : "1px solid #e2e8f0",
                    display: "flex",
                    gap: 10,
                    alignItems: "flex-start",
                  }}
                  onClick={() =>
                    n.type === "activity"
                      ? setScreen("S14")
                      : startOrContinueAssessment()
                  }
                >
                  <div
                    style={{
                      ...styles.iconBadgeSm,
                      background: n.type === "activity" ? "#dcfce7" : "#e0f2fe",
                      color: n.type === "activity" ? "#059669" : "#0284c7",
                    }}
                  >
                    <Icon
                      name={n.type === "activity" ? "book" : "bell"}
                      size={14}
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 700,
                          fontSize: 13,
                          color: "#0f172a",
                        }}
                      >
                        {n.title}
                      </span>
                      <span style={{ fontSize: 10, color: "#94a3b8" }}>
                        {n.time}
                      </span>
                    </div>
                    <div
                      style={{ fontSize: 12, color: "#475569", marginTop: 2 }}
                    >
                      {n.body}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* S16 Profile */}
        {screen === "S16" && (
          <div style={styles.mainLayout}>
            <div style={styles.topBar}>
              <span style={styles.topTitle}>Profile</span>
              <span
                style={{ fontSize: 11, fontWeight: 700, color: "#0d9488" }}
              >
                Student
              </span>
            </div>
            <div style={styles.scrollBody}>
              <div style={styles.profileCard}>
                <div style={styles.avatar}>
                  {(session?.fullName || "S")
                    .split(" ")
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join("")}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{ fontWeight: 800, fontSize: 16, lineHeight: 1.2 }}
                  >
                    {session?.fullName}
                  </div>
                  <div style={{ fontSize: 11, color: "#e0f2fe", marginTop: 3 }}>
                    {session?.email}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: 6,
                      marginTop: 8,
                      flexWrap: "wrap",
                    }}
                  >
                    <span style={styles.glassPill}>{session?.department}</span>
                    <span style={styles.glassPill}>ID {session?.studentId}</span>
                  </div>
                </div>
              </div>

              <div style={{ ...styles.cardStatic, padding: "4px 14px" }}>
                {[
                  {
                    icon: "edit",
                    bg: "#e0f2fe",
                    color: "#0284c7",
                    label: "Edit profile",
                    sub: "Name, department, student ID",
                    onClick: () => {
                      setEditProfile({ ...session });
                      setScreen("S17");
                    },
                  },
                  {
                    icon: "lock",
                    bg: "#dcfce7",
                    color: "#059669",
                    label: "Change password",
                    sub: "Update your account password",
                    onClick: () => setScreen("S18"),
                  },
                ].map((item, i) => (
                  <div
                    key={item.label}
                    onClick={item.onClick}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "11px 0",
                      borderTop: i > 0 ? "1px solid #f1f5f9" : "none",
                      cursor: "pointer",
                    }}
                  >
                    <div
                      style={{
                        ...styles.iconBadge,
                        background: item.bg,
                        color: item.color,
                      }}
                    >
                      <Icon name={item.icon} size={16} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: "#0f172a",
                        }}
                      >
                        {item.label}
                      </div>
                      <div style={{ fontSize: 11, color: "#64748b" }}>
                        {item.sub}
                      </div>
                    </div>
                    <Icon name="chevron" size={16} color="#94a3b8" />
                  </div>
                ))}
              </div>

              <div style={styles.cardStatic}>
                <div style={{ ...styles.sectionTitle, marginBottom: 4 }}>
                  Notifications
                </div>
                {[
                  [
                    "assessmentReminders",
                    "Assessment reminders",
                    "Periodic check-in nudges",
                  ],
                  [
                    "followUpReminders",
                    "Follow-up reminders",
                    "After Moderate/High results",
                  ],
                  [
                    "activityAlerts",
                    "Activity alerts",
                    "New wellness reading material",
                  ],
                ].map(([key, label, sub], i) => {
                  const on = Boolean(session?.prefs?.[key]);
                  return (
                    <div
                      key={key}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 10,
                        padding: "9px 0",
                        borderTop: i > 0 ? "1px solid #f1f5f9" : "none",
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: "#0f172a",
                          }}
                        >
                          {label}
                        </div>
                        <div style={{ fontSize: 11, color: "#64748b" }}>
                          {sub}
                        </div>
                      </div>
                      <Toggle
                        checked={on}
                        onChange={() =>
                          setSession({
                            ...session,
                            prefs: { ...session.prefs, [key]: !on },
                          })
                        }
                      />
                    </div>
                  );
                })}
              </div>

              <button
                style={{
                  ...styles.outlineBtn,
                  background: "#fef2f2",
                  color: "#dc2626",
                  borderColor: "#fecaca",
                  fontWeight: 700,
                }}
                onClick={() => {
                  setSession(null);
                  setScreen("S02");
                }}
              >
                Sign out
              </button>
            </div>
            <BottomNav
              current="profile"
              setScreen={setScreen}
              onAssess={startOrContinueAssessment}
            />
          </div>
        )}

        {/* S17 Edit profile */}
        {screen === "S17" && editProfile && (
          <div style={styles.mainLayout}>
            <div style={styles.topBar}>
              <button style={styles.iconBtn} onClick={() => setScreen("S16")}>
                <Icon name="back" size={18} />
              </button>
              <span style={styles.topTitle}>Edit profile</span>
              <div style={{ width: 32 }} />
            </div>
            <div style={styles.scrollBody}>
              <div style={styles.cardStatic}>
                <label style={{ ...styles.label, marginTop: 0 }}>
                  Email (read-only)
                </label>
                <input
                  disabled
                  style={{
                    ...styles.input,
                    background: "#f1f5f9",
                    color: "#64748b",
                  }}
                  value={editProfile.email}
                />
                <label style={styles.label}>Full name</label>
                <input
                  style={styles.input}
                  value={editProfile.fullName}
                  onChange={(e) =>
                    setEditProfile({ ...editProfile, fullName: e.target.value })
                  }
                />
                <label style={styles.label}>Department</label>
                <select
                  style={styles.input}
                  value={editProfile.department}
                  onChange={(e) =>
                    setEditProfile({
                      ...editProfile,
                      department: e.target.value,
                    })
                  }
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
                <label style={styles.label}>Student ID</label>
                <input
                  style={styles.input}
                  value={editProfile.studentId}
                  onChange={(e) =>
                    setEditProfile({ ...editProfile, studentId: e.target.value })
                  }
                />
                <button
                  style={{ ...styles.primaryBtn, marginTop: 16 }}
                  onClick={() => {
                    setSession(editProfile);
                    showToast("Profile updated.");
                    setScreen("S16");
                  }}
                >
                  Save changes
                </button>
              </div>
            </div>
          </div>
        )}

        {/* S18 Change password */}
        {screen === "S18" && (
          <div style={styles.mainLayout}>
            <div style={styles.topBar}>
              <button style={styles.iconBtn} onClick={() => setScreen("S16")}>
                <Icon name="back" size={18} />
              </button>
              <span style={styles.topTitle}>Change password</span>
              <div style={{ width: 32 }} />
            </div>
            <div style={styles.scrollBody}>
              <div style={styles.cardStatic}>
                <label style={{ ...styles.label, marginTop: 0 }}>
                  Current password
                </label>
                <PasswordInput
                  value={changePw.current}
                  onChange={(e) =>
                    setChangePw({ ...changePw, current: e.target.value })
                  }
                  placeholder="Enter current password"
                />
                <label style={styles.label}>New password</label>
                <PasswordInput
                  value={changePw.next}
                  onChange={(e) =>
                    setChangePw({ ...changePw, next: e.target.value })
                  }
                  placeholder="Enter new password"
                />
                <label style={styles.label}>Confirm new password</label>
                <PasswordInput
                  value={changePw.confirm}
                  onChange={(e) =>
                    setChangePw({ ...changePw, confirm: e.target.value })
                  }
                  placeholder="Re-enter new password"
                />
                <button
                  style={{ ...styles.primaryBtn, marginTop: 16 }}
                  onClick={() => {
                    showToast("Password updated.");
                    setScreen("S16");
                  }}
                >
                  Update password
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function BottomNav({ current, setScreen, onAssess }) {
  const tabs = [
    { id: "home", label: "Home", icon: "home", action: () => setScreen("S07") },
    { id: "assess", label: "Check", icon: "check", action: onAssess },
    {
      id: "history",
      label: "History",
      icon: "history",
      action: () => setScreen("S13"),
    },
    {
      id: "profile",
      label: "Profile",
      icon: "user",
      action: () => setScreen("S16"),
    },
  ];
  return (
    <div style={styles.bottomNav}>
      {tabs.map((t) => {
        const active = current === t.id;
        return (
          <button
            key={t.id}
            onClick={t.action}
            style={{
              ...styles.navTab,
              color: active ? "#0284c7" : "#64748b",
              background: active ? "#e0f2fe" : "transparent",
              fontWeight: active ? 700 : 500,
            }}
          >
            <Icon
              name={t.icon}
              size={17}
              color={active ? "#0284c7" : "#64748b"}
            />
            <span>{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}

const styles = {
  outer: {
    height: "100dvh",
    overflow: "hidden",
    background: "linear-gradient(135deg, #e0f2fe 0%, #d1fae5 100%)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "10px 12px",
    boxSizing: "border-box",
    fontFamily:
      "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
  toolbar: {
    width: "100%",
    maxWidth: 344,
    background: "rgba(255,255,255,0.92)",
    backdropFilter: "blur(8px)",
    borderRadius: 12,
    padding: "7px 10px",
    marginBottom: 8,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 6,
    fontSize: 11,
    boxSizing: "border-box",
    boxShadow: "0 2px 10px rgba(15,23,42,0.06)",
    flexShrink: 0,
  },
  tbBtn: {
    border: "none",
    background: "#dcfce7",
    color: "#166534",
    padding: "4px 8px",
    borderRadius: 7,
    fontSize: 10,
    fontWeight: 700,
    cursor: "pointer",
  },
  phoneFrame: {
    width: "100%",
    maxWidth: 344,
    flex: 1,
    minHeight: 0,
    maxHeight: 844,
    background: "#f1f5f9",
    borderRadius: 30,
    overflow: "hidden",
    boxShadow: "0 24px 60px rgba(2,132,199,0.22)",
    border: "6px solid #0f172a",
    display: "flex",
    flexDirection: "column",
    position: "relative",
  },
  toast: {
    position: "absolute",
    bottom: 70,
    left: "50%",
    transform: "translateX(-50%)",
    background: "#0f172a",
    color: "#fff",
    padding: "8px 16px",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 600,
    zIndex: 50,
    whiteSpace: "nowrap",
  },
  splash: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    background:
      "linear-gradient(160deg, #e0f2fe 0%, #f0fdf4 60%, #dcfce7 100%)",
    position: "relative",
  },
  splashHalo: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: "50%",
    background:
      "radial-gradient(circle, rgba(16,185,129,0.18), transparent 70%)",
  },
  logoTextSpace: {
    padding: "14px 26px",
    borderRadius: 20,
    background: "#ffffff",
    boxShadow: "0 14px 28px rgba(2,132,199,0.16)",
    border: "1px solid #e0f2fe",
    position: "relative",
  },
  logoTextGrad: {
    fontFamily: "'Pacifico', 'Brush Script MT', 'Segoe Script', cursive",
    fontSize: 38,
    fontWeight: 400,
    letterSpacing: 0.5,
    lineHeight: 1.2,
    background: "linear-gradient(135deg, #0284c7 0%, #10b981 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    display: "inline-block",
    padding: "0 4px",
  },
  logoSpaceWhite: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "6px 14px",
    borderRadius: 14,
    background: "rgba(255,255,255,0.18)",
    border: "1.5px solid rgba(255,255,255,0.42)",
  },
  logoTextWhite: {
    fontFamily: "'Pacifico', 'Brush Script MT', 'Segoe Script', cursive",
    fontSize: 26,
    fontWeight: 400,
    letterSpacing: 0.5,
    lineHeight: 1.2,
    color: "#ffffff",
    display: "inline-block",
    padding: "0 4px",
  },
  authScroll: {
    flex: 1,
    overflowY: "auto",
    background: "#fff",
  },
  authHero: {
    background: "linear-gradient(135deg, #0284c7 0%, #0d9488 100%)",
    padding: "32px 20px 26px",
    textAlign: "center",
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    position: "relative",
    overflow: "hidden",
  },
  heroBubble1: {
    position: "absolute",
    top: -30,
    right: -24,
    width: 110,
    height: 110,
    borderRadius: "50%",
    background: "rgba(255,255,255,0.12)",
  },
  mainLayout: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  scrollBody: {
    flex: 1,
    overflowY: "auto",
    padding: 14,
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  homeHeader: {
    background: "linear-gradient(135deg, #0284c7 0%, #0d9488 100%)",
    color: "#fff",
    padding: "14px 16px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    position: "relative",
    overflow: "hidden",
    flexShrink: 0,
  },
  inProgBanner: {
    background: "#e0f2fe",
    color: "#0369a1",
    padding: "10px 12px",
    borderRadius: 14,
    fontSize: 12,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    border: "1px solid #bae6fd",
  },
  pillSmallBtn: {
    border: "none",
    background: "#0284c7",
    color: "#fff",
    fontSize: 11,
    fontWeight: 700,
    padding: "5px 12px",
    borderRadius: 999,
    cursor: "pointer",
  },
  heroCard: {
    background: "linear-gradient(135deg, #0284c7 0%, #10b981 100%)",
    borderRadius: 18,
    padding: 18,
    color: "#fff",
    boxShadow: "0 12px 24px rgba(2,132,199,0.22)",
  },
  whiteBtn: {
    width: "100%",
    background: "#fff",
    color: "#0369a1",
    border: "none",
    padding: "11px 16px",
    borderRadius: 12,
    fontSize: 13,
    fontWeight: 800,
    cursor: "pointer",
  },
  topBar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "12px 14px",
    background: "#fff",
    borderBottom: "1px solid #e2e8f0",
    flexShrink: 0,
  },
  topTitle: { fontSize: 16, fontWeight: 800, color: "#0f172a" },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    border: "none",
    background: "#f1f5f9",
    color: "#0f172a",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  eyeBtn: {
    position: "absolute",
    right: 8,
    top: "50%",
    transform: "translateY(-50%)",
    border: "none",
    background: "transparent",
    padding: 4,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  bellBtn: {
    position: "relative",
    zIndex: 1,
    border: "none",
    background: "rgba(255,255,255,0.2)",
    borderRadius: 12,
    width: 38,
    height: 38,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  dot: {
    position: "absolute",
    top: 7,
    right: 7,
    width: 8,
    height: 8,
    borderRadius: "50%",
    background: "#fb7185",
    border: "1.5px solid #0d9488",
  },
  card: {
    background: "#fff",
    borderRadius: 16,
    padding: 14,
    boxShadow: "0 4px 14px rgba(15,23,42,0.04)",
    border: "1px solid #e2e8f0",
    cursor: "pointer",
  },
  cardStatic: {
    background: "#fff",
    borderRadius: 16,
    padding: 15,
    boxShadow: "0 4px 14px rgba(15,23,42,0.04)",
    border: "1px solid #e2e8f0",
  },
  activityCard: {
    background: "linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%)",
    borderRadius: 16,
    padding: 14,
    boxShadow: "0 4px 14px rgba(15,23,42,0.04)",
    border: "1px solid #bbf7d0",
    cursor: "pointer",
  },
  profileCard: {
    background: "linear-gradient(135deg, #0284c7 0%, #0d9488 100%)",
    borderRadius: 18,
    padding: 16,
    color: "#fff",
    boxShadow: "0 10px 24px rgba(2,132,199,0.22)",
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: "50%",
    background: "rgba(255,255,255,0.22)",
    border: "2px solid rgba(255,255,255,0.6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 18,
    fontWeight: 800,
    flexShrink: 0,
  },
  glassPill: {
    fontSize: 10,
    fontWeight: 700,
    background: "rgba(255,255,255,0.2)",
    padding: "3px 8px",
    borderRadius: 999,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 11,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  iconBadgeSm: {
    width: 28,
    height: 28,
    borderRadius: 8,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 800,
    color: "#0f172a",
    marginBottom: 8,
  },
  sub: { margin: "0 0 10px", fontSize: 12, color: "#64748b", lineHeight: 1.45 },
  form: { display: "flex", flexDirection: "column", gap: 8 },
  label: {
    display: "block",
    fontSize: 11,
    fontWeight: 700,
    color: "#334155",
    marginTop: 8,
    marginBottom: 4,
  },
  input: {
    padding: "10px 12px",
    borderRadius: 11,
    border: "1.5px solid #e2e8f0",
    fontSize: 13,
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
    background: "#f8fafc",
  },
  primaryBtn: {
    width: "100%",
    background: "linear-gradient(135deg, #0284c7, #10b981)",
    color: "#fff",
    border: "none",
    padding: "12px 16px",
    borderRadius: 12,
    fontSize: 13,
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 6px 16px rgba(2,132,199,0.22)",
  },
  outlineBtn: {
    width: "100%",
    background: "#fff",
    color: "#0284c7",
    border: "1.5px solid #bae6fd",
    padding: "10px 16px",
    borderRadius: 12,
    fontSize: 13,
    fontWeight: 700,
    cursor: "pointer",
  },
  linkBtn: {
    border: "none",
    background: "none",
    color: "#0284c7",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
    padding: 0,
  },
  chip: {
    fontSize: 11,
    fontWeight: 700,
    padding: "3px 10px",
    borderRadius: 999,
    display: "inline-block",
  },
  listRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 0",
    fontSize: 13,
  },
  infoBox: {
    background: "#f0f9ff",
    border: "1px solid #bae6fd",
    color: "#0c4a6e",
    padding: 12,
    borderRadius: 12,
    fontSize: 12,
    lineHeight: 1.5,
    marginTop: 10,
  },
  errBox: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: 10,
    borderRadius: 10,
    fontSize: 12,
    textAlign: "center",
    fontWeight: 700,
  },
  errText: {
    color: "#dc2626",
    fontSize: 12,
    margin: "4px 0",
    fontWeight: 600,
  },
  progressTrack: {
    height: 7,
    background: "#e2e8f0",
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    background: "linear-gradient(90deg, #0284c7, #10b981)",
    borderRadius: 999,
    transition: "width 0.25s ease",
  },
  optionBtn: {
    padding: "13px 14px",
    borderRadius: 12,
    border: "1.5px solid #e2e8f0",
    textAlign: "left",
    fontSize: 13,
    cursor: "pointer",
  },
  rateBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    border: "1.5px solid #cbd5e1",
    fontSize: 15,
    fontWeight: 800,
    cursor: "pointer",
  },
  footerBar: {
    padding: "12px 14px",
    borderTop: "1px solid #e2e8f0",
    background: "#fff",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    flexShrink: 0,
  },
  bottomNav: {
    display: "flex",
    justifyContent: "space-around",
    alignItems: "center",
    padding: "8px 10px",
    background: "#fff",
    borderTop: "1px solid #e2e8f0",
    flexShrink: 0,
  },
  navTab: {
    border: "none",
    borderRadius: 12,
    padding: "6px 10px",
    fontSize: 10,
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 3,
  },
  sheetOverlay: {
    position: "absolute",
    inset: 0,
    background: "rgba(15,23,42,0.45)",
    display: "flex",
    alignItems: "flex-end",
    zIndex: 40,
  },
  sheet: {
    width: "100%",
    background: "#fff",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    boxSizing: "border-box",
  },
};
