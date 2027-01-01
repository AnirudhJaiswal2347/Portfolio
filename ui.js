import {
  PROFILE,
  PROJECTS,
  STACK_GROUPS,
  DSA_FALLBACK,
  TERMINAL_RESPONSES,
} from "./projects.js";
import { initF1ReflexGame } from "./game.js";

const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*";

export function initPortfolioUI(prefersReducedMotion) {
  const sfx = createSfxController();
  const toast = createToastController();

  renderProjectsIndex();
  renderStackMatrix();
  initScrollReveals(prefersReducedMotion);
  initSpotlightManifesto(prefersReducedMotion);
  initProjectInteractions(prefersReducedMotion, sfx);
  initCommandPalette(prefersReducedMotion, sfx, toast);
  initDsaTelemetry(prefersReducedMotion);
  initF1ReflexGame(prefersReducedMotion, sfx);
  initContactSection(prefersReducedMotion, sfx, toast);
  initCopyEmailButtons(sfx, toast);
  initDirectionalLinks();
  initSfxToggle(sfx, toast);
}

// =====================================================
// OPTIONAL SYNTH SFX (OFF BY DEFAULT, 0 KB AUDIO FILES)
// =====================================================

function createSfxController() {
  let enabled = false;
  let audioCtx = null;

  function ensureCtx() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function play(type = "tick") {
    if (!enabled) return;
    const ctx = ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (type === "open") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.08);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === "confirm") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.setValueAtTime(780, now + 0.055);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(680, now);
      gain.gain.setValueAtTime(0.022, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    }
  }

  return {
    isEnabled: () => enabled,
    toggle() {
      enabled = !enabled;
      if (enabled) {
        ensureCtx();
        play("confirm");
      }
      return enabled;
    },
    play,
  };
}

function initSfxToggle(sfx, toast) {
  const buttons = document.querySelectorAll("[data-sfx-toggle]");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const on = sfx.toggle();
      buttons.forEach((b) => {
        b.setAttribute("aria-pressed", String(on));
        b.textContent = on ? "SFX ON" : "SFX OFF";
        b.classList.toggle("is-active", on);
      });
      toast.show(on ? "UI sound enabled" : "UI sound muted");
    });
  });
}

// =====================================================
// TOAST FEEDBACK
// =====================================================

function createToastController() {
  const el = document.getElementById("toast");
  let timer = null;

  return {
    show(message) {
      if (!el) return;
      el.textContent = message;
      el.classList.add("is-visible");
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        el.classList.remove("is-visible");
      }, 2200);
    },
  };
}

// =====================================================
// SCRAMBLE / DECODE TEXT
// =====================================================

function scrambleElement(el, targetText, prefersReducedMotion) {
  if (!el || prefersReducedMotion) {
    if (el) el.textContent = targetText;
    return;
  }

  if (el._scrambleRaf) {
    cancelAnimationFrame(el._scrambleRaf);
  }

  const length = targetText.length;
  const start = performance.now();
  const duration = Math.min(460, 180 + length * 16);

  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    const revealed = Math.floor(progress * length);

    let out = "";
    for (let i = 0; i < length; i++) {
      const ch = targetText[i];
      if (ch === " " || i < revealed) {
        out += ch;
      } else {
        out += SCRAMBLE_CHARS[(Math.random() * SCRAMBLE_CHARS.length) | 0];
      }
    }

    el.textContent = out;

    if (progress < 1) {
      el._scrambleRaf = requestAnimationFrame(frame);
    } else {
      el.textContent = targetText;
      el._scrambleRaf = null;
    }
  }

  el._scrambleRaf = requestAnimationFrame(frame);
}

// =====================================================
// RENDER PROJECTS INDEX & STACK MATRIX
// =====================================================

