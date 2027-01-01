export const PROFILE = {
  name: "Anirudh Jaiswal",
  shortName: "AJ",
  role: "AI · Data · Creative Web",
  location: "Pimpri Chinchwad, Maharashtra",
  email: "anirudh.jaiswal2518@gmail.com",
  github: "https://github.com/AnirudhJaiswal2347",
  linkedin: "https://www.linkedin.com/in/anirudh-jaiswal-2518at2347",
  dsaRepo: "https://github.com/AnirudhJaiswal2347/DSA-race",
  dsaRawReadme:
    "https://raw.githubusercontent.com/AnirudhJaiswal2347/DSA-race/main/README.md",
};

export const PROJECTS = [
  {
    id: "jarvis",
    index: "01",
    title: "JARVIS v0.2",
    subtitle: "Modular Python Personal AI Assistant",
    year: "2026",
    category: "AI · Backend · Web HUD",
    stack: ["Python", "Gemini API", "FastAPI", "edge-tts", "Web Speech API"],
    summary:
      "A modular personal AI assistant inspired by JARVIS, powered by google-genai with allowlisted system tool calling, British voice output, and a matte-black × electric-lime Web HUD.",
    highlights: [
      "FastAPI server serving a live Web HUD with orb animations, speech-to-text, and a telemetry strip.",
      "Safe allowlisted tool calling (system stats, launch apps, open websites) plus an extensible CLI slash-command registry.",
      "Resilient voice pipeline using edge-tts with offline pyttsx3 fallback and mute toggle.",
      "CLI fallback mode alongside the browser HUD sharing the same JarvisEngine core.",
    ],
    architecture: "Web HUD (Speech API) → FastAPI → JarvisEngine (Gemini) → Allowlisted Tools + TTS",
    repo: "https://github.com/AnirudhJaiswal2347/Assistant",
    visual: "orb",
  },
  {
    id: "land-acquisition",
    index: "02",
    title: "Land Acquisition System",
    subtitle: "SIH 2026 — AI, Analytics & GIS Platform",
    year: "2026",
    category: "AI · Data · GIS · Web",
    stack: ["AI", "Analytics", "GIS", "Web"],
    summary:
      "An intelligent land-acquisition platform built for Smart India Hackathon 2026 to monitor project progress, analyze acquisition data, and support risk-aware decision-making.",
    highlights: [
      "Centralizes acquisition progress tracking across project stages.",
      "Combines spatial GIS context with analytics for bottleneck visibility.",
      "Surfaces predictive insights to support faster, risk-aware decisions.",
    ],
    architecture: "Acquisition Data + GIS Layers → Analytics & Predictive Engine → Decision Dashboard",
    repo: "https://github.com/SIH-2026-DYPIU/SIH26016-Land-Acquisition-System",
    visual: "grid",
  },
  {
    id: "yt-downloader",
    index: "03",
    title: "YT Video Downloader",
    subtitle: "Manifest V3 Extension + Dockerized FastAPI",
    year: "2026",
    category: "Extension · Backend · Tooling",
    stack: ["Manifest V3", "Python", "FastAPI", "yt-dlp", "ffmpeg", "Docker"],
    summary:
      "A Chromium extension (Chrome, Edge, Brave) paired with a Dockerized FastAPI backend that extracts every available resolution up to 4K plus MP3/M4A audio.",
    highlights: [
      "Lists every available stream (2160p, 1440p, 1080p, 720p, 480p, 360p) deduplicated and merged with best audio via ffmpeg.",
      "One-click audio-only MP3 (192 kbps) and M4A extraction.",
      "Auto-detects active youtube.com/watch, shorts, and youtu.be tabs with minimal MV3 permissions (activeTab, downloads).",
      "Strict URL validation, sanitized filenames, and automatic temp-file cleanup via FastAPI BackgroundTasks.",
    ],
    architecture: "Chromium MV3 Popup → FastAPI (Pydantic + Validators) → yt-dlp + ffmpeg → Background Cleanup",
    repo: "https://github.com/AnirudhJaiswal2347/yt-vdo-downloader-extension",
    visual: "wave",
  },
  {
    id: "dsa-race",
    index: "04",
    title: "DSA Race",
    subtitle: "6-Month Java & LeetCode Sprint",
    year: "2026",
    category: "Algorithms · Java",
    stack: ["Java", "LeetCode", "Data Structures", "Algorithms"],
    summary:
      "An F1-themed public log tracking daily Data Structures & Algorithms practice in Java toward a 200+ problem target.",
    highlights: [
      "Structured as daily laps with solve times, difficulty, track focus, and optimization notes.",
      "Tracks bottlenecks openly (e.g. TLE → HashSet optimization plans) instead of hiding iterations.",
      "Live stats on this portfolio sync directly from the repository README.",
    ],
    architecture: "Daily Problem → Timed Java Solution → Complexity Review → Race Log Commit",
    repo: "https://github.com/AnirudhJaiswal2347/DSA-race",
    visual: "telemetry",
  },
  {
    id: "sudoku-solver",
    index: "05",
    title: "Sudoku Solver",
    subtitle: "Low-Level Solver in C",
    year: "2026",
    category: "Systems · C",
    stack: ["C", "Algorithms", "Backtracking"],
    summary:
      "A compact C implementation exploring constraint solving and algorithmic logic without external runtime dependencies.",
    highlights: [
      "Written directly in C for minimal overhead and deterministic execution.",
      "Built as a focused exercise in recursion and problem decomposition.",
    ],
    architecture: "9×9 Board State → Constraint Checks → Recursive Search → Solved Grid",
    repo: "https://github.com/AnirudhJaiswal2347/Sudoku-Solver",
    visual: "matrix",
  },
  {
    id: "portfolio",
    index: "06",
    title: "Personal Portfolio",
    subtitle: "WebGL Fluid Reveal & Motion System",
    year: "2027",
    category: "Creative Web · WebGL",
    stack: ["HTML5", "CSS3", "JavaScript", "Three.js", "GLSL", "SVG"],
    summary:
      "This site — built from scratch with zero framework bloat around a matte-black × electric-lime identity, ping-pong GLSL fluid shaders, and custom AJ motion.",
    highlights: [
      "Real-time WebGL ping-pong fluid reveal shader with HalfFloat compatibility checks and static fallback.",
      "Custom AJ SVG loader, cutout reveal transition, and scroll-driven stroke-dashoffset signature.",
      "Idle-paused rAF loops, 96%-smaller WebP hero portraits, full reduced-motion support, and Ctrl+K command HUD.",
    ],
    architecture: "Vanilla ES Modules → Three.js Ping-Pong Shaders + Scroll Choreography + AJ // OS HUD",
    repo: "https://github.com/AnirudhJaiswal2347/Portfolio",
    visual: "shader",
  },
];

