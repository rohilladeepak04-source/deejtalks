/* ==========================================================================
   Deej Talks — shared behaviour
   Loaded by every page. Each block exits quietly if its markup is absent,
   so pages only pay for what they actually use.
   ========================================================================== */

/* ---------------------------------------------------------------- header */

(function header() {
  const bar = document.querySelector(".masthead");
  const burger = document.querySelector(".burger");
  const list = document.querySelector(".navlist");
  if (!bar) return;

  const stick = () => bar.classList.toggle("is-stuck", window.scrollY > 10);
  window.addEventListener("scroll", stick, { passive: true });
  stick();

  if (!burger || !list) return;

  const setOpen = (open) => {
    burger.setAttribute("aria-expanded", String(open));
    list.classList.toggle("is-open", open);
  };

  burger.addEventListener("click", () => {
    setOpen(burger.getAttribute("aria-expanded") !== "true");
  });

  list.addEventListener("click", (e) => {
    if (e.target.closest("a")) setOpen(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) setOpen(false);
  });
})();

/* ---------------------------------------------------------------- reveal */

(function reveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-in"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px" }
  );

  items.forEach((el) => io.observe(el));
})();

/* ------------------------------------------------------- episodes feed */

(function episodes() {
  const player = document.querySelector("[data-player]");
  const list = document.querySelector("[data-eplist]");
  if (!player && !list) return;

  // UULF… is the channel's long-form uploads playlist. Shorts never appear in
  // it, so the episode list stays clean without any extra filtering.
  const FEED = "https://www.youtube.com/feeds/videos.xml?playlist_id=UULFDZ21UXMcPs5a9noP5AxaYw";
  const PROXIES = [
    (u) => "https://corsproxy.io/?url=" + encodeURIComponent(u),
    (u) => "https://api.allorigins.win/raw?url=" + encodeURIComponent(u),
    (u) => "https://api.codetabs.com/v1/proxy?quest=" + encodeURIComponent(u),
  ];
  const CACHE_KEY = "deejtalks-episodes-v2";
  const CACHE_TTL = 3 * 60 * 60 * 1000;
  const limit = Number(list?.dataset.eplist) || Number(player?.dataset.player) || 6;

  // Shown when the feed cannot be reached. Keep at least one real episode here.
  const FALLBACK = [
    {
      id: "SbTkOfz-QSE",
      title: "He Lost His Sight, Not His Vision | The Inspiring Story of a Blind Teacher | Deej Talks Podcast",
      published: "2026-07-10T13:31:17+00:00",
    },
  ];

  const thumb = (id) => "https://i.ytimg.com/vi/" + id + "/maxresdefault.jpg";
  const swapThumb = "this.onerror=null;this.src=this.src.replace('maxresdefault','hqdefault')";

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function splitTitle(raw) {
    const parts = raw.split("|").map((s) => s.trim()).filter(Boolean);
    const clean = parts.filter((p) => !/^(the )?deej ?talks( podcast)?$/i.test(p));
    return { main: clean[0] || raw, sub: clean[1] || "Deej Talks Podcast" };
  }

  function formatDate(iso) {
    try {
      return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    } catch (e) {
      return "";
    }
  }

  function parseFeed(xml) {
    const doc = new DOMParser().parseFromString(xml, "text/xml");
    return [...doc.getElementsByTagName("entry")]
      .map((e) => ({
        id: e.getElementsByTagName("yt:videoId")[0]?.textContent,
        title: e.getElementsByTagName("title")[0]?.textContent,
        published: e.getElementsByTagName("published")[0]?.textContent,
      }))
      .filter((v) => v.id && v.title);
  }

  function readCache(requireFresh) {
    try {
      const c = JSON.parse(localStorage.getItem(CACHE_KEY));
      if (!c || !c.data?.length) return null;
      if (requireFresh && Date.now() - c.t >= CACHE_TTL) return null;
      return c.data;
    } catch (e) {
      return null;
    }
  }

  async function load() {
    const fresh = readCache(true);
    if (fresh) return fresh;

    for (const proxy of PROXIES) {
      try {
        const res = await fetch(proxy(FEED), { signal: AbortSignal.timeout(8000) });
        if (!res.ok) continue;
        const eps = parseFeed(await res.text());
        if (!eps.length) continue;
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), data: eps }));
        } catch (e) {}
        return eps;
      } catch (e) {}
    }

    return readCache(false) || FALLBACK;
  }

  let episodes = FALLBACK;
  let featuredId = FALLBACK[0].id;

  function setFeatured(ep, autoplay) {
    if (!player || !ep) return;
    featuredId = ep.id;
    const t = splitTitle(ep.title);
    const frame = player.querySelector("[data-player-frame]");

    player.querySelector("[data-player-title]").textContent = t.main;
    player.querySelector("[data-player-sub]").textContent = t.sub;
    player.querySelector("[data-player-date]").textContent = formatDate(ep.published);

    if (autoplay) {
      player.classList.add("is-playing");
      frame.innerHTML =
        '<iframe src="https://www.youtube-nocookie.com/embed/' + ep.id +
        '?autoplay=1&rel=0" title="' + esc(t.main) +
        '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
    } else {
      player.classList.remove("is-playing");
      frame.innerHTML =
        '<img src="' + thumb(ep.id) + '" onerror="' + swapThumb + '" alt="' + esc(t.main) + '" loading="lazy">' +
        '<span class="player__play"><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span>';
    }
  }

  function renderList(excludeId) {
    if (!list) return;
    const rest = episodes.filter((e) => e.id !== excludeId).slice(0, limit);
    list.innerHTML = rest
      .map((ep) => {
        const t = splitTitle(ep.title);
        return (
          '<button class="ep" type="button" data-id="' + ep.id + '">' +
          '<span class="ep__thumb"><img src="' + thumb(ep.id) + '" onerror="' + swapThumb + '" alt="" loading="lazy"></span>' +
          "<span><h3>" + esc(t.main) + "</h3></span>" +
          '<span class="ep__date">' + formatDate(ep.published) + "</span>" +
          "</button>"
        );
      })
      .join("");

    list.querySelectorAll(".ep").forEach((row) => {
      row.addEventListener("click", () => {
        const ep = episodes.find((e) => e.id === row.dataset.id);
        if (!ep) return;
        if (player) {
          setFeatured(ep, true);
          renderList(ep.id);
          player.scrollIntoView({ behavior: "smooth", block: "center" });
        } else {
          window.open("https://www.youtube.com/watch?v=" + ep.id, "_blank", "noopener");
        }
      });
    });
  }

  if (player) {
    player.addEventListener("click", () => {
      if (player.classList.contains("is-playing")) return;
      setFeatured(episodes.find((e) => e.id === featuredId) || FALLBACK[0], true);
    });
  }

  load().then((eps) => {
    episodes = eps;
    setFeatured(eps[0], false);
    renderList(eps[0].id);
  });
})();

/* ------------------------------------------------------------ guest form */

(function guestForm() {
  const form = document.querySelector("[data-guest-form]");
  if (!form) return;

  // The inbox that receives guest requests. Swap this for a form service
  // (Formspree, Google Forms) if submissions should be stored automatically.
  const INBOX = "hello@deejtalks.com";

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    const body = [
      "Name: " + f.name.value,
      "City: " + f.city.value,
      "Email: " + f.email.value,
      "Phone: " + f.phone.value,
      "Profile: " + f.social.value,
      "",
      "Story:",
      f.story.value,
    ].join("\n");

    window.location.href =
      "mailto:" + INBOX +
      "?subject=" + encodeURIComponent("Guest request — Deej Talks: " + f.name.value) +
      "&body=" + encodeURIComponent(body);
  });
})();

/* ---------------------------------------------------------------- year */

document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});