function buildPreviewSvg(visual) {
  switch (visual) {
    case "orb":
      return `
        <svg viewBox="0 0 240 120" class="preview-graphic" aria-hidden="true">
          <circle cx="120" cy="60" r="34" fill="none" stroke="#c6ff00" stroke-width="1.2" opacity="0.85"/>
          <circle cx="120" cy="60" r="22" fill="none" stroke="#c6ff00" stroke-width="1" opacity="0.5" stroke-dasharray="4 4"/>
          <circle cx="120" cy="60" r="7" fill="#c6ff00"/>
          <line x1="20" y1="60" x2="76" y2="60" stroke="#2a2a2a" stroke-width="1"/>
          <line x1="164" y1="60" x2="220" y2="60" stroke="#2a2a2a" stroke-width="1"/>
        </svg>`;
    case "grid":
      return `
        <svg viewBox="0 0 240 120" class="preview-graphic" aria-hidden="true">
          <path d="M0 30H240M0 60H240M0 90H240M48 0V120M96 0V120M144 0V120M192 0V120" stroke="#1f1f1f" stroke-width="1"/>
          <polygon points="72,38 148,26 176,78 96,94 64,66" fill="rgba(198,255,0,0.12)" stroke="#c6ff00" stroke-width="1.2"/>
          <circle cx="72" cy="38" r="2.5" fill="#c6ff00"/>
          <circle cx="148" cy="26" r="2.5" fill="#c6ff00"/>
          <circle cx="176" cy="78" r="2.5" fill="#c6ff00"/>
          <circle cx="96" cy="94" r="2.5" fill="#c6ff00"/>
        </svg>`;
    case "wave":
      return `
        <svg viewBox="0 0 240 120" class="preview-graphic" aria-hidden="true">
          <path d="M16 60 Q48 20 80 60 T144 60 T208 60 T228 60" fill="none" stroke="#c6ff00" stroke-width="1.6"/>
          <path d="M16 60 Q48 86 80 60 T144 60 T208 60 T228 60" fill="none" stroke="#3a3a3a" stroke-width="1"/>
          <line x1="16" y1="96" x2="176" y2="96" stroke="#c6ff00" stroke-width="2"/>
          <line x1="176" y1="96" x2="224" y2="96" stroke="#222" stroke-width="2"/>
        </svg>`;
    case "telemetry":
      return `
        <svg viewBox="0 0 240 120" class="preview-graphic" aria-hidden="true">
          <polyline points="18,92 52,78 86,82 120,56 154,60 188,34 222,26" fill="none" stroke="#c6ff00" stroke-width="1.6"/>
          <line x1="18" y1="96" x2="222" y2="96" stroke="#262626" stroke-width="1"/>
          <circle cx="188" cy="34" r="3" fill="#c6ff00"/>
          <circle cx="222" cy="26" r="3" fill="#c6ff00"/>
        </svg>`;
    case "matrix":
      return `
        <svg viewBox="0 0 240 120" class="preview-graphic" aria-hidden="true">
          <rect x="75" y="15" width="90" height="90" fill="none" stroke="#2a2a2a" stroke-width="1.2"/>
          <path d="M105 15V105M135 15V105M75 45H165M75 75H165" stroke="#2a2a2a" stroke-width="1"/>
          <rect x="105" y="45" width="30" height="30" fill="rgba(198,255,0,0.16)" stroke="#c6ff00" stroke-width="1.2"/>
        </svg>`;
    default:
      return `
        <svg viewBox="0 0 240 120" class="preview-graphic" aria-hidden="true">
          <path d="M0 78 C55 24, 110 112, 175 42 C202 14, 224 44, 240 28" fill="none" stroke="#c6ff00" stroke-width="1.5"/>
          <path d="M0 94 C60 40, 116 124, 182 56 C208 30, 226 58, 240 42" fill="none" stroke="#2f2f2f" stroke-width="1"/>
        </svg>`;
  }
}