export const STACK_GROUPS = [
  {
    label: "Languages",
    items: ["Python", "C++", "Java", "C", "JavaScript", "SQL"],
  },
  {
    label: "AI & Data",
    items: ["NumPy", "pandas", "Gemini API"],
  },
  {
    label: "Web & Backend",
    items: ["Three.js / WebGL", "GLSL", "FastAPI", "Node.js", "Manifest V3"],
  },
  {
    label: "Database",
    items: ["MySQL"],
  },
  {
    label: "Tools",
    items: ["Git", "GitHub", "Docker", "ffmpeg", "Netlify"],
  },
];

export const DSA_FALLBACK = {
  solved: 17,
  streak: 17,
  track: "Arrays",
  day: 17,
  goal: 200,
  language: "Java",
  platform: "LeetCode",
  source: "snapshot",
};

export const TERMINAL_RESPONSES = {
  help: "Commands: > who  ·  > stack  ·  > projects  ·  > jarvis  ·  > dsa  ·  > contact  ·  > clear",
  who: "Anirudh Jaiswal — Pimpri Chinchwad, Maharashtra. Building at the intersection of AI, data, and the web.",
  stack:
    "Languages: Python, C++, Java, C, JavaScript, SQL · AI/Data: NumPy, pandas, Gemini API · Web: Three.js/WebGL, GLSL, FastAPI, Node.js · DB: MySQL · Tools: Git, Docker, ffmpeg, Netlify.",
  projects:
    "01 JARVIS v0.2 · 02 Land Acquisition System (SIH 2026) · 03 YT Video Downloader · 04 DSA Race · 05 Sudoku Solver · 06 Personal Portfolio. Select any row below to inspect.",
  jarvis:
    "JARVIS v0.2 is my Python + Gemini + FastAPI personal AI assistant with allowlisted tool calling, edge-tts voice, and a matte-black × electric-lime Web HUD — the design DNA of this site.",
  dsa: "DSA Race is my 6-month Java & LeetCode sprint (goal: 200+ problems). Check the pit-wall telemetry strip for live progress from GitHub.",
  race: "Scroll down to AJ // F1 Reflex — beat the 5-light start, then dodge TLE barriers and stack AC boosts.",
  game: "Scroll down to AJ // F1 Reflex — beat the 5-light start, then dodge TLE barriers and stack AC boosts.",
  contact: `Email: ${PROFILE.email} · GitHub: @AnirudhJaiswal2347 · LinkedIn: /in/anirudh-jaiswal-2518at2347`,
};
