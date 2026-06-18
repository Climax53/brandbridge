/* =========================================================================
   BrandBridge — App shell
   Multi-brand store, dashboard with per-channel analytics + stats,
   tab routing, brand voice form, compose, settings.
   ========================================================================= */

(function () {
  "use strict";

  // ---------- Storage keys --------------------------------------------------
  const KEYS = {
    brands:   "bb.brands.v2",      // { brands: { [id]: Brand }, currentBrandId }
    settings: "bb.settings.v1",
    history:  "bb.history.v1",
    platform: "bb.lastPlatform.v1",
    legacyVoice: "bb.brandVoice.v1",
  };

  const VOICE_FIELDS = [
    "brandName", "brandDesc", "audience", "tone",
    "readingLevel", "emoji", "dos", "donts", "sample", "signoff",
  ];

  // Fields that count toward the completion meter (selects start prefilled).
  const METER_FIELDS = [
    "brandName", "brandDesc", "audience", "tone",
    "dos", "donts", "sample",
  ];

  // ---------- Platform catalog ---------------------------------------------
  // One source of truth for icons, limits, colors, analytics URLs, copy.
  const PLATFORMS = {
    linkedin: {
      name: "LinkedIn",
      colorVar: "--ch-linkedin",
      limit:    { soft: 1500, hard: 3000 },
      counter:  "/ 3000",
      analyticsUrl: "https://www.linkedin.com/analytics/",
      followersLabel: "Followers",
      icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.22 8h4.56v14H.22V8zm7.4 0h4.37v1.92h.06c.61-1.16 2.1-2.39 4.32-2.39 4.62 0 5.47 3.04 5.47 7v7.47h-4.56v-6.62c0-1.58-.03-3.6-2.2-3.6-2.2 0-2.54 1.72-2.54 3.5V22H7.62V8z"/></svg>',
    },
    instagram: {
      name: "Instagram",
      colorVar: "--ch-instagram",
      limit:    { soft: 1500, hard: 2200 },
      counter:  "/ 2200",
      analyticsUrl: "https://www.instagram.com/accounts/professional_dashboard/",
      followersLabel: "Followers",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/></svg>',
    },
    facebook: {
      name: "Facebook",
      colorVar: "--ch-facebook",
      limit:    { soft: 600, hard: 8000 },
      counter:  "/ 8000",
      analyticsUrl: "https://business.facebook.com/latest/insights/",
      followersLabel: "Page likes",
      icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 12a10 10 0 1 0-11.56 9.88V14.9H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.9h-2.34v6.98A10 10 0 0 0 22 12z"/></svg>',
    },
    x: {
      name: "X (Twitter)",
      colorVar: "--ch-x",
      limit:    { soft: 240, hard: 280 },
      counter:  "/ 280",
      analyticsUrl: "https://analytics.x.com/",
      followersLabel: "Followers",
      icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2H21.5l-7.5 8.57L23 22h-6.5l-5.1-6.66L5.5 22H2.244l8.034-9.18L1.5 2h6.66l4.61 6.09L18.244 2zm-1.14 18h1.804L7.013 4h-1.93l12.02 16z"/></svg>',
    },
    tiktok: {
      name: "TikTok",
      colorVar: "--ch-tiktok",
      limit:    { soft: 1500, hard: 2200 },
      counter:  "/ 2200",
      analyticsUrl: "https://www.tiktok.com/tiktokstudio/analytics",
      followersLabel: "Followers",
      icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 2c.2 1.6.9 3 2 4 1 .9 2.4 1.5 3.9 1.6v3.4c-1.7 0-3.4-.4-4.9-1.2v6.7c0 4-3.2 7.3-7.3 7.3a7.3 7.3 0 1 1 0-14.6c.4 0 .8 0 1.2.1v3.5a4 4 0 1 0 2.6 3.7V2h2.5z"/></svg>',
    },
    bluesky: {
      name: "Bluesky",
      colorVar: "--ch-bluesky",
      limit:    { soft: 250, hard: 300 },
      counter:  "/ 300",
      analyticsUrl: "https://bsky.app/",
      followersLabel: "Followers",
      icon: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 5c0-1.7 2-2 3.4-1 2 1.4 4.5 4.5 5.6 6.6 1.1-2.1 3.6-5.2 5.6-6.6 1.4-1 3.4-.7 3.4 1 0 .7-.4 5-.7 5.8-.7 2-3 2.7-5 2.5 3 .5 4 2.4 2.5 4.4-3.5 4.5-5.7-1.3-5.8-2.5l-.1-.7-.1.7c-.1 1.2-2.3 7-5.8 2.5-1.5-2-.5-3.9 2.5-4.4-2 .2-4.3-.5-5-2.5-.3-.8-.7-5.1-.7-5.8z"/></svg>',
    },
    truthsocial: {
      name: "Truth Social",
      colorVar: "--ch-truth",
      limit:    { soft: 400, hard: 500 },
      counter:  "/ 500",
      analyticsUrl: "https://truthsocial.com/",
      followersLabel: "Followers",
      icon: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 3h18v5h-7v13h-4V8H3V3z"/></svg>',
    },
    reddit: {
      name: "Reddit",
      colorVar: "--ch-reddit",
      limit:    { soft: 5000, hard: 40000 },
      counter:  "/ 40000",
      analyticsUrl: "https://www.reddit.com/settings/",
      followersLabel: "Karma / subs",
      icon: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.7 8.3a1.4 1.4 0 0 0-1 .4c-1.4-.9-3.2-1.4-5.1-1.5l.9-4 2.8.6a1.7 1.7 0 1 0 .2-1l-3.3-.7a.5.5 0 0 0-.6.4l-1 4.7c-2 .1-3.8.6-5.2 1.5a1.4 1.4 0 1 0-1.6 2.3c0 .2-.1.5-.1.7 0 3.4 4 6.2 8.9 6.2s8.9-2.8 8.9-6.2c0-.2 0-.5-.1-.7a1.4 1.4 0 0 0-.7-2.7zM8.5 12.6a1.4 1.4 0 1 1 0 2.7 1.4 1.4 0 0 1 0-2.7zm7.6 4.3c-1 1-2.5 1.4-3.9 1.4s-2.9-.5-3.9-1.4a.4.4 0 0 1 .6-.6c.7.7 2 1.1 3.3 1.1s2.6-.4 3.3-1.1a.4.4 0 0 1 .6.6zm-.6-1.5a1.4 1.4 0 1 1 0-2.7 1.4 1.4 0 0 1 0 2.7z"/></svg>',
    },
    snapchat: {
      name: "Snapchat",
      colorVar: "--ch-snap",
      limit:    { soft: 80, hard: 250 },
      counter:  "/ 250",
      analyticsUrl: "https://business.snapchat.com/",
      followersLabel: "Subscribers",
      icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c3.4 0 5.3 2.5 5.3 5.6l-.1 2.7c.2.1.5.2.8.2.4 0 .8-.2 1.2-.4l.4-.1c.4 0 .9.3.9.7 0 .6-1.5.9-2.1 1.2-.4.2-.5.3-.5.6 0 .2.1.4.2.7.7 1.7 2.5 2.6 4 2.9.3 0 .5.2.5.5 0 .8-2.1 1.2-2.7 1.3 0 .1-.2.6-.4 1-.1.2-.3.2-.5.2-.4 0-1-.2-1.8-.2-1.2 0-1.6.3-2.3.7-.7.5-1.4 1.1-2.7 1.1s-2-.6-2.7-1.1c-.7-.5-1.1-.7-2.3-.7-.8 0-1.4.2-1.8.2-.3 0-.4 0-.5-.2-.2-.4-.4-.9-.4-1-.6-.1-2.7-.5-2.7-1.3 0-.3.2-.5.5-.5 1.5-.3 3.3-1.2 4-2.9.1-.3.2-.5.2-.7 0-.3-.1-.4-.5-.6-.6-.3-2.1-.6-2.1-1.2 0-.4.4-.7.9-.7l.4.1c.4.2.8.4 1.2.4.3 0 .6-.1.8-.2L6.7 7.6C6.7 4.5 8.6 2 12 2z"/></svg>',
    },
    email: {
      name: "Email",
      colorVar: "--ch-email",
      limit:    { soft: 600, hard: 5000 },
      counter:  "/ 5000",
      analyticsUrl: null,
      followersLabel: "Subscribers",
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    },
  };
  const PLATFORM_ORDER = [
    "linkedin", "instagram", "facebook", "x",
    "tiktok", "bluesky", "truthsocial", "reddit", "snapchat", "email",
  ];

  // ---------- Brand voice presets ------------------------------------------
  const PRESETS = [
    {
      id: "friendly-local",
      name: "Friendly local business",
      blurb: "Warm, neighborly, plain-spoken.",
      icon: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V8l7-5 7 5v13"/><path d="M10 21v-7h4v7"/></svg>',
      voice: {
        audience: "Local customers and neighbors",
        tone: "warm, friendly, neighborly",
        readingLevel: "casual",
        emoji: "sparing",
        dos: "Sound like a real person\nMention specifics (street names, regulars, the weather)\nThank people by name when you can",
        donts: "No corporate buzzwords\nNo all-caps shouting\nDon't over-promote",
      },
    },
    {
      id: "professional-b2b",
      name: "Professional B2B",
      blurb: "Clear, expert, no fluff.",
      icon: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/></svg>',
      voice: {
        audience: "Decision-makers at mid-market and enterprise companies",
        tone: "expert, direct, plainspoken",
        readingLevel: "professional",
        emoji: "none",
        dos: "Lead with the customer's problem\nUse short sentences\nCite real numbers and outcomes",
        donts: "No buzzwords (synergy, leverage, unlock)\nDon't open with a question\nNo emoji",
      },
    },
    {
      id: "bold-creator",
      name: "Bold creator",
      blurb: "Punchy, opinionated, fun.",
      icon: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z"/></svg>',
      voice: {
        audience: "Creators, builders, and people who care about craft",
        tone: "punchy, opinionated, playful",
        readingLevel: "casual",
        emoji: "freely",
        dos: "Take a real position\nUse line breaks for rhythm\nEnd on a hook or a callback",
        donts: "No hedging or 'in my humble opinion'\nDon't bury the point\nAvoid cliches",
      },
    },
    {
      id: "minimal-tech",
      name: "Minimal tech",
      blurb: "Calm, precise, low ego.",
      icon: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="8 6 2 12 8 18"/><polyline points="16 6 22 12 16 18"/></svg>',
      voice: {
        audience: "Engineers and product builders",
        tone: "calm, precise, understated",
        readingLevel: "technical",
        emoji: "none",
        dos: "State the change in one line\nLink to the source of truth\nLet the work speak",
        donts: "No marketing adjectives\nNo emoji\nNo exclamation points",
      },
    },
  ];

  // ---------- Storage helpers ----------------------------------------------
  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); return true; }
      catch { return false; }
    },
    remove(key) { try { localStorage.removeItem(key); } catch {} },
  };

  // =========================================================================
  // Brand state — the single source of truth for which brand is active.
  // =========================================================================
  const TABS = ["dashboard", "voice", "compose", "settings"];

  const Brands = {
    state: { brands: {}, currentBrandId: null },

    load() {
      const raw = store.get(KEYS.brands, null);
      if (raw && raw.brands) {
        this.state = raw;
      } else {
        // Migrate the v1 single-brand voice if present so a returning user
        // doesn't lose their setup.
        const legacy = store.get(KEYS.legacyVoice, null);
        if (legacy && (legacy.brandName || legacy.tone || legacy.dos)) {
          const id = newId();
          this.state.brands[id] = {
            id,
            name: legacy.brandName || "My brand",
            createdAt: Date.now(),
            voice: { ...emptyVoice(), ...legacy },
            stats: {},
          };
          this.state.currentBrandId = id;
          this.persist();
          store.remove(KEYS.legacyVoice);
        }
      }
    },

    persist() {
      store.set(KEYS.brands, this.state);
    },

    list() {
      return Object.values(this.state.brands).sort((a, b) => a.createdAt - b.createdAt);
    },

    current() {
      return this.state.brands[this.state.currentBrandId] || null;
    },

    setCurrent(id) {
      if (!this.state.brands[id]) return;
      this.state.currentBrandId = id;
      this.persist();
    },

    create(name) {
      const id = newId();
      this.state.brands[id] = {
        id,
        name: name.trim() || "Untitled brand",
        createdAt: Date.now(),
        voice: { ...emptyVoice(), brandName: name.trim() },
        stats: {},
      };
      this.state.currentBrandId = id;
      this.persist();
      return this.state.brands[id];
    },

    delete(id) {
      delete this.state.brands[id];
      if (this.state.currentBrandId === id) {
        const next = Object.keys(this.state.brands)[0] || null;
        this.state.currentBrandId = next;
      }
      this.persist();
    },

    saveVoice(id, voice) {
      if (!this.state.brands[id]) return;
      this.state.brands[id].voice = { ...this.state.brands[id].voice, ...voice };
      // Keep the brand's display name in sync with the voice form's brand name.
      if (voice.brandName && voice.brandName.trim()) {
        this.state.brands[id].name = voice.brandName.trim();
      }
      this.persist();
    },

    saveStats(id, platform, stats) {
      if (!this.state.brands[id]) return;
      this.state.brands[id].stats = this.state.brands[id].stats || {};
      this.state.brands[id].stats[platform] = { ...stats, updatedAt: Date.now() };
      this.persist();
    },

    clearStats(id, platform) {
      if (!this.state.brands[id]) return;
      if (this.state.brands[id].stats) delete this.state.brands[id].stats[platform];
      this.persist();
    },
  };

  function emptyVoice() {
    return {
      brandName: "", brandDesc: "", audience: "", tone: "",
      readingLevel: "professional", emoji: "sparing",
      dos: "", donts: "", sample: "", signoff: "",
    };
  }

  function newId() {
    return "br_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }

  // =========================================================================
  // Top-level shell — empty state vs app, current tab.
  // =========================================================================
  const Shell = {
    activeTab: "dashboard",

    refresh() {
      const brand = Brands.current();
      const empty = document.getElementById("empty-state");
      const headerControls = document.getElementById("header-controls");
      const panels = document.querySelectorAll(".panel");

      if (!brand) {
        empty.hidden = false;
        headerControls.hidden = true;
        panels.forEach(p => { p.hidden = true; p.dataset.active = "false"; });
        return;
      }

      empty.hidden = true;
      headerControls.hidden = false;
      this.renderSwitcher();
      this.activate(this.activeTab);
      Dashboard.render();
      Voice.loadFromBrand();
    },

    activate(name) {
      if (!TABS.includes(name)) name = "dashboard";
      this.activeTab = name;
      const tabs   = document.querySelectorAll(".tab");
      const panels = document.querySelectorAll(".panel");
      tabs.forEach(t => t.setAttribute("aria-selected", String(t.dataset.tab === name)));
      panels.forEach(p => {
        const on = p.dataset.panel === name;
        p.dataset.active = String(on);
        p.hidden = !on;
      });
      if (history.replaceState) history.replaceState(null, "", "#" + name);
    },

    renderSwitcher() {
      const brand = Brands.current();
      const nameEl = document.getElementById("brand-switcher-name");
      const avatarEl = document.getElementById("brand-switcher-avatar");
      const list = document.getElementById("brand-switcher-list");
      if (!brand) return;
      nameEl.textContent = brand.name;
      avatarEl.textContent = (brand.name || "B").trim().charAt(0).toUpperCase();

      list.innerHTML = "";
      Brands.list().forEach(b => {
        const li = document.createElement("li");
        li.className = "brand-switcher-item";
        if (b.id === brand.id) li.dataset.current = "true";
        li.innerHTML = `
          <button type="button" class="brand-switcher-item-btn" data-brand="${b.id}">
            <span class="brand-switcher-item-avatar">${escapeHtml((b.name || "B").charAt(0).toUpperCase())}</span>
            <span class="brand-switcher-item-name">${escapeHtml(b.name)}</span>
            ${b.id === brand.id ? '<svg class="brand-switcher-item-check" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17 4 12"/></svg>' : ""}
          </button>
        `;
        li.querySelector("button").addEventListener("click", () => {
          Brands.setCurrent(b.id);
          this.refresh();
          document.getElementById("brand-switcher-menu").hidden = true;
          document.getElementById("brand-switcher-btn").setAttribute("aria-expanded", "false");
          if (b.id !== brand.id) toast(`Switched to ${b.name}.`, "success");
        });
        list.appendChild(li);
      });
    },

    initTabs() {
      document.querySelectorAll(".tab").forEach(t => {
        t.addEventListener("click", () => this.activate(t.dataset.tab));
      });
      const initial = (location.hash || "").replace("#", "");
      this.activeTab = TABS.includes(initial) ? initial : "dashboard";
    },

    initBrandSwitcher() {
      const btn = document.getElementById("brand-switcher-btn");
      const menu = document.getElementById("brand-switcher-menu");
      const addBtn = document.getElementById("brand-switcher-add");
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = !menu.hidden;
        menu.hidden = open;
        btn.setAttribute("aria-expanded", String(!open));
      });
      document.addEventListener("click", (e) => {
        if (!document.getElementById("brand-switcher").contains(e.target)) {
          menu.hidden = true;
          btn.setAttribute("aria-expanded", "false");
        }
      });
      addBtn.addEventListener("click", () => {
        menu.hidden = true;
        btn.setAttribute("aria-expanded", "false");
        Modal.open("add-brand-modal");
      });
    },
  };

  // =========================================================================
  // Modal helpers
  // =========================================================================
  const Modal = {
    open(id) {
      const m = document.getElementById(id);
      if (!m) return;
      m.hidden = false;
      m.setAttribute("aria-hidden", "false");
      const focusEl = m.querySelector("input, button");
      if (focusEl) setTimeout(() => focusEl.focus(), 30);
    },
    close(id) {
      const m = document.getElementById(id);
      if (!m) return;
      m.hidden = true;
      m.setAttribute("aria-hidden", "true");
    },
    init() {
      document.querySelectorAll("[data-modal-close]").forEach(el => {
        el.addEventListener("click", (e) => {
          const m = e.target.closest(".modal");
          if (m) this.close(m.id);
        });
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          document.querySelectorAll(".modal:not([hidden])").forEach(m => this.close(m.id));
        }
      });
    },
  };

  // =========================================================================
  // Dashboard
  // =========================================================================
  const Dashboard = {
    render() {
      const brand = Brands.current();
      if (!brand) return;

      document.getElementById("dashboard-brand-name").textContent = brand.name;
      document.getElementById("dashboard-brand-sub").textContent =
        brand.voice?.brandDesc?.trim()
          ? brand.voice.brandDesc
          : "Stats and quick links to every channel. Update each card with your latest numbers.";

      // Aggregate totals + per-metric maxes (the latter scale the per-card mini-bars).
      const stats = brand.stats || {};
      let totalFollowers = 0, totalViews = 0, totalEng = 0, channelCount = 0;
      let maxF = 0, maxV = 0, maxE = 0;
      PLATFORM_ORDER.forEach(id => {
        const s = stats[id] || {};
        const f = +s.followers || 0;
        const v = +s.views || 0;
        const e = +s.engagement || 0;
        totalFollowers += f;
        totalViews     += v;
        totalEng       += e;
        if (f || v || e || s.profileUrl || s.analyticsUrl) channelCount++;
        if (f > maxF) maxF = f;
        if (v > maxV) maxV = v;
        if (e > maxE) maxE = e;
      });

      document.getElementById("stat-total-followers").textContent  = formatNum(totalFollowers);
      document.getElementById("stat-total-views").textContent      = formatNum(totalViews);
      document.getElementById("stat-total-engagement").textContent = formatNum(totalEng);
      document.getElementById("stat-channel-count").textContent    = String(channelCount);

      this.renderStatSparks(stats, { maxF, maxV, maxE });
      this.renderMix(stats, totalFollowers);

      // Channel cards.
      const grid = document.getElementById("channel-grid");
      grid.innerHTML = "";
      PLATFORM_ORDER.forEach(id => {
        const p = PLATFORMS[id];
        const s = stats[id] || {};
        const f = +s.followers || 0;
        const v = +s.views || 0;
        const e = +s.engagement || 0;
        const analyticsUrl = (s.analyticsUrl && s.analyticsUrl.trim()) || p.analyticsUrl;
        const hasData = !!(f || v || e || s.profileUrl);

        // Engagement-rate chip: prefer engagement/views, fall back to engagement/followers.
        const denom = v > 0 ? v : f;
        const rate = denom > 0 ? (e / denom) * 100 : 0;
        const tier = rate >= 5 ? "high" : rate >= 1.5 ? "med" : "low";
        const sharePct = totalFollowers > 0 ? (f / totalFollowers) * 100 : 0;
        const showRate = e > 0 && denom > 0;

        const card = document.createElement("div");
        card.className = "channel-card";
        card.dataset.channel = id;
        card.innerHTML = `
          <div class="channel-card-head">
            <span class="channel-card-icon">${p.icon}</span>
            <div class="channel-card-meta">
              <span class="channel-card-name">${escapeHtml(p.name)}</span>
              <span class="channel-card-sub">${hasData ? `Updated ${timeAgo(s.updatedAt || Date.now())}` : "No stats yet"}</span>
            </div>
          </div>
          ${hasData ? `
            <div class="channel-card-extras">
              ${showRate ? `<span class="channel-card-rate" data-tier="${tier}" title="${v > 0 ? "Engagement / 30-day views" : "Engagement / followers"}">${rate.toFixed(rate >= 10 ? 0 : 1)}% engagement</span>` : `<span class="channel-card-rate" data-tier="low">No rate yet</span>`}
              ${sharePct > 0 ? `<span class="channel-card-share"><strong>${sharePct.toFixed(sharePct >= 10 ? 0 : 1)}%</strong> of followers</span>` : ""}
            </div>
          ` : ""}
          <div class="channel-card-stats">
            <div class="channel-stat">
              <span class="channel-stat-label">${escapeHtml(p.followersLabel)}</span>
              <span class="channel-stat-num">${formatNum(f)}</span>
              <div class="channel-stat-bar"><span style="width: ${pctOf(f, maxF)}%; background: var(${p.colorVar});"></span></div>
            </div>
            <div class="channel-stat">
              <span class="channel-stat-label">30-day views</span>
              <span class="channel-stat-num">${formatNum(v)}</span>
              <div class="channel-stat-bar"><span style="width: ${pctOf(v, maxV)}%; background: var(${p.colorVar}); opacity: 0.75;"></span></div>
            </div>
            <div class="channel-stat">
              <span class="channel-stat-label">Engagement</span>
              <span class="channel-stat-num">${formatNum(e)}</span>
              <div class="channel-stat-bar"><span style="width: ${pctOf(e, maxE)}%; background: var(${p.colorVar}); opacity: 0.55;"></span></div>
            </div>
          </div>
          <div class="channel-card-actions">
            <button type="button" class="btn btn-ghost btn-sm" data-action="edit">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4l11-11-4-4L4 16v4z"/><path d="M14 5l4 4"/></svg>
              ${hasData ? "Update stats" : "Add stats"}
            </button>
            ${analyticsUrl ? `
              <a class="btn btn-ghost btn-sm channel-link" href="${escapeAttr(safeUrl(analyticsUrl))}" target="_blank" rel="noopener noreferrer">
                Open analytics
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M9 7h8v8"/></svg>
              </a>
            ` : `<span class="channel-card-note">Add a custom analytics URL in stats.</span>`}
            ${s.profileUrl ? `
              <a class="btn btn-ghost btn-sm" href="${escapeAttr(safeUrl(s.profileUrl))}" target="_blank" rel="noopener noreferrer">
                Profile
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M9 7h8v8"/></svg>
              </a>
            ` : ""}
          </div>
        `;
        // Color the icon with the channel tint.
        const iconEl = card.querySelector(".channel-card-icon");
        iconEl.style.color = `var(${p.colorVar})`;
        // Edit button → stats modal.
        card.querySelector('[data-action="edit"]').addEventListener("click", () => {
          StatsForm.open(id);
        });
        grid.appendChild(card);
      });
    },

    // -- Stat-card sparks: per-channel mini bars scaled to the largest channel.
    renderStatSparks(stats, maxes) {
      const renderBars = (host, key, max, getVal) => {
        if (!host) return;
        if (!max) { host.innerHTML = ""; return; }
        host.innerHTML = PLATFORM_ORDER.map(id => {
          const v = getVal(stats[id] || {});
          const h = Math.max(8, Math.round((v / max) * 100));
          return `<i style="height: ${h}%"></i>`;
        }).join("");
      };
      renderBars(document.getElementById("stat-followers-spark"),  "f", maxes.maxF, s => +s.followers || 0);
      renderBars(document.getElementById("stat-views-spark"),      "v", maxes.maxV, s => +s.views     || 0);
      renderBars(document.getElementById("stat-engagement-spark"), "e", maxes.maxE, s => +s.engagement || 0);

      // Channels-tracked: dot row, lit if the channel has any data.
      const dotsHost = document.getElementById("stat-channels-spark");
      if (dotsHost) {
        dotsHost.innerHTML = PLATFORM_ORDER.map(id => {
          const s = stats[id] || {};
          const has = !!(s.followers || s.views || s.engagement || s.profileUrl || s.analyticsUrl);
          return `<i class="${has ? "on" : ""}"></i>`;
        }).join("");
      }
    },

    // -- Follower-mix card: stacked horizontal bar + legend.
    renderMix(stats, totalFollowers) {
      const card    = document.getElementById("mix-card");
      const bar     = document.getElementById("mix-bar");
      const legend  = document.getElementById("mix-legend");
      const topName = document.getElementById("mix-top-name");
      if (!card || !bar || !legend) return;

      // Build entries with followers > 0.
      const entries = PLATFORM_ORDER
        .map(id => ({ id, p: PLATFORMS[id], f: +(stats[id] && stats[id].followers) || 0 }))
        .filter(x => x.f > 0)
        .sort((a, b) => b.f - a.f);

      if (totalFollowers <= 0 || entries.length === 0) {
        card.hidden = true;
        return;
      }
      card.hidden = false;

      topName.textContent = entries[0].p.name;

      bar.innerHTML = entries.map(({ id, p, f }) => {
        const pct = (f / totalFollowers) * 100;
        return `<span class="mix-bar-seg" data-channel="${id}" title="${escapeAttr(p.name)} — ${formatNum(f)} (${pct.toFixed(1)}%)" style="width: ${pct}%; background: var(${p.colorVar});"></span>`;
      }).join("");

      legend.innerHTML = entries.map(({ id, p, f }) => {
        const pct = (f / totalFollowers) * 100;
        return `
          <li class="mix-legend-item">
            <span class="mix-legend-swatch" style="background: var(${p.colorVar});"></span>
            <span class="mix-legend-name">${escapeHtml(p.name)}</span>
            <span class="mix-legend-pct">${formatNum(f)} · ${pct.toFixed(1)}%</span>
          </li>
        `;
      }).join("");
    },

    init() {
      document.getElementById("dashboard-add-brand").addEventListener("click", () => {
        Modal.open("add-brand-modal");
      });
      document.getElementById("dashboard-delete-brand").addEventListener("click", () => {
        const brand = Brands.current();
        if (!brand) return;
        if (!confirm(`Delete "${brand.name}"? Voice and stats for this brand will be lost. This can't be undone.`)) return;
        Brands.delete(brand.id);
        Shell.refresh();
        toast("Brand deleted.", "success");
      });
    },
  };

  // =========================================================================
  // Stats edit form (modal)
  // =========================================================================
  const StatsForm = {
    open(platformId) {
      const brand = Brands.current();
      if (!brand) return;
      const p = PLATFORMS[platformId];
      if (!p) return;
      const s = (brand.stats && brand.stats[platformId]) || {};

      document.getElementById("stats-platform").value = platformId;
      document.getElementById("stats-modal-title").textContent = `${p.name} stats`;
      document.getElementById("stats-modal-sub").textContent = `For ${brand.name}.`;
      document.getElementById("stats-followers-label").textContent = p.followersLabel;
      const iconHost = document.getElementById("stats-modal-icon");
      iconHost.innerHTML = p.icon;
      iconHost.style.color = `var(${p.colorVar})`;

      document.getElementById("stats-followers").value  = s.followers  || "";
      document.getElementById("stats-views").value      = s.views      || "";
      document.getElementById("stats-engagement").value = s.engagement || "";
      document.getElementById("stats-profile").value    = s.profileUrl || "";
      document.getElementById("stats-analytics").value  = s.analyticsUrl || "";

      Modal.open("stats-modal");
    },

    init() {
      document.getElementById("stats-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const platformId = document.getElementById("stats-platform").value;
        const brand = Brands.current();
        if (!brand || !platformId) return;
        const stats = {
          followers:    +document.getElementById("stats-followers").value || 0,
          views:        +document.getElementById("stats-views").value     || 0,
          engagement:   +document.getElementById("stats-engagement").value || 0,
          profileUrl:   document.getElementById("stats-profile").value.trim(),
          analyticsUrl: document.getElementById("stats-analytics").value.trim(),
        };
        Brands.saveStats(brand.id, platformId, stats);
        Modal.close("stats-modal");
        Dashboard.render();
        toast(`Updated ${PLATFORMS[platformId].name} stats.`, "success");
      });

      document.getElementById("stats-clear").addEventListener("click", () => {
        const platformId = document.getElementById("stats-platform").value;
        const brand = Brands.current();
        if (!brand || !platformId) return;
        if (!confirm(`Clear ${PLATFORMS[platformId].name} stats for ${brand.name}?`)) return;
        Brands.clearStats(brand.id, platformId);
        Modal.close("stats-modal");
        Dashboard.render();
        toast("Stats cleared.", "info");
      });
    },
  };

  // =========================================================================
  // Add-brand modal
  // =========================================================================
  const AddBrand = {
    init() {
      document.getElementById("empty-add-brand").addEventListener("click", () => {
        Modal.open("add-brand-modal");
      });
      document.getElementById("add-brand-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const input = document.getElementById("add-brand-name");
        const name = input.value.trim();
        if (!name) {
          input.focus();
          return;
        }
        Brands.create(name);
        input.value = "";
        Modal.close("add-brand-modal");
        Shell.activeTab = "dashboard";
        Shell.refresh();
        toast(`Added "${name}". Set up the voice next.`, "success");
      });
    },
  };

  // =========================================================================
  // Brand Voice — form, presets, completion meter (per brand)
  // =========================================================================
  const Voice = {
    form: null, status: null, resetBtn: null,
    meterFill: null, meterValue: null, meterHint: null,
    presetGrid: null,

    init() {
      this.form     = document.getElementById("voice-form");
      this.status   = document.getElementById("voice-status");
      this.resetBtn = document.getElementById("voice-reset");
      this.meterFill  = document.getElementById("meter-fill");
      this.meterValue = document.getElementById("meter-value");
      this.meterHint  = document.getElementById("meter-hint");
      this.presetGrid = document.getElementById("preset-grid");

      // Render preset cards once.
      PRESETS.forEach(preset => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "preset";
        btn.dataset.preset = preset.id;
        btn.innerHTML = `
          <span class="preset-mark">${preset.icon}</span>
          <span class="preset-name">${preset.name}</span>
          <span class="preset-blurb">${preset.blurb}</span>
        `;
        btn.addEventListener("click", () => this.applyPreset(preset));
        this.presetGrid.appendChild(btn);
      });

      this.form.addEventListener("input", () => this.updateMeter());

      this.form.addEventListener("submit", (e) => {
        e.preventDefault();
        const brand = Brands.current();
        if (!brand) return;
        const data = {};
        VOICE_FIELDS.forEach(name => {
          const el = this.form.elements.namedItem(name);
          if (el) data[name] = el.value;
        });
        Brands.saveVoice(brand.id, data);
        Shell.renderSwitcher();
        Dashboard.render();
        setStatus(this.status, "Saved.", "success");
        toast("Brand voice saved.", "success");
      });

      this.resetBtn.addEventListener("click", () => {
        const brand = Brands.current();
        if (!brand) return;
        if (!confirm("Clear the voice fields for this brand? The brand itself will stay.")) return;
        VOICE_FIELDS.forEach(name => {
          const el = this.form.elements.namedItem(name);
          if (!el) return;
          if (el.tagName === "SELECT") el.selectedIndex = 0;
          else el.value = "";
        });
        Brands.saveVoice(brand.id, emptyVoice());
        this.updateMeter();
        setStatus(this.status, "Cleared.", "info");
        toast("Brand voice cleared.", "success");
      });
    },

    applyPreset(preset) {
      const currentName = this.form.elements.namedItem("brandName")?.value;
      Object.entries(preset.voice).forEach(([name, value]) => {
        const el = this.form.elements.namedItem(name);
        if (!el) return;
        if (name === "brandName" && currentName) return;
        el.value = value;
      });
      this.updateMeter();
      toast(`Applied "${preset.name}". Tweak as you like, then save.`, "success");
    },

    loadFromBrand() {
      const brand = Brands.current();
      if (!brand) return;
      const v = brand.voice || emptyVoice();
      VOICE_FIELDS.forEach(name => {
        const el = this.form.elements.namedItem(name);
        if (!el) return;
        el.value = v[name] != null ? v[name] : "";
      });
      this.updateMeter();
      setStatus(this.status, "");
    },

    updateMeter() {
      let filled = 0;
      METER_FIELDS.forEach(name => {
        const el = this.form.elements.namedItem(name);
        if (el && el.value && el.value.trim()) filled++;
      });
      const pct = Math.round((filled / METER_FIELDS.length) * 100);
      this.meterFill.style.width = pct + "%";
      this.meterValue.textContent = pct + "%";
      this.meterHint.textContent = this.nextHint(filled);
    },

    nextHint(filled) {
      if (filled === 0) return "Add a brand name to get started.";
      if (filled < 3)   return "Keep going — every field sharpens the voice.";
      if (filled < 5)   return "Looking good. A sample post helps the AI most.";
      if (filled < METER_FIELDS.length) return "Almost there. Fill the rest for the best results.";
      return "Voice is fully defined. Head to Compose.";
    },
  };

  // =========================================================================
  // Compose — platform picker, run, copy, char counter, history
  // =========================================================================
  const Compose = {
    currentPlatform: "linkedin",
    lastOutput: "",
    el: {},

    init() {
      this.el = {
        platformGrid: document.getElementById("platform-grid"),
        platformLabel: document.getElementById("compose-platform-label"),
        draft: document.getElementById("compose-draft"),
        runBtn: document.getElementById("compose-run"),
        clearBtn: document.getElementById("compose-clear"),
        output: document.getElementById("compose-output"),
        copyBtn: document.getElementById("compose-copy"),
        status: document.getElementById("compose-status"),
        copyStatus: document.getElementById("copy-status"),
        counter: document.getElementById("char-counter"),
        counterNum: document.getElementById("char-counter-num"),
        counterOf: document.getElementById("char-counter-of"),
        historyCard: document.getElementById("history-card"),
        historyList: document.getElementById("history-list"),
        historyClear: document.getElementById("history-clear"),
      };

      this.renderPlatforms();

      this.currentPlatform = store.get(KEYS.platform, "linkedin");
      if (!PLATFORMS[this.currentPlatform]) this.currentPlatform = "linkedin";
      this.selectPlatform(this.currentPlatform);

      this.el.runBtn.addEventListener("click", () => this.run());
      this.el.clearBtn.addEventListener("click", () => {
        this.el.draft.value = "";
        this.clearOutput();
        setStatus(this.el.status, "");
      });
      this.el.copyBtn.addEventListener("click", () => this.copy());

      this.el.historyClear.addEventListener("click", () => {
        if (!confirm("Clear all recent rewrites?")) return;
        store.remove(KEYS.history);
        this.renderHistory();
        toast("History cleared.", "success");
      });
      this.renderHistory();
    },

    renderPlatforms() {
      const grid = this.el.platformGrid;
      grid.innerHTML = "";
      PLATFORM_ORDER.forEach(id => {
        const p = PLATFORMS[id];
        const limitText = p.limit.hard >= 5000 ? "long-form" : `~${p.limit.hard} chars`;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "platform";
        btn.setAttribute("role", "radio");
        btn.setAttribute("aria-checked", "false");
        btn.dataset.platform = id;
        btn.innerHTML = `
          <span class="platform-icon">${p.icon}</span>
          <span class="platform-name">${escapeHtml(p.name)}</span>
          <span class="platform-limit">${limitText}</span>
        `;
        btn.addEventListener("click", () => this.selectPlatform(id));
        grid.appendChild(btn);
      });
    },

    selectPlatform(id) {
      if (!PLATFORMS[id]) return;
      this.currentPlatform = id;
      store.set(KEYS.platform, id);
      const p = PLATFORMS[id];
      this.el.platformGrid.querySelectorAll(".platform").forEach(b => {
        b.setAttribute("aria-checked", String(b.dataset.platform === id));
      });
      this.el.platformLabel.textContent = `For ${p.name}`;
      this.el.counterOf.textContent = p.counter;
      this.updateCounter();
    },

    updateCounter() {
      const n = this.lastOutput.length;
      this.el.counterNum.textContent = String(n);
      const { soft, hard } = PLATFORMS[this.currentPlatform].limit;
      let state = "idle";
      if (n > hard) state = "error";
      else if (n > soft) state = "warn";
      this.el.counter.dataset.state = state;
    },

    setBusy(busy) {
      const def = this.el.runBtn.querySelector(".btn-label-default");
      const load = this.el.runBtn.querySelector(".btn-label-loading");
      this.el.runBtn.disabled = busy;
      def.hidden = busy;
      load.hidden = !busy;
    },

    renderOutput({ text, stub }) {
      this.lastOutput = text || "";
      this.el.output.innerHTML = "";
      this.el.output.dataset.empty = "false";
      this.el.output.dataset.stub  = stub ? "true" : "false";

      if (stub) {
        const banner = document.createElement("span");
        banner.className = "output-stub-banner";
        banner.textContent = "Preview mode — no API key";
        this.el.output.appendChild(banner);
      }
      const body = document.createElement("div");
      body.textContent = text;
      this.el.output.appendChild(body);

      this.el.copyBtn.disabled = false;
      this.el.copyBtn.dataset.text = text;
      this.updateCounter();
    },

    clearOutput() {
      this.lastOutput = "";
      this.el.output.innerHTML = '';
      const empty = document.createElement("div");
      empty.className = "output-empty";
      empty.innerHTML = `
        <svg viewBox="0 0 64 64" width="56" height="56" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="10" y="14" width="44" height="36" rx="4"/>
          <path d="M16 24h32M16 32h32M16 40h20"/>
        </svg>
        <p>Your rewritten post will appear here.</p>`;
      this.el.output.appendChild(empty);
      this.el.output.dataset.empty = "true";
      this.el.output.dataset.stub = "false";
      this.el.copyBtn.disabled = true;
      delete this.el.copyBtn.dataset.text;
      this.updateCounter();
    },

    async run() {
      const text = this.el.draft.value.trim();
      if (!text) {
        setStatus(this.el.status, "Add a draft first.", "error");
        return;
      }
      const brand = Brands.current();
      if (!brand) {
        setStatus(this.el.status, "Add a brand first.", "error");
        return;
      }
      setStatus(this.el.status, "");
      this.setBusy(true);
      try {
        const settings = store.get(KEYS.settings, {});
        const result = await window.BrandAI.rewrite({
          draft: text,
          platform: this.currentPlatform,
          voice: brand.voice,
          settings,
        });
        if (result.ok) {
          this.renderOutput({ text: result.text, stub: !!result.stub });
          setStatus(this.el.status, result.stub ? "Preview returned (no API key set)." : "Done.", result.stub ? "info" : "success");
          if (!result.stub) this.saveHistory({ platform: this.currentPlatform, text: result.text });
        } else {
          setStatus(this.el.status, result.error || "Rewrite failed.", "error");
          toast(result.error || "Rewrite failed.", "error");
        }
      } finally {
        this.setBusy(false);
      }
    },

    async copy() {
      const text = this.el.copyBtn.dataset.text || "";
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        setStatus(this.el.copyStatus, "Copied.", "success");
        setTimeout(() => setStatus(this.el.copyStatus, ""), 2000);
      } catch {
        setStatus(this.el.copyStatus, "Copy blocked by your browser.", "error");
      }
    },

    loadHistory() { return store.get(KEYS.history, []); },

    saveHistory(entry) {
      const list = this.loadHistory();
      list.unshift({ ...entry, at: Date.now() });
      store.set(KEYS.history, list.slice(0, 5));
      this.renderHistory();
    },

    renderHistory() {
      const list = this.loadHistory();
      if (!list.length) { this.el.historyCard.hidden = true; return; }
      this.el.historyCard.hidden = false;
      this.el.historyList.innerHTML = "";
      list.forEach((entry) => {
        const p = PLATFORMS[entry.platform] || PLATFORMS.linkedin;
        const li = document.createElement("li");
        li.className = "history-item";
        const preview = entry.text.replace(/\s+/g, " ").slice(0, 120);
        li.innerHTML = `
          <span class="history-platform">${p.icon}</span>
          <span class="history-text" title="${escapeAttr(entry.text)}">${escapeHtml(preview)}${entry.text.length > 120 ? "…" : ""}</span>
          <span class="history-meta">${timeAgo(entry.at)}</span>
        `;
        li.querySelector(".history-platform").style.color = `var(${p.colorVar})`;
        li.addEventListener("click", () => {
          this.renderOutput({ text: entry.text, stub: false });
          this.selectPlatform(entry.platform);
          setStatus(this.el.status, "Restored from history.", "info");
        });
        this.el.historyList.appendChild(li);
      });
    },
  };

  // =========================================================================
  // Settings — provider cards, model list, key, test
  // =========================================================================
  const Settings = {
    currentProvider: "anthropic",

    init() {
      const form     = document.getElementById("settings-form");
      const status   = document.getElementById("settings-status");
      const providerBtns = document.querySelectorAll(".provider");
      const model    = document.getElementById("settings-model");
      const key      = document.getElementById("settings-key");
      const keyToggle= document.getElementById("settings-key-toggle");
      const testBtn  = document.getElementById("settings-test");
      const clearBtn = document.getElementById("settings-clear");

      const repopulateModels = (providerId, preferred) => {
        const list = (window.BrandAI?.MODELS?.[providerId]) || [];
        model.innerHTML = "";
        list.forEach(m => {
          const opt = document.createElement("option");
          opt.value = m.id;
          opt.textContent = m.label;
          model.appendChild(opt);
        });
        if (preferred && list.some(m => m.id === preferred)) model.value = preferred;
      };

      const selectProvider = (id, preferredModel) => {
        this.currentProvider = id;
        providerBtns.forEach(b => b.setAttribute("aria-checked", String(b.dataset.provider === id)));
        repopulateModels(id, preferredModel);
      };

      providerBtns.forEach(b => {
        b.addEventListener("click", () => selectProvider(b.dataset.provider));
      });

      const saved = store.get(KEYS.settings, {});
      selectProvider(saved.provider || "anthropic", saved.model);
      if (saved.apiKey) key.value = saved.apiKey;

      keyToggle.addEventListener("click", () => {
        const showing = key.type === "text";
        key.type = showing ? "password" : "text";
        keyToggle.setAttribute("aria-pressed", String(!showing));
        keyToggle.setAttribute("aria-label", showing ? "Show key" : "Hide key");
      });

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const data = { provider: this.currentProvider, model: model.value, apiKey: key.value.trim() };
        const ok = store.set(KEYS.settings, data);
        setStatus(status, ok ? "Saved." : "Couldn't save — your browser is blocking storage.", ok ? "success" : "error");
        toast(ok ? "Settings saved." : "Save failed.", ok ? "success" : "error");
      });

      testBtn.addEventListener("click", async () => {
        setStatus(status, "Testing…", "info");
        const settings = { provider: this.currentProvider, model: model.value, apiKey: key.value.trim() };
        const result = await window.BrandAI.testConnection(settings);
        if (result.ok) {
          setStatus(status, "Connection works.", "success");
          toast("Connection works.", "success");
        } else {
          setStatus(status, result.error || "Test failed.", "error");
          toast(result.error || "Test failed.", "error");
        }
      });

      clearBtn.addEventListener("click", () => {
        key.value = "";
        store.set(KEYS.settings, { provider: this.currentProvider, model: model.value, apiKey: "" });
        setStatus(status, "Key cleared.", "info");
        toast("API key cleared from this browser.", "success");
      });
    },
  };

  // =========================================================================
  // Helpers
  // =========================================================================
  function setStatus(el, msg, state) {
    if (!el) return;
    el.textContent = msg || "";
    if (state) el.dataset.state = state;
    else delete el.dataset.state;
  }

  function toast(msg, kind) {
    const host = document.getElementById("toast-host");
    if (!host) return;
    const el = document.createElement("div");
    el.className = "toast";
    if (kind) el.dataset.kind = kind;
    el.textContent = msg;
    host.appendChild(el);
    setTimeout(() => {
      el.style.transition = "opacity 200ms";
      el.style.opacity = "0";
      setTimeout(() => el.remove(), 220);
    }, 2600);
  }

  function timeAgo(ts) {
    if (!ts) return "just now";
    const s = Math.max(1, Math.floor((Date.now() - ts) / 1000));
    if (s < 60)    return s + "s ago";
    if (s < 3600)  return Math.floor(s / 60) + "m ago";
    if (s < 86400) return Math.floor(s / 3600) + "h ago";
    return Math.floor(s / 86400) + "d ago";
  }

  function formatNum(n) {
    if (!Number.isFinite(n) || n === 0) return "0";
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1) + "M";
    if (n >= 1_000)     return (n / 1_000).toFixed(n >= 10_000 ? 0 : 1) + "K";
    return String(Math.round(n));
  }

  function pctOf(value, max) {
    if (!max || !Number.isFinite(value) || value <= 0) return 0;
    return Math.min(100, (value / max) * 100);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }
  function escapeAttr(s) { return escapeHtml(s); }
  function safeUrl(s) { return typeof s === "string" && /^https?:\/\//i.test(s) ? s : ""; }

  // =========================================================================
  // Boot
  // =========================================================================
  function initThemeToggle() {
    const btn = document.getElementById("theme-toggle");
    if (!btn) return;
    const root = document.documentElement;
    const apply = (t) => {
      root.setAttribute("data-theme", t);
      btn.setAttribute("aria-pressed", String(t === "dark"));
      btn.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode");
    };
    apply(root.getAttribute("data-theme") === "dark" ? "dark" : "light");
    btn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      apply(next);
      try { localStorage.setItem("bb.theme", next); } catch (_) {}
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    Brands.load();
    Modal.init();
    AddBrand.init();
    Shell.initTabs();
    Shell.initBrandSwitcher();
    Dashboard.init();
    StatsForm.init();
    Voice.init();
    Compose.init();
    Settings.init();
    initThemeToggle();
    Shell.refresh();
  });
})();