function renderProjectsIndex() {
  const list = document.getElementById("projects-list");
  if (!list) return;

  list.innerHTML = PROJECTS.map(
    (p) => `
      <li class="project-row-item">
        <button
          type="button"
          class="project-row"
          data-project-id="${p.id}"
          aria-label="Open dossier for ${p.title}"
        >
          <span class="project-index tabular-nums">${p.index}</span>
          <span class="project-main">
            <span class="project-title" data-scramble-text="${p.title}">${p.title}</span>
            <span class="project-sub">${p.subtitle}</span>
          </span>
          <span class="project-category">${p.category}</span>
          <span class="project-arrow" aria-hidden="true">↗</span>
        </button>
      </li>
    `
  ).join("");
}

function renderStackMatrix() {
  const container = document.getElementById("stack-grid");
  if (!container) return;

  container.innerHTML = STACK_GROUPS.map(
    (group) => `
      <div class="stack-group reveal-item">
        <h3 class="stack-label">${group.label}</h3>
        <ul class="stack-list">
          ${group.items.map((item) => `<li class="stack-chip">${item}</li>`).join("")}
        </ul>
      </div>
    `
  ).join("");
}

// =====================================================
// PROJECT PREVIEW + CASE STUDY DRAWER
// =====================================================

function initProjectInteractions(prefersReducedMotion, sfx) {
  const rows = document.querySelectorAll(".project-row");
  const preview = document.getElementById("project-preview");
  const drawer = document.getElementById("project-drawer");
  const backdrop = document.querySelector(".project-backdrop");
  const content = document.getElementById("project-drawer-content");
  const closeTargets = document.querySelectorAll("[data-project-close]");

  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  let activeIndex = -1;
  let lastFocused = null;
  let previewX = 0;
  let previewY = 0;
  let targetX = 0;
  let targetY = 0;
  let previewRaf = null;
  let previewVisible = false;

  function movePreview() {
    previewX += (targetX - previewX) * 0.16;
    previewY += (targetY - previewY) * 0.16;
    if (preview) {
      preview.style.transform = `translate3d(${previewX}px, ${previewY}px, 0)`;
    }
    if (previewVisible) {
      previewRaf = requestAnimationFrame(movePreview);
    } else {
      previewRaf = null;
    }
  }

  function showPreview(project, event) {
    if (!preview || !canHover || prefersReducedMotion) return;

    preview.innerHTML = `
      <div class="preview-visual">${buildPreviewSvg(project.visual)}</div>
      <div class="preview-meta">
        <span class="tabular-nums">${project.index} // ${project.year}</span>
        <span class="preview-cta">OPEN DOSSIER ↗</span>
      </div>
      <p class="preview-desc">${project.summary}</p>
    `;

    targetX = event.clientX + 26;
    targetY = Math.min(event.clientY - 40, window.innerHeight - 250);
    if (!previewVisible) {
      previewX = targetX;
      previewY = targetY;
      previewVisible = true;
      preview.classList.add("is-visible");
      if (!previewRaf) previewRaf = requestAnimationFrame(movePreview);
    }
  }

  function hidePreview() {
    if (!preview) return;
    previewVisible = false;
    preview.classList.remove("is-visible");
  }

  function openProject(projectId) {
    const idx = PROJECTS.findIndex((p) => p.id === projectId);
    if (idx === -1 || !drawer || !backdrop || !content) return;

    hidePreview();
    lastFocused = document.activeElement;
    activeIndex = idx;
    renderDrawerContent(idx);

    drawer.classList.add("is-open");
    backdrop.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("drawer-open");
    sfx.play("open");

    const closeBtn = drawer.querySelector(".drawer-close");
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function renderDrawerContent(idx) {
    const p = PROJECTS[idx];
    const prev = PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length];
    const next = PROJECTS[(idx + 1) % PROJECTS.length];

    content.innerHTML = `
      <div class="dossier-meta tabular-nums">
        <span>DOSSIER ${p.index} / ${String(PROJECTS.length).padStart(2, "0")}</span>
        <span>${p.year}</span>
      </div>

      <h2 class="dossier-title">${p.title}</h2>
      <p class="dossier-subtitle">${p.subtitle}</p>

      <div class="dossier-visual">${buildPreviewSvg(p.visual)}</div>

      <p class="dossier-summary">${p.summary}</p>

      <div class="dossier-block">
        <h3 class="dossier-label">Architecture</h3>
        <p class="dossier-arch">${p.architecture}</p>
      </div>

      <div class="dossier-block">
        <h3 class="dossier-label">Key Highlights</h3>
        <ul class="dossier-highlights">
          ${p.highlights.map((h) => `<li>${h}</li>`).join("")}
        </ul>
      </div>

      <div class="dossier-block">
        <h3 class="dossier-label">Stack</h3>
        <ul class="stack-list">
          ${p.stack.map((s) => `<li class="stack-chip">${s}</li>`).join("")}
        </ul>
      </div>

      <div class="dossier-actions">
        <a
          href="${p.repo}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn-lime"
        >
          View Source on GitHub ↗
        </a>
      </div>

      <div class="dossier-pager">
        <button type="button" class="pager-btn" data-dossier-jump="${prev.id}">
          ← ${prev.title}
        </button>
        <button type="button" class="pager-btn" data-dossier-jump="${next.id}">
          ${next.title} →
        </button>
      </div>
    `;

    content.querySelectorAll("[data-dossier-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        sfx.play("tick");
        const targetIdx = PROJECTS.findIndex((item) => item.id === btn.dataset.dossierJump);
        if (targetIdx !== -1) {
          activeIndex = targetIdx;
          renderDrawerContent(targetIdx);
          content.scrollTop = 0;
        }
      });
    });
  }

  function closeDrawer() {
    if (activeIndex === -1 || !drawer || !backdrop) return;
    activeIndex = -1;
    drawer.classList.remove("is-open");
    backdrop.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("drawer-open");

    if (lastFocused instanceof HTMLElement) {
      lastFocused.focus({ preventScroll: true });
    }
  }

  rows.forEach((row) => {
    const project = PROJECTS.find((p) => p.id === row.dataset.projectId);
    const titleEl = row.querySelector("[data-scramble-text]");
    if (!project) return;

    row.addEventListener("mouseenter", (event) => {
      sfx.play("tick");
      scrambleElement(titleEl, project.title, prefersReducedMotion);
      showPreview(project, event);
    });

    row.addEventListener("mousemove", (event) => {
      if (!canHover || !previewVisible) return;
      const maxX = Math.max(16, window.innerWidth - 310);
      targetX = Math.min(event.clientX + 26, maxX);
      targetY = Math.max(20, Math.min(event.clientY - 40, window.innerHeight - 250));
    });

    row.addEventListener("mouseleave", hidePreview);

    row.addEventListener("click", () => {
      openProject(project.id);
    });
  });

  closeTargets.forEach((el) => el.addEventListener("click", closeDrawer));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && activeIndex !== -1) {
      closeDrawer();
    }
  });

  // Expose globally for Command Palette jumps
  window.__AJ_OPEN_PROJECT__ = openProject;
}

