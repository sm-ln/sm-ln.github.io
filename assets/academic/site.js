(() => {
  "use strict";
  const root = document.documentElement;
  const $ = (selector) => document.querySelector(selector);
  let theme = "dark";
  try {
    theme = localStorage.getItem("academic-theme") || theme;
  } catch {}
  root.dataset.theme = theme;

  // This is a display check on static Pages. The shimin.ca proxy can also
  // reject the request at the edge, before returning HTML or any media.
  const regions = new Set(
    "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(
      " "
    )
  );
  const edge = ["www.shimin.ca", "shimin.ca"].includes(location.hostname);

  async function lookupRegion() {
    const services = edge ? ["/_region"] : ["https://api.country.is/", "https://get.geojs.io/v1/ip/country.json"];
    for (const endpoint of services) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3200);
      try {
        const response = await fetch(endpoint, {
          credentials: "omit",
          cache: "no-store",
          referrerPolicy: "no-referrer",
          redirect: "error",
          signal: controller.signal,
        });
        if (edge && response.status === 403) return "CN";
        if (!response.ok) continue;
        const data = await response.json();
        if (data.error || typeof data.country !== "string") continue;
        const code = data.country.trim().toUpperCase();
        if (regions.has(code)) return code;
      } catch {
        // A network error or malformed response is never permission to show content.
      } finally {
        clearTimeout(timeout);
      }
    }
    return null;
  }

  async function start() {
    const view = $("#site-view");
    const access = $("#access");
    // Do not mix a cached layout with a different generation of the access script.
    if (!view || !access) {
      document.body.replaceChildren("Please refresh this page to verify access.");
      return;
    }
    const code = await lookupRegion().catch(() => null);
    if (code === "CN") {
      view.remove();
      document.title = "404 Not Found";
      access.classList.add("denied");
      access.textContent = document.title;
      return;
    }
    if (!code) {
      view.remove();
      $("#access-message").textContent = "We couldn’t verify your region. Please try again.";
      $("#retry").hidden = false;
      return;
    }

    // Keep markup and media inert until a non-mainland region has been confirmed.
    // Import the inert template into the active document so media can select its source.
    document.body.replaceChildren(document.importNode(view.content, true));
    init();
    setupAnalytics(code);
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    window.addEventListener("pagehide", (event) => {
      if (event.persisted) document.body.hidden = true;
    });
    window.addEventListener("pageshow", (event) => {
      if (event.persisted) location.reload();
    });
  }

  function setupAnalytics(country) {
    // Keep the original shimin.ca exclusion for the EEA, United Kingdom and Switzerland on every host.
    const excluded = "AT BE BG CH CY CZ DE DK EE ES FI FR GB GR HR HU IE IS IT LI LT LU LV MT NL NO PL PT RO SE SI SK AX GF GP MQ RE YT MF".split(
      " "
    );
    if (excluded.includes(country)) return;
    const privacy = $("#privacy");
    if (!privacy || location.protocol !== "https:" || window.self !== window.top) return;
    const tokens = privacy.dataset;
    const token = {
      "sm-ln.github.io": tokens.pages,
      "shimin.ca": tokens.domain,
      "www.shimin.ca": tokens.www || tokens.domain,
    }[location.hostname];
    if (!/^[a-f0-9]{32}$/i.test(token || "")) return;
    if (navigator.globalPrivacyControl || navigator.doNotTrack === "1" || window.doNotTrack === "1") return;
    // Limit reports to known content paths. Never start a beacon on a search URL or an error page.
    if (!/^\/(?:publications\/|people\/|teaching\/|datasets\/|videos\/)?$/.test(location.pathname) || location.search) return;
    privacy.querySelector("summary").textContent = "Privacy & cookie-free analytics";
    $("#analytics-notice").hidden = false;
    if ($("script[data-cf-beacon]")) return;
    const beacon = document.createElement("script");
    beacon.type = "module";
    beacon.src = "https://static.cloudflareinsights.com/beacon.min.js";
    beacon.async = true;
    beacon.referrerPolicy = "no-referrer";
    // Use the existing Cloudflare zone's snippet settings for same-origin reporting on shimin.ca.
    // The GitHub Pages hostname uses its separate, non-proxied snippet.
    const config = edge ? { version: "2024.11.0", token, r: 1, spa: false } : { token, spa: false };
    beacon.setAttribute("data-cf-beacon", JSON.stringify(config));
    document.head.append(beacon);
  }

  function initEmbodiedField(hero) {
    const canvas = $("#embodied-field");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let visible = true;
    let rafId = 0;
    let tick = 0;
    const pointer = { x: 0, y: 0, active: false };

    const agents = [];
    const COUNT = 22;
    const COLS = 48;
    const ROWS = 20;
    const MASK_W = 96;
    const MASK_H = 48;
    let darkMap = new Float32Array(MASK_W * MASK_H).fill(1);
    const sampleCanvas = document.createElement("canvas");
    sampleCanvas.width = MASK_W;
    sampleCanvas.height = MASK_H;
    const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });
    let terrain = [];

    // Tight per-scene keep-out ellipses [cx, cy, rx, ry] around vehicle hulls & focal subjects
    // so open dark sky pockets (including upper-center & upper-right) stay accessible to swarm robots.
    const KEEP_OUT = {
      embodied: [
        [0.85, 0.19, 0.11, 0.11],
        [0.615, 0.4, 0.105, 0.11],
        [0.84, 0.56, 0.135, 0.11],
        [0.64, 0.79, 0.145, 0.16],
        [0.9, 0.88, 0.13, 0.13],
      ],
      orbit: [
        [0.63, 0.38, 0.22, 0.21],
        [0.86, 0.18, 0.125, 0.13],
        [0.42, 0.68, 0.16, 0.14],
        [0.74, 0.82, 0.42, 0.3],
      ],
      aerial: [
        [0.66, 0.47, 0.24, 0.24],
        [0.78, 0.89, 0.3, 0.16],
      ],
      marine: [
        [0.68, 0.56, 0.23, 0.3],
        [0.86, 0.28, 0.16, 0.22],
      ],
      underwater: [
        [0.68, 0.56, 0.24, 0.31],
        [0.85, 0.24, 0.095, 0.085],
      ],
      mobile: [[0.69, 0.62, 0.28, 0.32]],
    };

    const SCENE_POS = {
      embodied: [0.62, 0.45],
      orbit: [0.52, 0.18],
      aerial: [0.52, 0.18],
      marine: [0.52, 0.18],
      underwater: [0.62, 0.52],
      mobile: [0.62, 0.52],
    };

    function getActiveSceneKey() {
      const active = hero.querySelector(".scene[data-active]");
      if (!active) return "embodied";
      for (const key of Object.keys(KEEP_OUT)) {
        if (active.classList.contains(key)) return key;
      }
      return "embodied";
    }

    function updateDarkMask() {
      const key = getActiveSceneKey();
      const raw = new Float32Array(MASK_W * MASK_H).fill(1);
      const activeImg = hero.querySelector(".scene[data-active] img");
      const panoramaEl = hero.querySelector(".panorama");
      const heroRect = hero.getBoundingClientRect();
      const panoRect = panoramaEl ? panoramaEl.getBoundingClientRect() : heroRect;
      const pTopFrac = heroRect.height > 0 ? Math.max(0, (panoRect.top - heroRect.top) / heroRect.height) : 0;
      const pHeightFrac = heroRect.height > 0 ? Math.min(1, panoRect.height / heroRect.height) : 1;
      const isStackedMobile = pTopFrac > 0.15;

      // Sample actual pixel luminance from the active hero artwork (same-origin) to detect dark regions.
      if (sampleCtx && activeImg && activeImg.complete && activeImg.naturalWidth > 0 && width > 0 && height > 0) {
        sampleCtx.fillStyle = "#020611";
        sampleCtx.fillRect(0, 0, MASK_W, MASK_H);
        const [ox, oy] = isStackedMobile ? [0.72, 0.48] : SCENE_POS[key] || [0.52, 0.18];
        const iw = activeImg.naturalWidth;
        const ih = activeImg.naturalHeight;
        const targetH = Math.max(1, MASK_H * pHeightFrac);
        const targetTop = MASK_H * pTopFrac;
        const scale = Math.max(MASK_W / iw, targetH / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = (MASK_W - dw) * ox;
        const dy = targetTop + (targetH - dh) * oy;
        try {
          sampleCtx.save();
          sampleCtx.beginPath();
          sampleCtx.rect(0, targetTop, MASK_W, targetH);
          sampleCtx.clip();
          sampleCtx.drawImage(activeImg, dx, dy, dw, dh);
          sampleCtx.restore();
          const pixels = sampleCtx.getImageData(0, 0, MASK_W, MASK_H).data;
          for (let y = 0; y < MASK_H; y++) {
            const ny = (y + 0.5) / MASK_H;
            for (let x = 0; x < MASK_W; x++) {
              const nx = x / (MASK_W - 1);
              if (ny < pTopFrac) {
                raw[y * MASK_W + x] = 1;
                continue;
              }
              const idx = (y * MASK_W + x) * 4;
              const lum = (pixels[idx] * 0.299 + pixels[idx + 1] * 0.587 + pixels[idx + 2] * 0.114) / 255;
              const imgWeight = isStackedMobile ? 1 : nx < 0.08 ? 0 : nx < 0.34 ? (nx - 0.08) / 0.26 : 1;
              const effectiveLum = lum * imgWeight;
              // Pixels darker than ~11% luminance (including dark starry night sky) stay open.
              let d = 1 - Math.min(1, Math.max(0, (effectiveLum - 0.105) / 0.11));
              raw[y * MASK_W + x] = d;
            }
          }
        } catch {
          // Fall back to geometric keep-out mask below.
        }
      }

      // Enforce explicit vehicle keep-out shields so matte dark carbon hulls are never crossed.
      const zones = KEEP_OUT[key] || [];
      for (let y = 0; y < MASK_H; y++) {
        const ny = (y + 0.5) / MASK_H;
        const localY = pHeightFrac > 0 ? (ny - pTopFrac) / pHeightFrac : ny;
        for (let x = 0; x < MASK_W; x++) {
          const nx = (x + 0.5) / MASK_W;
          let d = raw[y * MASK_W + x];
          if (isStackedMobile && ny >= pTopFrac + pHeightFrac * 0.18) {
            // Keep lower stacked mobile artwork completely clean of overlapping swarm dots.
            d = Math.min(d, ny < pTopFrac + pHeightFrac * 0.32 ? 0.3 : 0);
          } else if (!isStackedMobile) {
            for (const [cx, cy, rx, ry] of zones) {
              const q = ((nx - cx) / rx) ** 2 + ((localY - cy) / ry) ** 2;
              if (q < 1.25) {
                const shield = q <= 0.8 ? 0 : Math.min(1, (q - 0.8) / 0.45);
                if (shield < d) d = shield;
              }
            }
          }
          raw[y * MASK_W + x] = d;
        }
      }

      // Erode dark openness by a 1-cell safety buffer & smooth so upper-right sky pockets stay open.
      const eroded = new Float32Array(MASK_W * MASK_H);
      for (let y = 0; y < MASK_H; y++) {
        for (let x = 0; x < MASK_W; x++) {
          let m = 1;
          for (let ky = -1; ky <= 1; ky++) {
            const yy = Math.min(MASK_H - 1, Math.max(0, y + ky));
            for (let kx = -1; kx <= 1; kx++) {
              const xx = Math.min(MASK_W - 1, Math.max(0, x + kx));
              const v = raw[yy * MASK_W + xx];
              if (v < m) m = v;
            }
          }
          eroded[y * MASK_W + x] = m;
        }
      }
      const smooth = new Float32Array(MASK_W * MASK_H);
      for (let y = 0; y < MASK_H; y++) {
        for (let x = 0; x < MASK_W; x++) {
          let sum = 0;
          let cnt = 0;
          for (let ky = -1; ky <= 1; ky++) {
            const yy = Math.min(MASK_H - 1, Math.max(0, y + ky));
            for (let kx = -1; kx <= 1; kx++) {
              const xx = Math.min(MASK_W - 1, Math.max(0, x + kx));
              sum += eroded[yy * MASK_W + xx];
              cnt++;
            }
          }
          smooth[y * MASK_W + x] = sum / cnt;
        }
      }
      darkMap = smooth;
      for (const row of terrain) {
        for (const v of row) v.dark = sampleDark(v.x, v.y);
      }
    }

    function sampleDark(x, y) {
      if (width <= 0 || height <= 0) return 1;
      const gx = Math.min(MASK_W - 1.001, Math.max(0, (x / width) * (MASK_W - 1)));
      const gy = Math.min(MASK_H - 1.001, Math.max(0, (y / height) * (MASK_H - 1)));
      const x0 = Math.floor(gx);
      const y0 = Math.floor(gy);
      const tx = gx - x0;
      const ty = gy - y0;
      const i00 = darkMap[y0 * MASK_W + x0];
      const i10 = darkMap[y0 * MASK_W + x0 + 1];
      const i01 = darkMap[(y0 + 1) * MASK_W + x0];
      const i11 = darkMap[(y0 + 1) * MASK_W + x0 + 1];
      return (i00 * (1 - tx) + i10 * tx) * (1 - ty) + (i01 * (1 - tx) + i11 * tx) * ty;
    }

    function coastLineY(nx) {
      return 0.63 + 0.08 * Math.sin(nx * 5.6 + 0.4) - 0.05 * Math.cos(nx * 9.4 - 0.3);
    }

    function mountainHeight(nx, ny, coast) {
      if (ny >= coast) return 0;
      const dCoast = Math.min(1, (coast - ny) / 0.24);
      const p1 = Math.exp(-(((nx - 0.14) * 6.0) ** 2 + ((ny - 0.35) * 6.0) ** 2)) * 0.95;
      const p2 = Math.exp(-(((nx - 0.34) * 5.4) ** 2 + ((ny - 0.41) * 6.4) ** 2)) * 0.85;
      const p3 = Math.exp(-(((nx - 0.56) * 5.8) ** 2 + ((ny - 0.32) * 6.2) ** 2)) * 0.92;
      const p4 = Math.exp(-(((nx - 0.77) * 5.6) ** 2 + ((ny - 0.38) * 6.4) ** 2)) * 0.88;
      const p5 = Math.exp(-(((nx - 0.92) * 6.5) ** 2 + ((ny - 0.44) * 6.8) ** 2)) * 0.7;
      const ridge = (Math.sin(nx * 19.5 + ny * 6.2) * 0.5 + 0.5) * 0.15;
      return (p1 + p2 + p3 + p4 + p5 + ridge) * dCoast;
    }

    function buildTerrain() {
      terrain = [];
      const topY = height * 0.08;
      const spanY = height * 0.86;
      for (let r = 0; r < ROWS; r++) {
        const ny = r / (ROWS - 1);
        const row = [];
        for (let c = 0; c < COLS; c++) {
          const nx = c / (COLS - 1);
          const coast = coastLineY(nx);
          const bx = -14 + nx * (width + 28) + (ny - 0.5) * 24;
          const by = topY + ny * spanY;
          const h = mountainHeight(nx, ny, coast);
          const isCoast = Math.abs(ny - coast) < 0.05;
          const isSubsea = ny > coast + 0.025;
          const subseaDip = isSubsea ? (Math.sin(nx * 15 + ny * 9) * 0.5 + 0.5) * 15 : 0;
          const y = isSubsea ? by + subseaDip : by - h * 76;
          row.push({
            x: bx,
            y,
            h,
            zone: isCoast ? "coast" : isSubsea ? "subsea" : "mountain",
            dark: sampleDark(bx, y),
            energy: 0,
          });
        }
        terrain.push(row);
      }
    }

    function pickDarkSpot(seed, zone) {
      if (zone === "upper-right") {
        for (let attempt = 0; attempt < 42; attempt++) {
          const u = ((seed * 0.6180339 + attempt * 0.271) % 1 + 1) % 1;
          const v = ((seed * 0.381966 + attempt * 0.419) % 1 + 1) % 1;
          const x = width * (0.56 + u * 0.41);
          const y = 22 + v * Math.max(height * 0.24, 115);
          if (sampleDark(x, y) > 0.45) return [x, y];
        }
      }
      if (zone === "upper-mid" || zone === "upper-right") {
        for (let attempt = 0; attempt < 36; attempt++) {
          const u = ((seed * 0.6180339 + attempt * 0.293) % 1 + 1) % 1;
          const v = ((seed * 0.381966 + attempt * 0.431) % 1 + 1) % 1;
          const x = width * (0.44 + u * 0.52);
          const y = 24 + v * Math.max(height * 0.34, 140);
          if (sampleDark(x, y) > 0.5) return [x, y];
        }
      }
      for (let attempt = 0; attempt < 28; attempt++) {
        const u = ((seed * 0.6180339 + attempt * 0.371) % 1 + 1) % 1;
        const v = ((seed * 0.381966 + attempt * 0.529) % 1 + 1) % 1;
        const x = 32 + u * Math.max(width - 64, 240);
        const y = 28 + v * Math.max(height - 100, 220);
        if (sampleDark(x, y) > 0.58) return [x, y];
      }
      return [36 + ((seed * 97) % Math.max(width * 0.36, 160)), 52 + ((seed * 131) % Math.max(height - 130, 180))];
    }

    function seedAgents() {
      agents.length = 0;
      for (let i = 0; i < COUNT; i++) {
        // Dedicate agents to upper-center and upper-right dark sky pockets alongside the left dark space.
        const zone = i >= COUNT - 5 ? "upper-right" : i >= COUNT - 8 ? "upper-mid" : "any";
        const [x, y] = pickDarkSpot(i + 1, zone);
        const angle = (i / COUNT) * Math.PI * 2 + (i % 3) * 0.55;
        const speed = 0.36 + (i % 5) * 0.09;
        agents.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          leader: i % 3 === 0 || i === COUNT - 2,
          skyPatrol: zone,
          phase: i * 1.13,
          trail: [],
        });
      }
    }

    function resize() {
      const rect = hero.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildTerrain();
      updateDarkMask();
      if (!agents.length) seedAgents();
      else {
        for (let i = 0; i < agents.length; i++) {
          const a = agents[i];
          a.x = Math.min(width - 28, Math.max(28, a.x));
          a.y = Math.min(height - 64, Math.max(48, a.y));
          if (sampleDark(a.x, a.y) < 0.35) {
            const [nx, ny] = pickDarkSpot(i + 7);
            a.x = nx;
            a.y = ny;
            a.trail.length = 0;
          }
        }
      }
      if (reducedMotion.matches) {
        for (const row of terrain) {
          for (const v of row) {
            const dL = Math.hypot(v.x - width * 0.24, v.y - height * 0.52);
            v.energy = Math.max(0, 1 - dL / 230) * 0.62 * v.dark;
          }
        }
        drawFrame(false);
      }
    }

    function stepAgents() {
      const maxX = width - 28;
      const pad = 28;
      for (let i = 0; i < agents.length; i++) {
        const a = agents[i];
        let ax = 0;
        let ay = 0;
        let neighbors = 0;
        for (let j = 0; j < agents.length; j++) {
          if (i === j) continue;
          const b = agents[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > 0 && d2 < 22000) {
            const d = Math.sqrt(d2);
            if (d < 54) {
              ax -= (dx / d) * 0.026;
              ay -= (dy / d) * 0.026;
            } else {
              ax += (b.vx - a.vx) * 0.006;
              ay += (b.vy - a.vy) * 0.006;
            }
            neighbors++;
          }
        }

        // Control-barrier gradient repulsion: steer smoothly away from vehicles/bright regions into dark space.
        const here = sampleDark(a.x, a.y);
        const step = 18;
        const gx = sampleDark(a.x + step, a.y) - sampleDark(a.x - step, a.y);
        const gy = sampleDark(a.x, a.y + step) - sampleDark(a.x, a.y - step);
        if (here < 0.85) {
          const push = (0.95 - here) * 0.26;
          ax += gx * push;
          ay += gy * push;
          // If still inside a newly switched vehicle zone, gently pull back toward open dark left/top space.
          if (here < 0.25 && Math.hypot(gx, gy) < 0.02) {
            ax -= 0.06;
            ay -= 0.025;
          }
        }

        // Subtle autonomous patrol drift across available dark pockets (left, top dark sky, margins).
        ax += Math.cos(tick * 0.35 + a.phase) * 0.009;
        ay += Math.sin(tick * 0.42 + a.phase * 1.7) * 0.008;
        if (pointer.active && sampleDark(pointer.x, pointer.y) > 0.35) {
          const dx = pointer.x - a.x;
          const dy = pointer.y - a.y;
          const d = Math.hypot(dx, dy);
          if (d > 24 && d < 230) {
            const pull = d < 88 ? -0.028 : 0.015;
            ax += (dx / d) * pull;
            ay += (dy / d) * pull;
          }
        }
        if (a.x < pad) ax += 0.036;
        if (a.x > maxX) ax -= 0.036;
        if (a.y < 20) ay += 0.032;
        if (a.y > height - pad - 52) ay -= 0.032;

        a.vx += ax;
        a.vy += ay;
        const speed = Math.hypot(a.vx, a.vy) || 0.001;
        const target = a.leader ? 0.68 : 0.48;
        const clamped = Math.min(Math.max(speed, 0.24), target + (neighbors ? 0.14 : 0));
        a.vx = (a.vx / speed) * clamped;
        a.vy = (a.vy / speed) * clamped;
        const nextX = a.x + a.vx;
        const nextY = a.y + a.vy;
        // Reflect cleanly off vehicle keep-out boundary rather than entering it.
        if (here > 0.32 && sampleDark(nextX, nextY) < 0.24) {
          const gLen = Math.hypot(gx, gy) || 1;
          const nx = gx / gLen;
          const ny = gy / gLen;
          const dot = a.vx * nx + a.vy * ny;
          if (dot < 0) {
            a.vx -= 1.8 * dot * nx;
            a.vy -= 1.8 * dot * ny;
          }
        }
        a.x += a.vx;
        a.y += a.vy;
        a.trail.push([a.x, a.y]);
        if (a.trail.length > 14) a.trail.shift();
      }
    }

    function illuminateTerrain() {
      const coneRange = 132;
      const coneHalf = 0.5;
      for (let r = 0; r < terrain.length; r++) {
        const row = terrain[r];
        for (let c = 0; c < row.length; c++) {
          row[c].energy *= 0.985;
        }
      }
      for (const a of agents) {
        if (!a.leader) continue;
        const aDark = sampleDark(a.x, a.y);
        if (aDark < 0.25) continue;
        const sweep = Math.atan2(a.vy, a.vx) + Math.sin(tick * 1.45 + a.phase) * 0.52;
        const wave = (tick * 0.4 + a.phase) % 1;
        const waveR = 12 + wave * 96;
        const waveStrength = (1 - wave) * 0.85 * aDark;
        for (let r = 0; r < terrain.length; r++) {
          const row = terrain[r];
          for (let c = 0; c < row.length; c++) {
            const v = row[c];
            if (v.dark < 0.18) continue;
            const dx = v.x - a.x;
            const dy = v.y - a.y;
            if (Math.abs(dx) > coneRange || Math.abs(dy) > coneRange) continue;
            const d = Math.hypot(dx, dy);
            if (d < coneRange) {
              let diff = Math.atan2(dy, dx) - sweep;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              if (Math.abs(diff) < coneHalf) {
                const intensity = (1 - d / coneRange) * (1 - Math.abs(diff) / coneHalf) * 1.15 * v.dark;
                if (intensity > v.energy) v.energy = Math.min(1, intensity);
              }
            }
            const ringDiff = Math.abs(d - waveR);
            if (ringDiff < 16) {
              const ping = (1 - ringDiff / 16) * waveStrength * v.dark;
              if (ping > v.energy) v.energy = Math.min(1, ping);
            }
          }
        }
      }
      if (pointer.active && sampleDark(pointer.x, pointer.y) > 0.2) {
        const pRange = 126;
        for (let r = 0; r < terrain.length; r++) {
          const row = terrain[r];
          for (let c = 0; c < row.length; c++) {
            const v = row[c];
            if (v.dark < 0.18) continue;
            const d = Math.hypot(v.x - pointer.x, v.y - pointer.y);
            if (d < pRange) {
              const glow = (1 - d / pRange) * 0.95 * v.dark;
              if (glow > v.energy) v.energy = glow;
            }
          }
        }
      }
    }

    function drawRevealedTerrain() {
      ctx.save();
      ctx.setLineDash([]);
      for (let r = 0; r < terrain.length; r++) {
        const row = terrain[r];
        const nextRow = terrain[r + 1];
        for (let c = 0; c < row.length; c++) {
          const v = row[c];
          if (v.dark < 0.12) continue;
          if (c + 1 < row.length) {
            const vr = row[c + 1];
            const vis = Math.min(v.dark, vr.dark);
            const e = Math.max(v.energy, vr.energy) * vis;
            if (e > 0.04) {
              const alpha =
                v.zone === "coast" ? e * 0.72 : v.zone === "mountain" ? e * (0.36 + v.h * 0.34) : e * 0.42;
              ctx.strokeStyle =
                v.zone === "coast"
                  ? `rgba(196, 248, 255, ${alpha.toFixed(3)})`
                  : v.zone === "subsea"
                    ? `rgba(59, 232, 184, ${alpha.toFixed(3)})`
                    : `rgba(102, 224, 255, ${alpha.toFixed(3)})`;
              ctx.lineWidth = v.zone === "coast" ? 1.55 : v.h > 0.32 ? 1.25 : 0.9;
              ctx.beginPath();
              ctx.moveTo(v.x, v.y);
              ctx.lineTo(vr.x, vr.y);
              ctx.stroke();
            }
          }
          if (nextRow) {
            const vb = nextRow[c];
            const vis = Math.min(v.dark, vb.dark);
            const e = Math.max(v.energy, vb.energy) * vis;
            if (e > 0.08) {
              const alpha = e * (v.zone === "subsea" ? 0.2 : 0.18);
              ctx.strokeStyle =
                v.zone === "subsea"
                  ? `rgba(59, 232, 184, ${alpha.toFixed(3)})`
                  : `rgba(102, 214, 255, ${alpha.toFixed(3)})`;
              ctx.lineWidth = 0.7;
              ctx.beginPath();
              ctx.moveTo(v.x, v.y);
              ctx.lineTo(vb.x, vb.y);
              ctx.stroke();
            }
          }
          const pe = v.energy * v.dark;
          if (pe > 0.34 && (v.zone === "coast" || v.h > 0.22 || v.zone === "subsea")) {
            const pAlpha = (pe - 0.25) * 0.85;
            ctx.fillStyle =
              v.zone === "subsea"
                ? `rgba(92, 244, 202, ${pAlpha.toFixed(3)})`
                : `rgba(176, 244, 255, ${pAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(v.x, v.y, v.zone === "coast" ? 1.55 : 1.15, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();
    }

    function drawFrame(advance) {
      if (advance) {
        stepAgents();
        tick += 0.016;
        illuminateTerrain();
      }
      ctx.clearRect(0, 0, width, height);

      // Subtle architectural coordinate grid only in dark left margin
      const gridStep = 56;
      const gridLimit = Math.min(width * 0.56, 680);
      ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(110, 210, 255, 0.032)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = gridStep; x < gridLimit; x += gridStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = gridStep; y < height; y += gridStep) {
        ctx.moveTo(0, y);
        ctx.lineTo(gridLimit, y);
      }
      ctx.stroke();

      // Hidden coastal mountains, shoreline & subsea bathymetry revealed strictly inside dark regions
      drawRevealedTerrain();

      // Delicate dashed wireless communication links (only when both agents & midpoint are in dark regions)
      const linkDist = 132;
      ctx.save();
      ctx.setLineDash([2, 6]);
      ctx.lineDashOffset = -tick * 14;
      ctx.lineWidth = 1;
      for (let i = 0; i < agents.length; i++) {
        const a = agents[i];
        const da = sampleDark(a.x, a.y);
        if (da < 0.22) continue;
        for (let j = i + 1; j < agents.length; j++) {
          const b = agents[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < linkDist) {
            const dm = Math.min(da, sampleDark(b.x, b.y), sampleDark((a.x + b.x) * 0.5, (a.y + b.y) * 0.5));
            if (dm < 0.22) continue;
            const alpha = (1 - d / linkDist) * 0.24 * dm;
            ctx.strokeStyle = `rgba(102, 227, 255, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.restore();

      // Dotted motion trails, wireless broadcast rings, scanning cones, and nodes strictly in dark areas
      for (const a of agents) {
        const vis = sampleDark(a.x, a.y);
        if (vis < 0.15) continue;
        if (a.trail.length > 1) {
          ctx.save();
          ctx.setLineDash([1.5, 4.5]);
          ctx.beginPath();
          ctx.moveTo(a.trail[0][0], a.trail[0][1]);
          for (let k = 1; k < a.trail.length; k++) ctx.lineTo(a.trail[k][0], a.trail[k][1]);
          ctx.strokeStyle = a.leader
            ? `rgba(59, 232, 184, ${(0.24 * vis).toFixed(3)})`
            : `rgba(102, 227, 255, ${(0.14 * vis).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();
        }
        if (a.leader) {
          const sweep = Math.atan2(a.vy, a.vx) + Math.sin(tick * 1.45 + a.phase) * 0.52;
          const coneGrad = ctx.createRadialGradient(a.x, a.y, 4, a.x, a.y, 104);
          coneGrad.addColorStop(0, `rgba(102, 227, 255, ${(0.14 * vis).toFixed(3)})`);
          coneGrad.addColorStop(1, "rgba(102, 227, 255, 0)");
          ctx.fillStyle = coneGrad;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.arc(a.x, a.y, 104, sweep - 0.44, sweep + 0.44);
          ctx.closePath();
          ctx.fill();

          const wave = (tick * 0.4 + a.phase) % 1;
          const radius = 12 + wave * 90;
          const waveAlpha = (1 - wave) * 0.22 * vis;
          ctx.strokeStyle = `rgba(59, 232, 184, ${waveAlpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(a.x, a.y, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = a.leader
          ? `rgba(92, 240, 198, ${(0.88 * vis).toFixed(3)})`
          : `rgba(116, 226, 255, ${(0.68 * vis).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.leader ? 2.6 : 1.85, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pointer LiDAR/sonar dashed scan reticle only in dark regions
      if (pointer.active) {
        const pVis = sampleDark(pointer.x, pointer.y);
        if (pVis > 0.2) {
          ctx.save();
          ctx.setLineDash([3, 4]);
          ctx.strokeStyle = `rgba(102, 227, 255, ${(0.34 * pVis).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(pointer.x, pointer.y, 24, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    function onSceneChange() {
      const img = hero.querySelector(".scene[data-active] img");
      function refresh() {
        updateDarkMask();
        for (let i = 0; i < agents.length; i++) {
          const a = agents[i];
          if (sampleDark(a.x, a.y) < 0.3) {
            const [nx, ny] = pickDarkSpot(i + 13, a.skyPatrol);
            a.x = nx;
            a.y = ny;
            a.trail.length = 0;
          }
        }
      }
      if (img && !img.complete) {
        img.addEventListener("load", refresh, { once: true });
      }
      refresh();
    }
    hero.addEventListener("scenechange", onSceneChange);
    for (const img of hero.querySelectorAll(".scene img")) {
      if (!img.complete) img.addEventListener("load", updateDarkMask, { once: true });
    }

    function loop() {
      if (!visible || document.hidden || reducedMotion.matches) {
        rafId = 0;
        return;
      }
      drawFrame(true);
      rafId = requestAnimationFrame(loop);
    }

    function startLoop() {
      if (!rafId && visible && !document.hidden && !reducedMotion.matches) {
        rafId = requestAnimationFrame(loop);
      }
    }

    hero.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const rect = hero.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    });
    hero.addEventListener("pointerleave", () => {
      pointer.active = false;
    });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? true;
          if (visible) startLoop();
        },
        { threshold: 0.05 }
      ).observe(hero);
    }
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) startLoop();
    });
    window.addEventListener("resize", resize, { passive: true });
    resize();
    startLoop();
  }

  function initLoopTabs() {
    const tabs = Array.from(document.querySelectorAll(".loop-tab"));
    if (!tabs.length) return;
    const panels = Array.from(document.querySelectorAll(".loop-panel"));
    const diagram = $(".loop-diagram");
    const diagramNodes = Array.from(document.querySelectorAll(".diag-node"));

    function activate(stageId, moveFocus) {
      tabs.forEach((tab) => {
        const active = tab.dataset.stage === stageId;
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
        if (active && moveFocus) tab.focus({ preventScroll: true });
      });
      panels.forEach((panel) => {
        panel.hidden = panel.id !== `panel-${stageId}`;
      });
      if (diagram) diagram.dataset.activeStage = stageId;
    }

    tabs.forEach((tab, index) => {
      tab.tabIndex = index === 0 ? 0 : -1;
      tab.addEventListener("click", () => activate(tab.dataset.stage, false));
      tab.addEventListener("keydown", (e) => {
        let next = index;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (index + 1) % tabs.length;
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (index - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = tabs.length - 1;
        else return;
        e.preventDefault();
        activate(tabs[next].dataset.stage, true);
      });
    });

    diagramNodes.forEach((node) => {
      node.addEventListener("click", () => {
        const stageId = node.dataset.node;
        if (stageId) activate(stageId, false);
      });
    });

    function syncStageFromHash(smooth) {
      const match = location.hash.match(/^#(?:tab|panel|architecture)-(sense|model|control|swarm)$/);
      if (!match) return;
      activate(match[1], false);
      $("#architecture")?.scrollIntoView({ behavior: smooth ? "smooth" : "instant" });
    }
    document.addEventListener("click", (e) => {
      const link = e.target.closest('a[href*="#tab-"], a[href*="#panel-"], a[href*="#architecture-"]');
      if (!link) return;
      const hash = new URL(link.href, location.href).hash;
      const match = hash.match(/^#(?:tab|panel|architecture)-(sense|model|control|swarm)$/);
      if (!match) return;
      e.preventDefault();
      activate(match[1], false);
      $("#architecture")?.scrollIntoView({ behavior: "smooth" });
      history.replaceState(null, "", hash);
    });
    window.addEventListener("hashchange", () => syncStageFromHash(true));
    syncStageFromHash(false);
  }

  function initSpotlights() {
    if (!matchMedia("(pointer: fine)").matches) return;
    const targets = document.querySelectorAll(".topic, .demo-card, .loop-shell");
    for (const el of targets) {
      el.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        el.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    }
  }

  function initHome() {
    const hero = $(".hero");
    const scenes = Array.from(hero.querySelectorAll(".scene"));
    const missions = hero.querySelectorAll(".mission-item");
    const links = hero.querySelectorAll(".scene-title a");
    const telemetry = hero.querySelectorAll(".telemetry-item");
    const segments = Array.from(hero.querySelectorAll(".segments .seg"));
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let current = 0;
    let autoTimer = 0;
    let userControlled = false;

    function showScene(nextIndex) {
      current = (nextIndex + scenes.length) % scenes.length;
      scenes.forEach((scene, index) => {
        const active = index === current;
        scene.toggleAttribute("data-active", active);
        scene.setAttribute("aria-hidden", String(!active));
        if (missions[index]) missions[index].hidden = !active;
        if (links[index]) links[index].hidden = !active;
        if (telemetry[index]) telemetry[index].hidden = !active;
        if (segments[index]) segments[index].classList.toggle("lit", active);
      });
      $("#scene-index").textContent = String(current + 1).padStart(2, "0");
      hero.dispatchEvent(new CustomEvent("scenechange"));
    }

    function stopAuto() {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = 0;
      }
    }

    function startAuto() {
      if (userControlled || reducedMotion.matches || autoTimer) return;
      autoTimer = setInterval(() => {
        if (!document.hidden) showScene(current + 1);
      }, 9000);
    }

    $("#previous-scene").onclick = () => {
      userControlled = true;
      stopAuto();
      showScene(current - 1);
    };
    $("#next-scene").onclick = () => {
      userControlled = true;
      stopAuto();
      showScene(current + 1);
    };
    segments.forEach((seg, index) => {
      seg.onclick = () => {
        userControlled = true;
        stopAuto();
        showScene(index);
      };
    });
    $(".showcase").addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const focusedLink = e.target.closest("a");
      userControlled = true;
      stopAuto();
      showScene(current + (e.key === "ArrowRight" ? 1 : -1));
      if (focusedLink) links[current].focus({ preventScroll: true });
    });

    hero.addEventListener("pointerenter", stopAuto);
    hero.addEventListener("pointerleave", startAuto);
    startAuto();

    let start;
    hero.addEventListener(
      "touchstart",
      (e) => {
        start = e.touches.length === 1 ? e.touches[0] : null;
      },
      { passive: true }
    );
    hero.addEventListener(
      "touchend",
      (e) => {
        if (!start) return;
        const end = e.changedTouches[0];
        const dx = end.clientX - start.clientX;
        const dy = end.clientY - start.clientY;
        if (Math.abs(dx) > Math.max(55, 2 * Math.abs(dy))) {
          userControlled = true;
          stopAuto();
          showScene(current + (dx < 0 ? 1 : -1));
        }
        start = null;
      },
      { passive: true }
    );

    // Keep the text still while the illustration moves slightly with a mouse.
    const canMove = matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    const panorama = $(".panorama");
    hero.addEventListener("pointermove", (event) => {
      if (!canMove.matches || event.pointerType !== "mouse") return;
      const area = hero.getBoundingClientRect();
      const x = ((event.clientX - area.left) / area.width - 0.5) * 14;
      const y = ((event.clientY - area.top) / area.height - 0.5) * 10;
      panorama.style.transform = `translate3d(${x}px,${y}px,0)`;
    });
    hero.addEventListener("pointerleave", () => panorama.style.removeProperty("transform"));

    const groups = document.querySelectorAll(".group-toggle button");
    for (const button of groups) {
      button.onclick = () => {
        for (const other of groups) {
          other.setAttribute("aria-pressed", String(button === other));
          document.getElementById(other.getAttribute("aria-controls")).hidden = button !== other;
        }
      };
    }

    initEmbodiedField(hero);
    initLoopTabs();
    initSpotlights();
  }

  function init() {
    const nav = $("#nav");
    const menu = $("#menu");
    function showMenu(open) {
      menu.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("expanded", open);
    }
    menu.onclick = () => showMenu(!nav.classList.contains("expanded"));
    document.addEventListener("click", (event) => {
      if (!menu.contains(event.target)) showMenu(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("expanded")) {
        showMenu(false);
        menu.focus();
      }
    });
    const toggle = $("#theme");
    function setTheme() {
      root.dataset.theme = theme;
      toggle.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
      toggle.querySelector("use").setAttribute("href", theme === "dark" ? "#sun" : "#moon");
    }
    toggle.onclick = () => {
      theme = theme === "dark" ? "light" : "dark";
      setTheme();
      try {
        localStorage.setItem("academic-theme", theme);
      } catch {}
    };
    setTheme();
    if ($("#research")) {
      initHome();
      const [about, research] = nav.querySelectorAll("a");
      const architecture = $("#architecture");
      function current() {
        const resBounds = $("#research").getBoundingClientRect();
        const archBounds = architecture ? architecture.getBoundingClientRect() : resBounds;
        const showResearch = archBounds.top < 165 && resBounds.bottom > 155;
        const selected = showResearch ? research : about;
        (showResearch ? about : research).removeAttribute("aria-current");
        selected.setAttribute("aria-current", "location");
      }
      current();
      window.addEventListener("scroll", current, { passive: true });
    }
    if ($("#archive")) initPublications();
    const videos = document.querySelectorAll(".film video");
    for (const video of videos) {
      const start = video.nextElementSibling;
      if (!video.canPlayType("video/mp4")) continue;
      video.controls = false;
      start.hidden = false;
      start.onclick = () => {
        start.hidden = true;
        video.controls = true;
        video.focus({ preventScroll: true });
        if (!video.currentSrc) video.load();
        video.play().catch(() => {
          if (video.paused && !video.error) start.hidden = false;
        });
      };
      video.onplay = () => {
        for (const other of videos) if (other !== video && !other.paused) other.pause();
      };
    }
    // Keep the existing copy restrictions outside contact, search and citation controls.
    const interactive = "input, select, pre, a, button, summary";
    document.addEventListener("contextmenu", (e) => {
      if (!e.target.closest(interactive)) e.preventDefault();
    });
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey && ["c", "u", "s", "a"].includes(e.key.toLowerCase()) && !e.target.closest(interactive)) e.preventDefault();
    });
  }

  function initPublications() {
    const form = $(".filters");
    const search = form.elements.q;
    const year = form.elements.year;
    const topic = form.elements.topic;
    const topics = {
      embodied:
        /safe learning|safeguard|lidar|sonar|acoustic|underwater|subsea|world model|koopman|spiking|reinforcement learning|digital twin|air ground|quadrotor|spacecraft|mobile robot|surface vehicle|autonomous tug|autonomous multi ?vehicle|autonomous navigation|mechanistically guided|pursuit evasion|bipartite formation|\buavs?\b|\busvs?\b|\bugvs?\b|\bauvs?\b|\buuvs?\b/,
      underwater: /underwater|subsea|sonar|acoustic|bathymetr|world model|\bauvs?\b|\buuvs?\b/,
      "multi-agent":
        /multi ?agent|cooperative|swarm|formation|consensus|platoon|distributed|bipartite|multi ?vehicle|synchronization|leader following|flocking/,
      mobile: /mobile robot|ground (?:robot|vehicle)|wheeled robot|autonomous multi ?vehicle|escort control of multiple vehicles|\bugvs?\b/,
      spacecraft: /spacecraft|satellite|orbital|rendezvous|space weather/,
      nonlinear:
        /nonlinear|output regulation|extremum seeking|adaptive|nmpc|mpc|euler lagrange|virtual oscillator|disturbance rejection|robust output|robust optimization|safe learning|safeguard/,
      learning:
        /learning|neural network|spiking|predictive coding|gaussian process|parameter learning|data driven|mechanistically|residual|koopman|reinforcement/,
      battery: /batter(y|ies)|lithium ion/,
      marine: /vessel|surface vehicle|autonomous tug|marine|maritime|berthing|\busv/,
      aerial: /quadrotor|air ground|aerial|balloon|aircraft|drone|\buav/,
    };
    const normalize = (text) =>
      text
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[–—‐‑-]/g, " ");
    const groups = Array.from(document.querySelectorAll("#archive ol"), (list) => {
      const heading = list.previousElementSibling;
      const value = heading.textContent.trim();
      year.add(new Option(value, value));
      const papers = Array.from(list.children, (item) => {
        const fields = item.querySelectorAll("h3, .authors, .venue");
        const title = normalize(fields[0].textContent);
        const aliases = [];
        if (topics.mobile.test(title)) aliases.push("mobile robotics mobile robots ground robots");
        if (topics.embodied.test(title)) aliases.push("embodied ai embodied intelligence physical ai");
        if (fields[2].textContent.includes("IEEE Transactions on Control Systems Technology")) aliases.push("IEEE TCST");
        return {
          item,
          title,
          text: normalize([value, ...Array.from(fields, (field) => field.textContent), ...aliases].join(" ")),
        };
      });
      return { list, heading, value, papers };
    });
    function filter() {
      const words = normalize(search.value.trim()).split(/\s+/);
      let count = 0;
      for (const group of groups) {
        const before = count;
        for (const { item, title, text } of group.papers) {
          const show =
            (!topic.value || topics[topic.value].test(title)) &&
            (!year.value || year.value === group.value) &&
            words.every((word) => text.includes(word));
          item.hidden = !show;
          if (show) count++;
        }
        group.heading.hidden = group.list.hidden = count === before;
      }
      $("#matches").textContent = count
        ? count + (count === 1 ? " publication" : " publications")
        : "No matches. Try another keyword, topic, or year.";
      const url = new URL(location.href);
      for (const field of [search, topic, year]) {
        if (field.value) url.searchParams.set(field.name, field.value);
        else url.searchParams.delete(field.name);
      }
      if (url.href !== location.href) history.replaceState(null, "", url);
    }
    const params = new URLSearchParams(location.search);
    search.value = params.get("q") || "";
    topic.value = params.get("topic") || "";
    if (topic.selectedIndex < 0) topic.selectedIndex = 0;
    year.value = params.get("year") || "";
    if (year.selectedIndex < 0) year.selectedIndex = 0;
    form.oninput = filter;
    form.onsubmit = (e) => {
      e.preventDefault();
      filter();
    };
    form.onreset = () =>
      setTimeout(() => {
        filter();
        search.focus();
      }, 0);
    filter();
    $("#archive").addEventListener("click", async (e) => {
      const button = e.target.closest(".copy");
      if (!button) return;
      const pre = button.previousElementSibling;
      try {
        await navigator.clipboard.writeText(pre.textContent.trim());
        button.textContent = "Copied";
      } catch {
        const selection = window.getSelection();
        selection.selectAllChildren(pre);
        button.textContent = "Selected · use Ctrl/Cmd+C";
      }
      setTimeout(() => (button.textContent = "Copy BibTeX"), 2400);
    });
  }
  document.addEventListener("DOMContentLoaded", start, { once: true });
})();
