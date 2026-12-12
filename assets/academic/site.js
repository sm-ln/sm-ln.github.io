(() => {
  "use strict";
  const root = document.documentElement;
  const $ = (selector) => document.querySelector(selector);
  let theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  try {
    theme = localStorage.getItem("academic-theme") || theme;
  } catch {}
  root.dataset.theme = theme;

  // Retain the existing regional display rule on the public domain only.
  // A failed or stalled lookup must never leave a blank page.
  if (location.hostname === "sm-ln.github.io") {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    root.classList.add("checking");
    fetch("https://ipapi.co/json/", { signal: controller.signal, referrerPolicy: "no-referrer" })
      .then((response) => response.json())
      .then((data) => {
        if (data.country_code === "CN") {
          root.classList.add("unavailable");
          document.title = "404 Not Found";
        }
      })
      .catch(() => {})
      .finally(() => {
        clearTimeout(timeout);
        root.classList.remove("checking");
      });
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
      const [about, research] = nav.querySelectorAll("a");
      function current() {
        const showResearch = $("#research").getBoundingClientRect().top < 150;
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
        video.play().catch(() => {
          video.controls = true;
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
  document.addEventListener("DOMContentLoaded", init);
})();