// =====================================================
// CURSOR-SPOTLIGHT MANIFESTO
// =====================================================

function initSpotlightManifesto(prefersReducedMotion) {
  const wrap = document.querySelector(".manifesto-stage");
  if (!wrap) return;

  if (prefersReducedMotion) {
    wrap.classList.add("is-lit");
    return;
  }

  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (canHover) {
    wrap.addEventListener(
      "pointermove",
      (event) => {
        const rect = wrap.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        wrap.style.setProperty("--spot-x", `${x.toFixed(1)}%`);
        wrap.style.setProperty("--spot-y", `${y.toFixed(1)}%`);
        wrap.classList.add("is-hovered");
      },
      { passive: true }
    );

    wrap.addEventListener("pointerleave", () => {
      wrap.classList.remove("is-hovered");
    });
  } else {
    // On touch devices, illuminate smoothly as the section enters view
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          wrap.classList.add("is-lit");
          obs.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    obs.observe(wrap);
  }
}

// =====================================================
// LIVE DSA RACE TELEMETRY (GITHUB README + SNAPSHOT)
// =====================================================

function initDsaTelemetry(prefersReducedMotion) {
  const solvedEl = document.getElementById("dsa-solved");
  const streakEl = document.getElementById("dsa-streak");
  const trackEl = document.getElementById("dsa-track");
  const dayEl = document.getElementById("dsa-day");
  const barEl = document.getElementById("dsa-progress-fill");
  const pctEl = document.getElementById("dsa-progress-pct");
  const badgeEl = document.getElementById("dsa-source-badge");

  if (!solvedEl || !streakEl || !trackEl || !dayEl || !barEl) return;

  function animateValue(el, target, suffix = "") {
    if (prefersReducedMotion) {
      el.textContent = `${target}${suffix}`;
      return;
    }
    const start = performance.now();
    const duration = 680;
    function step(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function applyStats(stats) {
    animateValue(solvedEl, stats.solved);
    animateValue(streakEl, stats.streak, "D");
    trackEl.textContent = stats.track;
    animateValue(dayEl, stats.day);
    const pct = Math.max(0, Math.min(100, Math.round((stats.solved / stats.goal) * 100)));
    barEl.style.transform = `scaleX(${pct / 100})`;
    if (pctEl) pctEl.textContent = `${pct}% OF ${stats.goal}+`;
    if (badgeEl) {
      badgeEl.textContent = stats.source === "live" ? "LIVE · GITHUB" : "SNAPSHOT · GITHUB";
    }
  }

  function parseReadme(markdown) {
    const solvedMatch = markdown.match(/Problems Solved\*\*\s*\|\s*(\d+)/i);
    const streakMatch = markdown.match(/Current Streak\*\*\s*\|\s*(\d+)/i);
    const trackMatch = markdown.match(/Current Track\*\*\s*\|\s*([^\|\n]+)/i);
    const dayMatch = markdown.match(/Race Day\*\*\s*\|\s*Day\s*(\d+)/i);
    const goalMatch = markdown.match(/Goal\*\*\s*\|\s*(\d+)/i);

    if (!solvedMatch) return null;

    return {
      solved: Number(solvedMatch[1]),
      streak: streakMatch ? Number(streakMatch[1]) : DSA_FALLBACK.streak,
      track: trackMatch ? trackMatch[1].trim() : DSA_FALLBACK.track,
      day: dayMatch ? Number(dayMatch[1]) : DSA_FALLBACK.day,
      goal: goalMatch ? Number(goalMatch[1]) : DSA_FALLBACK.goal,
      source: "live",
    };
  }

  const section = document.getElementById("dsa");
  let loaded = false;

  const obs = new IntersectionObserver(
    (entries) => {
      if (loaded || !entries.some((e) => e.isIntersecting)) return;
      loaded = true;
      obs.disconnect();

      fetch(PROFILE.dsaRawReadme)
        .then((res) => (res.ok ? res.text() : Promise.reject(res.status)))
        .then((md) => {
          const parsed = parseReadme(md);
          applyStats(parsed || DSA_FALLBACK);
        })
        .catch(() => {
          applyStats(DSA_FALLBACK);
        });
    },
    { threshold: 0.2 }
  );

  if (section) obs.observe(section);
}

// =====================================================
// CTRL+K MINI-JARVIS COMMAND PALETTE
// =====================================================

function initCommandPalette(prefersReducedMotion, sfx, toast) {
  const modal = document.getElementById("cmd-palette");
  const backdrop = document.querySelector(".cmd-backdrop");
  const input = document.getElementById("cmd-input");
  const list = document.getElementById("cmd-list");
  const output = document.getElementById("cmd-output");
  const triggers = document.querySelectorAll("[data-cmd-open]");
  const closeTargets = document.querySelectorAll("[data-cmd-close]");

  if (!modal || !backdrop || !input || !list || !output) return;

  let isOpen = false;
  let activeIdx = 0;
  let lastFocused = null;

  const commands = [
    { id: "nav-home", label: "Jump to Home", meta: "SECTION", action: () => scrollToSection("#home") },
    { id: "nav-about", label: "Jump to About / Manifesto", meta: "SECTION", action: () => scrollToSection("#about") },
    { id: "nav-work", label: "Jump to Selected Work", meta: "SECTION", action: () => scrollToSection("#work") },
    { id: "nav-dsa", label: "Jump to DSA Race Telemetry", meta: "SECTION", action: () => scrollToSection("#dsa") },
    { id: "nav-reflex", label: "Play AJ // F1 Reflex Game", meta: "ARCADE", action: () => scrollToSection("#reflex") },
    { id: "nav-stack", label: "Jump to Stack Matrix", meta: "SECTION", action: () => scrollToSection("#stack") },
    { id: "nav-contact", label: "Jump to Contact", meta: "SECTION", action: () => scrollToSection("#contact") },
    ...PROJECTS.map((p) => ({
      id: `proj-${p.id}`,
      label: `Open ${p.title}`,
      meta: `DOSSIER ${p.index}`,
      action: () => {
        scrollToSection("#work");
        if (window.__AJ_OPEN_PROJECT__) window.__AJ_OPEN_PROJECT__(p.id);
      },
    })),
    { id: "act-email", label: "Copy Email Address", meta: PROFILE.email, action: () => copyEmail(sfx, toast) },
    {
      id: "act-sfx",
      label: "Toggle UI Sound (SFX)",
      meta: "AUDIO",
      action: () => {
        const btn = document.querySelector("[data-sfx-toggle]");
        if (btn) btn.click();
      },
    },
    { id: "ext-gh", label: "Open GitHub Profile", meta: "EXTERNAL ↗", action: () => window.open(PROFILE.github, "_blank", "noopener") },
    { id: "ext-li", label: "Open LinkedIn Profile", meta: "EXTERNAL ↗", action: () => window.open(PROFILE.linkedin, "_blank", "noopener") },
  ];

  let filtered = commands.slice();

  function scrollToSection(selector) {
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    }
  }

  function writeOutput(text) {
    output.hidden = false;
    scrambleElement(output, text, prefersReducedMotion);
  }

  function renderList() {
    if (filtered.length === 0) {
      list.innerHTML = `<li class="cmd-empty">No matching action — press Enter to ask Mini-JARVIS.</li>`;
      return;
    }
    list.innerHTML = filtered
      .map(
        (cmd, idx) => `
          <li>
            <button
              type="button"
              class="cmd-item ${idx === activeIdx ? "is-active" : ""}"
              data-cmd-idx="${idx}"
              role="option"
              aria-selected="${idx === activeIdx}"
            >
              <span class="cmd-item-label">${cmd.label}</span>
              <span class="cmd-item-meta">${cmd.meta}</span>
            </button>
          </li>
        `
      )
      .join("");

    list.querySelectorAll(".cmd-item").forEach((btn) => {
      btn.addEventListener("mouseenter", () => {
        activeIdx = Number(btn.dataset.cmdIdx);
        updateActive();
      });
      btn.addEventListener("click", () => {
        runItem(Number(btn.dataset.cmdIdx));
      });
    });
  }

  function updateActive() {
    list.querySelectorAll(".cmd-item").forEach((btn, idx) => {
      btn.classList.toggle("is-active", idx === activeIdx);
      btn.setAttribute("aria-selected", String(idx === activeIdx));
    });
    const activeBtn = list.querySelector(".cmd-item.is-active");
    if (activeBtn) activeBtn.scrollIntoView({ block: "nearest" });
  }

  function runItem(idx) {
    const cmd = filtered[idx];
    if (!cmd) return;
    sfx.play("confirm");
    closePalette();
    cmd.action();
  }

  function runTerminalQuery(raw) {
    const key = raw.replace(/^>\s*/, "").trim().toLowerCase();
    if (!key || key === "help") {
      writeOutput(TERMINAL_RESPONSES.help);
      return true;
    }
    if (key === "clear") {
      output.hidden = true;
      output.textContent = "";
      input.value = "";
      filter("");
      return true;
    }
    const match = Object.keys(TERMINAL_RESPONSES).find(
      (k) => k === key || key.includes(k)
    );
    if (match) {
      writeOutput(TERMINAL_RESPONSES[match]);
      return true;
    }
    writeOutput(`Unknown command "${key}". Try: help, who, stack, projects, jarvis, dsa, contact.`);
    return true;
  }

  function filter(raw) {
    const q = raw.trim().toLowerCase();
    if (q.startsWith(">")) {
      filtered = [];
      list.innerHTML = `<li class="cmd-empty">Terminal mode — press Enter to run <code>${q}</code></li>`;
      return;
    }
    filtered = q
      ? commands.filter(
          (c) =>
            c.label.toLowerCase().includes(q) || c.meta.toLowerCase().includes(q)
        )
      : commands.slice();
    activeIdx = 0;
    renderList();
  }

  function openPalette() {
    if (isOpen) return;
    isOpen = true;
    lastFocused = document.activeElement;
    modal.classList.add("is-open");
    backdrop.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("cmd-open");
    output.hidden = true;
    input.value = "";
    filter("");
    sfx.play("open");
    setTimeout(() => input.focus({ preventScroll: true }), 20);
  }

  function closePalette() {
    if (!isOpen) return;
    isOpen = false;
    modal.classList.remove("is-open");
    backdrop.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("cmd-open");
    if (lastFocused instanceof HTMLElement) {
      lastFocused.focus({ preventScroll: true });
    }
  }

  triggers.forEach((btn) => btn.addEventListener("click", openPalette));
  closeTargets.forEach((el) => el.addEventListener("click", closePalette));

  input.addEventListener("input", () => filter(input.value));

  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (filtered.length > 0) {
        activeIdx = (activeIdx + 1) % filtered.length;
        updateActive();
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (filtered.length > 0) {
        activeIdx = (activeIdx - 1 + filtered.length) % filtered.length;
        updateActive();
      }
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (input.value.trim().startsWith(">") || filtered.length === 0) {
        sfx.play("tick");
        runTerminalQuery(input.value);
      } else {
        runItem(activeIdx);
      }
    }
  });

  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (isOpen) closePalette();
      else openPalette();
    } else if (event.key === "Escape" && isOpen) {
      closePalette();
    }
  });
}

