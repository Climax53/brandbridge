/* =========================================================================
   BrandBridge — AI integration layer
   Bring-your-own-key. The user pastes an OpenAI or Anthropic key in Settings;
   it lives in localStorage and is sent direct from the browser to the
   provider. No BrandBridge server is in the loop.

   Public API:
     BrandAI.MODELS                              -> { openai: [...], anthropic: [...] }
     BrandAI.rewrite({ draft, platform, voice, settings }) -> Promise<{ ok, text, stub?, error? }>
     BrandAI.testConnection(settings)            -> Promise<{ ok, error? }>
   ========================================================================= */

(function (root) {
  "use strict";

  // ----- Models we expose in the Settings dropdown ---------------------------
  // Defaults are the latest as of this build. Update as new versions ship.
  const MODELS = {
    anthropic: [
      { id: "claude-opus-4-7",          label: "Claude Opus 4.7 — most capable" },
      { id: "claude-sonnet-4-6",        label: "Claude Sonnet 4.6 — balanced" },
      { id: "claude-haiku-4-5-20251001", label: "Claude Haiku 4.5 — fastest / cheapest" },
    ],
    openai: [
      { id: "gpt-4o",      label: "GPT-4o — most capable" },
      { id: "gpt-4o-mini", label: "GPT-4o mini — fastest / cheapest" },
    ],
  };

  // ----- Platform constraints fed into the system prompt --------------------
  const PLATFORM_BRIEFS = {
    linkedin: {
      name: "LinkedIn",
      limit: "Up to ~3000 characters; most posts do best between 150 and 600 words.",
      style: "Professional but human. Short paragraphs (1-2 lines). A clear hook in the first line. Light hashtag use (3-5 max, at the end). No emoji walls.",
    },
    instagram: {
      name: "Instagram",
      limit: "Up to ~2200 characters.",
      style: "Conversational and visual. The first line is the hook. Hashtags clustered at the end (5-15). Line breaks between thoughts.",
    },
    facebook: {
      name: "Facebook",
      limit: "Effectively unlimited, but shorter posts (40-80 words) get the most engagement.",
      style: "Plain, friendly, conversational. Hashtags optional and sparse. Avoid jargon.",
    },
    x: {
      name: "X (Twitter)",
      limit: "Hard limit of 280 characters. Output MUST fit in 280 characters total, including any hashtags.",
      style: "Terse, punchy, one idea. No fluff. Hashtags only if they earn their characters.",
    },
    tiktok: {
      name: "TikTok",
      limit: "Up to 2200 characters in the caption, but the first 90 are what people see before tapping more.",
      style: "Caption for a short video. Front-load the hook. Conversational, sometimes playful. 3-5 hashtags including one or two trending or niche tags. Plain text — no markdown.",
    },
    bluesky: {
      name: "Bluesky",
      limit: "Hard limit of 300 characters per post. Output MUST fit in 300 characters total.",
      style: "Casual, slightly geeky, conversational. One clear thought. Skip hashtags unless they're functional. Threads are fine but each post must stand alone.",
    },
    truthsocial: {
      name: "Truth Social",
      limit: "Up to 500 characters per truth.",
      style: "Punchy and direct. Plain language, conversational, often opinionated. Short sentences. Hashtags optional and sparse — one or two at most.",
    },
    reddit: {
      name: "Reddit",
      limit: "Up to ~40,000 characters in a self-post body. Most engagement happens at 100-500 words.",
      style: "Long-form is welcome. Lead with context, then the point. Plain text or light markdown (paragraphs, *italics*, bullet lists). NO marketing-speak — Reddit punishes it. No hashtags. Sound like a human in the subreddit.",
    },
    snapchat: {
      name: "Snapchat",
      limit: "Practical limit ~250 characters for a Spotlight or Story caption; on-image text should stay under 80 characters.",
      style: "Ultra-short, casual, in-the-moment. Plain language. Emoji are part of the voice. Skip hashtags unless absolutely needed.",
    },
    email: {
      name: "Email campaign",
      limit: "Body length is flexible; aim for 50-200 words for a marketing email. Subject line should be 30-60 characters.",
      style: "Output as: SUBJECT: <line>\\n\\n<body>. Body is conversational, scannable, with short paragraphs. End with a single clear call to action. No emoji in the subject unless the brand voice calls for it.",
    },
  };

  // ----- Build the system prompt from the brand voice form ------------------
  function buildSystemPrompt(voice, platform) {
    const v = voice || {};
    const p = PLATFORM_BRIEFS[platform] || PLATFORM_BRIEFS.linkedin;
    const lines = [];

    lines.push("You are the brand voice editor for a social media team. Your job is to rewrite a draft post so it sounds like the brand, fits the platform, and preserves the writer's intent.");
    lines.push("");
    lines.push("=== BRAND VOICE ===");
    if (v.brandName) lines.push(`Brand: ${v.brandName}`);
    if (v.brandDesc) lines.push(`What the brand does: ${v.brandDesc}`);
    if (v.audience)  lines.push(`Audience: ${v.audience}`);
    if (v.tone)      lines.push(`Tone: ${v.tone}`);
    if (v.readingLevel) {
      const rl = {
        casual: "Casual — like talking to a friend.",
        professional: "Professional — clear and polished, but not stiff.",
        technical: "Technical — written for an expert audience; precise terminology is fine.",
      }[v.readingLevel] || v.readingLevel;
      lines.push(`Reading level: ${rl}`);
    }
    if (v.emoji) {
      const em = {
        none: "Do not use emoji.",
        sparing: "Use emoji sparingly — only when one adds real meaning.",
        freely: "Emoji are part of the voice; use them where they fit.",
      }[v.emoji] || v.emoji;
      lines.push(`Emoji: ${em}`);
    }
    if (v.dos)    lines.push(`Always:\n${v.dos.split(/\r?\n/).filter(Boolean).map(s => "  - " + s.trim()).join("\n")}`);
    if (v.donts)  lines.push(`Never:\n${v.donts.split(/\r?\n/).filter(Boolean).map(s => "  - " + s.trim()).join("\n")}`);
    if (v.signoff) lines.push(`Sign-off / hashtag rules: ${v.signoff}`);
    if (v.sample) {
      lines.push("");
      lines.push("=== REFERENCE POST (already on-brand) ===");
      lines.push(v.sample.trim());
    }

    lines.push("");
    lines.push(`=== PLATFORM: ${p.name} ===`);
    lines.push(`Length: ${p.limit}`);
    lines.push(`Style: ${p.style}`);

    lines.push("");
    lines.push("=== OUTPUT RULES ===");
    lines.push("- Output ONLY the rewritten post. No preamble, no explanation, no markdown fences.");
    lines.push("- Preserve the writer's core message and any concrete facts they included.");
    lines.push("- If the draft is missing something the post needs (a hook, a close, a CTA), add it in the brand voice.");
    lines.push("- Do not invent statistics, customer names, or quotes that aren't in the draft.");

    return lines.join("\n");
  }

  // ----- Provider clients ---------------------------------------------------
  async function callAnthropic({ apiKey, model, system, user }) {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        // Required when calling the API directly from a browser:
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model,
        max_tokens: 1024,
        system,
        messages: [{ role: "user", content: user }],
      }),
    });

    if (!res.ok) {
      const err = await safeJson(res);
      throw new Error(err?.error?.message || `Anthropic returned ${res.status}`);
    }
    const data = await res.json();
    const text = (data.content || []).map(b => b.text || "").join("").trim();
    if (!text) throw new Error("Anthropic returned an empty response.");
    return text;
  }

  async function callOpenAI({ apiKey, model, system, user }) {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.6,
        messages: [
          { role: "system", content: system },
          { role: "user",   content: user },
        ],
      }),
    });

    if (!res.ok) {
      const err = await safeJson(res);
      throw new Error(err?.error?.message || `OpenAI returned ${res.status}`);
    }
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("OpenAI returned an empty response.");
    return text;
  }

  async function safeJson(res) {
    try { return await res.json(); } catch { return null; }
  }

  // ----- Stub used when no API key is configured ----------------------------
  // Lets the entry-level user click through Compose and see how the UI flows
  // before they (or an admin) pastes a real key.
  function stubRewrite({ draft, platform, voice }) {
    const tone = (voice?.tone || "on-brand").trim();
    const brand = (voice?.brandName || "Your brand").trim();
    const p = PLATFORM_BRIEFS[platform] || PLATFORM_BRIEFS.linkedin;
    const summary = draft.trim().split(/\s+/).slice(0, 24).join(" ");
    return [
      `[Preview only — no API key configured. Add one in Settings to get a real rewrite.]`,
      ``,
      `${brand} would say this in a ${tone} voice for ${p.name}:`,
      ``,
      summary + (draft.trim().split(/\s+/).length > 24 ? "…" : ""),
    ].join("\n");
  }

  // ----- Public: rewrite ----------------------------------------------------
  async function rewrite({ draft, platform, voice, settings }) {
    if (!draft || !draft.trim()) {
      return { ok: false, error: "Add a draft to rewrite." };
    }

    const provider = settings?.provider;
    const apiKey   = settings?.apiKey;
    const model    = settings?.model;

    if (!provider || !apiKey || !model) {
      return {
        ok: true,
        stub: true,
        text: stubRewrite({ draft, platform, voice }),
      };
    }

    const system = buildSystemPrompt(voice, platform);
    const user   = `Rewrite this draft for ${PLATFORM_BRIEFS[platform]?.name || platform}:\n\n${draft.trim()}`;

    try {
      let text;
      if (provider === "anthropic") {
        text = await callAnthropic({ apiKey, model, system, user });
      } else if (provider === "openai") {
        text = await callOpenAI({ apiKey, model, system, user });
      } else {
        return { ok: false, error: `Unknown provider: ${provider}` };
      }
      return { ok: true, text };
    } catch (e) {
      return { ok: false, error: e.message || String(e) };
    }
  }

  // ----- Public: test connection -------------------------------------------
  // Sends a tiny "say OK" prompt so the user can verify their key works.
  async function testConnection(settings) {
    const { provider, apiKey, model } = settings || {};
    if (!provider || !apiKey || !model) {
      return { ok: false, error: "Provider, model, and API key are all required." };
    }
    try {
      const system = "Reply with the single word: OK";
      const user   = "Ping.";
      if (provider === "anthropic") {
        await callAnthropic({ apiKey, model, system, user });
      } else if (provider === "openai") {
        await callOpenAI({ apiKey, model, system, user });
      } else {
        return { ok: false, error: `Unknown provider: ${provider}` };
      }
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e.message || String(e) };
    }
  }

  root.BrandAI = { MODELS, rewrite, testConnection };
})(window);
