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

  function initHome() {
    const hero = $(".hero");
    const scenes = Array.from(hero.querySelectorAll(".scene"));
    const links = hero.querySelectorAll(".scene-title a");
    const progress = hero.querySelectorAll(".segments i");
    let current = 0;
    function changeScene(step) {
      current = (current + step + scenes.length) % scenes.length;
      scenes.forEach((scene, index) => {
        const active = index === current;
        scene.toggleAttribute("data-active", active);
        scene.setAttribute("aria-hidden", String(!active));
        links[index].hidden = !active;
        progress[index].classList.toggle("lit", active);
      });
      $("#scene-index").textContent = String(current + 1).padStart(2, "0");
    }
    $("#previous-scene").onclick = () => changeScene(-1);
    $("#next-scene").onclick = () => changeScene(1);
    $(".showcase").addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const focusedLink = e.target.closest("a");
      changeScene(e.key === "ArrowRight" ? 1 : -1);
      if (focusedLink) links[current].focus({ preventScroll: true });
    });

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
        if (Math.abs(dx) > Math.max(55, 2 * Math.abs(dy))) changeScene(dx < 0 ? 1 : -1);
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
      const x = ((event.clientX - area.left) / area.width - 0.5) * 16;
      const y = ((event.clientY - area.top) / area.height - 0.5) * 12;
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
      function current() {
        const bounds = $("#research").getBoundingClientRect();
        const showResearch = bounds.top < 155 && bounds.bottom > 155;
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
      "multi-agent":
        /multi ?agent|cooperative|swarm|formation|consensus|platoon|distributed|bipartite|multi ?vehicle|synchronization|leader following|flocking/,
      mobile: /mobile robot|ground (?:robot|vehicle)|wheeled robot|autonomous multi ?vehicle|escort control of multiple vehicles|\bugvs?\b/,
      spacecraft: /spacecraft|satellite|orbital|rendezvous|space weather/,
      nonlinear:
        /nonlinear|output regulation|extremum seeking|adaptive|nmpc|euler lagrange|virtual oscillator|disturbance rejection|robust output|robust optimization/,
      learning: /learning|neural network|gaussian process|parameter learning|data driven/,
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