// =====================================================
// KINETIC GRID CONTACT CANVAS + MAGNETIC CTA
// =====================================================

function initContactSection(prefersReducedMotion, sfx, toast) {
  const section = document.getElementById("contact");
  const canvas = document.getElementById("kinetic-grid-canvas");
  const magneticBtn = document.querySelector("[data-magnetic]");
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Magnetic primary CTA (desktop fine pointers only)
  if (magneticBtn && canHover && !prefersReducedMotion) {
    magneticBtn.addEventListener("pointermove", (event) => {
      const rect = magneticBtn.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      magneticBtn.style.transform = `translate3d(${dx * 0.16}px, ${dy * 0.22}px, 0)`;
    });
    magneticBtn.addEventListener("pointerleave", () => {
      magneticBtn.style.transform = "";
    });
  }

  // Zero-dep cursor-reactive dot grid
  if (!section || !canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let pointerX = -9999;
  let pointerY = -9999;
  let inView = false;
  let rafId = null;
  const spacing = 40;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = section.clientWidth;
    height = section.clientHeight;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const radius = 150;

    for (let y = spacing * 0.5; y < height; y += spacing) {
      for (let x = spacing * 0.5; x < width; x += spacing) {
        let px = x;
        let py = y;
        let alpha = 0.16;
        let color = "#4a4a4a";

        if (!prefersReducedMotion && canHover) {
          const dx = pointerX - x;
          const dy = pointerY - y;
          const dist = Math.hypot(dx, dy);
          if (dist < radius) {
            const pull = (1 - dist / radius) * 10;
            const inv = dist > 0.001 ? 1 / dist : 0;
            px += dx * inv * pull;
            py += dy * inv * pull;
            alpha = 0.16 + (1 - dist / radius) * 0.72;
            color = `rgba(198, 255, 0, ${alpha.toFixed(2)})`;
          }
        }

        ctx.fillStyle = color === "#4a4a4a" ? `rgba(255, 255, 255, ${alpha})` : color;
        ctx.fillRect(px - 1, py - 1, 2, 2);
      }
    }
  }

  function scheduleDraw() {
    if (rafId !== null || document.hidden) return;
    rafId = requestAnimationFrame(() => {
      rafId = null;
      draw();
    });
  }

  section.addEventListener(
    "pointermove",
    (event) => {
      if (!canHover || prefersReducedMotion) return;
      const rect = section.getBoundingClientRect();
      pointerX = event.clientX - rect.left;
      pointerY = event.clientY - rect.top;
      if (inView) scheduleDraw();
    },
    { passive: true }
  );

  section.addEventListener("pointerleave", () => {
    pointerX = -9999;
    pointerY = -9999;
    scheduleDraw();
  });

  const obs = new IntersectionObserver(
    (entries) => {
      inView = entries.some((e) => e.isIntersecting);
      if (inView) {
        scheduleDraw();
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
    { threshold: 0.05 }
  );

  obs.observe(section);
  window.addEventListener("resize", resize);
  resize();
}

// =====================================================
// COPY EMAIL, DIRECTIONAL LINKS & REVEALS
// =====================================================

function copyEmail(sfx, toast, triggerEl) {
  const email = PROFILE.email;
  const done = () => {
    sfx.play("confirm");
    toast.show(`Copied ${email}`);
    if (triggerEl) {
      const labelEl = triggerEl.querySelector("[data-copy-label]") || triggerEl;
      const original = labelEl.dataset.originalLabel || labelEl.textContent;
      labelEl.dataset.originalLabel = original;
      labelEl.textContent = "COPIED ✓";
      triggerEl.classList.add("is-copied");
      clearTimeout(triggerEl._copyTimer);
      triggerEl._copyTimer = setTimeout(() => {
        labelEl.textContent = original;
        triggerEl.classList.remove("is-copied");
      }, 1800);
    }
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(email).then(done).catch(() => {
      window.location.href = `mailto:${email}`;
    });
  } else {
    window.location.href = `mailto:${email}`;
  }
}

function initCopyEmailButtons(sfx, toast) {
  document.querySelectorAll("[data-copy-email]").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.preventDefault();
      copyEmail(sfx, toast, btn);
    });
  });
}

function initDirectionalLinks() {
  document.querySelectorAll(".roll-link").forEach((el) => {
    const text = el.textContent.trim();
    if (!text || el.querySelector(".roll-inner")) return;
    el.innerHTML = `
      <span class="roll-mask">
        <span class="roll-inner">${text}</span>
        <span class="roll-inner roll-clone" aria-hidden="true">${text}</span>
      </span>
    `;
  });
}

function initScrollReveals(prefersReducedMotion) {
  const items = document.querySelectorAll(".reveal-item");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  items.forEach((el) => obs.observe(el));
}
