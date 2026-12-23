/* Site behaviour. Wedding details live in config.js, not here. */
(function () {
  "use strict";
  const C = window.WEDDING_CONFIG;
  if (!C) { document.body.insertAdjacentHTML("afterbegin",
    '<p class="noscript">config.js could not be loaded. Check it for a missing quote or comma.</p>');
    document.documentElement.classList.remove("js", "locked"); return; }

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Colours ---------- */
  Object.entries(C.colours || {}).forEach(([k, v]) => document.documentElement.style.setProperty("--" + k, v));

  /* ---------- Dates ---------- */
  const [year, month, day] = C.date.split("-").map(Number);
  const instant = time => new Date(`${C.date}T${time}:00${C.utcOffset}`);
  const start = instant(C.startTime), end = instant(C.endTime);
  const validDate = !isNaN(start) && !isNaN(end);
  const calendarDate = new Date(Date.UTC(year, month - 1, day));
  const fmt = opts => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...opts }).format(calendarDate);
  const clock = t => { const [h, m] = t.split(":").map(Number);
    return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
  const longDate = validDate ? fmt({ day: "numeric", month: "long", year: "numeric" }) : "[WEDDING DATE]";

  /* ---------- Fill in text ---------- */
  const values = {
    groomName: C.groomName, brideName: C.brideName,
    dateLong: C.dateIsPlaceholder ? "[WEDDING DATE]" : longDate,
    dateFull: validDate ? fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "[WEDDING DATE]",
    venueName: C.venueName, venueAddress: C.venueAddress,
    startLabel: clock(C.startTime), endLabel: clock(C.endTime),
    invitationGreeting: C.invitationGreeting,
    envKicker: C.envelope?.kicker || "You are invited", envButton: C.envelope?.buttonText || "Open Invitation",
    verseText: C.bibleVerse.text, verseRef: C.bibleVerse.reference
  };
  $$("[data-bind]").forEach(el => { el.textContent = values[el.dataset.bind] ?? ""; });
  document.title = `${C.groomName} & ${C.brideName} | Wedding Invitation`;
  C.invitationText.forEach(t => $("#invitationText").append(make("p", "reveal", t)));
  C.thankYouText.forEach(t => $("#thankYouText").append(make("p", "reveal", t)));
  if (C.dateIsPlaceholder) $(".sample-note").hidden = false;

  /* ---------- Calendar (weeks start on Monday) ---------- */
  if (validDate) {
    $("#calTitle").textContent = fmt({ month: "long", year: "numeric" });
    const head = $(".calendar thead").insertRow();
    ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].forEach(d => {
      const th = make("th", "", d); th.scope = "col"; head.append(th); });
    const body = $(".calendar tbody");
    const lead = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
    const count = new Date(Date.UTC(year, month, 0)).getUTCDate();
    let row;
    for (let i = 0; i < Math.ceil((lead + count) / 7) * 7; i++) {
      if (i % 7 === 0) row = body.insertRow();
      const cell = row.insertCell(), n = i - lead + 1;
      if (n < 1 || n > count) continue;
      if (n === day) {
        cell.innerHTML = '<span class="heart"><svg viewBox="0 0 32 30" aria-hidden="true"><path d="M16 29C6 22 1 16 1 9.500C1 4.800 4.600 1 9 1c3 0 5.600 1.700 7 4.300C17.400 2.700 20 1 23 1c4.400 0 8 3.800 8 8.500C31 16 26 22 16 29z"/></svg><b></b></span>';
        $("b", cell).textContent = n;
        cell.setAttribute("aria-label", `${n}, wedding day`);
      } else cell.textContent = n;
    }
  }

  /* ---------- Countdown ---------- */
  const countdown = $("#countdown"), after = $("#afterMessage");
  function tick() {
    const now = Date.now(), left = Math.max(0, start - now);
    if (!validDate || left === 0) {
      countdown.hidden = true; after.hidden = false;
      after.textContent = !validDate ? "The date will be announced soon."
        : now < end ? "Today is the day! Our celebration has begun."
        : "We are married! Thank you for celebrating with us.";
      return;
    }
    countdown.hidden = false; after.hidden = true;
    const s = Math.floor(left / 1000);
    const parts = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    Object.entries(parts).forEach(([k, v]) => { $(`[data-unit="${k}"]`, countdown).textContent = String(v).padStart(2, "0"); });
  }
  tick(); setInterval(tick, 1000);

  /* ---------- Add to Calendar (.ics) ---------- */
  function buildICS() {
    const stamp = d => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const esc = t => String(t).replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");
    const enc = new TextEncoder();
    const fold = line => { let out = "", size = 0;       // lines may not exceed 75 bytes
      for (const ch of line) { const b = enc.encode(ch).length;
        if (size + b > 74) { out += "\r\n "; size = 1; }
        out += ch; size += b; }
      return out; };
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Invitation//EN", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
      `UID:wedding-${stamp(start)}@invitation`, `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
      `SUMMARY:${esc(`Wedding of ${C.groomName} & ${C.brideName}`)}`,
      `LOCATION:${esc(`${C.venueName}, ${C.venueAddress}`)}`,
      `DESCRIPTION:${esc("With love and gratitude, we look forward to celebrating with you.")}`,
      "END:VEVENT", "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";
  }
  $("#icsButton").hidden = !validDate;
  $("#icsButton").addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([buildICS()], { type: "text/calendar;charset=utf-8" }));
    const a = make("a"); a.href = url; a.download = "wedding.ics";
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  });

  /* ---------- Programme timeline ---------- */
  const ICONS = {
    bells: "M6 16h12c-2-2-2-4-2-7a4 4 0 00-8 0c0 3 0 5-2 7zM10 19a2 2 0 004 0M12 3v2",
    heart: "M12 20C5 15 3 12 3 8.5A4.5 4.5 0 0112 7a4.500 4.500 0 019 1.500C21 12 19 15 12 20z",
    music: "M9 18V6l10-2v12M9 18a2.500 2.500 0 11-5 0 2.500 2.500 0 015 0zM19 16a2.500 2.500 0 11-5 0 2.500 2.500 0 015 0z",
    book: "M12 7c-2-2-5-2-8-1v12c3-1 6-1 8 1 2-2 5-2 8-1V6c-3-1-6-1-8 1zM12 7v12",
    rings: "M14.500 15a5.500 5.500 0 11-11 0 5.500 5.500 0 0111 0zM20.500 15a5.500 5.500 0 11-11 0 5.500 5.500 0 0111 0zM7 6l2-3h0l2 3-2 2z",
    dinner: "M3 18h18M5 18a7 7 0 0114 0M12 11V8M10.500 8h3",
    cake: "M4 20h16M5 20v-6h14v6M8 14V9h8v5M12 9V6M12 3v1",
    hands: "M12 20V7c0-2 3-2 3 1l1 5 4 3v4M12 7c0-2-3-2-3 1l-1 5-4 3v4",
    star: "M12 3l2.500 6 6.500.5-5 4.200 1.600 6.300L12 16.600 6.400 20 8 13.700 3 9.500 9.500 9z"
  };
  C.programme.forEach(item => {
    const li = make("li", "reveal"), marker = make("span", "marker");
    marker.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[item.icon] || ICONS.heart}"/></svg>`;
    const time = item.time === "start" ? clock(C.startTime) : item.time === "end" ? clock(C.endTime) : item.time;
    const label = make("span", "time", time || "—");
    if (!time) label.setAttribute("aria-label", "Time to be confirmed");
    li.append(marker, label, make("span", "what", item.title));
    $("#timeline").append(li);
  });

  /* ---------- Background photos (only shown if the file exists) ---------- */
  function tryImage(src, onLoad) {
    if (!src) return;
    const img = new Image(); img.onload = () => onLoad(img); img.src = src;
  }
  tryImage(C.backgrounds.calendar, () => { const bg = $('[data-bg="calendar"]');
    bg.style.backgroundImage = `url("${encodeURI(C.backgrounds.calendar)}")`; bg.classList.add("loaded"); });
  tryImage(C.backgrounds.thankYou, img => { img.alt = `${C.groomName} and ${C.brideName}`; $("#thanksPhoto").replaceChildren(img); });

  /* ---------- Swipe helper ---------- */
  function onSwipe(el, go) {
    let x = null, y = 0, swiped = false;
    el.addEventListener("touchstart", e => { swiped = false; x = e.touches.length === 1 ? e.touches[0].clientX : null; y = e.touches[0].clientY; }, { passive: true });
    el.addEventListener("touchend", e => {
      if (x === null) return;
      const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { swiped = true; go(dx < 0 ? 1 : -1); }
      x = null;
    }, { passive: true });
    // a swipe must not also count as a tap
    el.addEventListener("click", e => { if (swiped) { e.stopPropagation(); e.preventDefault(); swiped = false; } }, true);
  }

  /* ---------- Lightbox ---------- */
  const box = $("#lightbox"), boxImg = $("img", box);
  let boxList = [], boxIndex = 0, opener = null, closeHook = null;
  function boxShow(step) {
    boxIndex = (boxIndex + step + boxList.length) % boxList.length;
    boxImg.src = boxList[boxIndex].src; boxImg.alt = boxList[boxIndex].alt;
  }
  function openBox(list, src, onClose) {
    boxList = list; boxIndex = list.findIndex(i => i.src === src); opener = document.activeElement; closeHook = onClose;
    boxShow(0); box.hidden = false; document.body.style.overflow = "hidden"; $(".lb-close").focus();
    $$(".arrow", box).forEach(b => { b.hidden = list.length < 2; });
  }
  function closeBox() {
    box.hidden = true; document.body.style.overflow = "";
    if (opener) opener.focus({ preventScroll: true });
    if (closeHook) closeHook();
  }
  $(".lb-close").addEventListener("click", closeBox);
  $(".prev", box).addEventListener("click", () => boxShow(-1));
  $(".next", box).addEventListener("click", () => boxShow(1));
  box.addEventListener("click", e => { if (e.target === box) closeBox(); });
  onSwipe(box, boxShow);
  document.addEventListener("keydown", e => {
    if (box.hidden) return;
    if (e.key === "Escape") closeBox();
    if (e.key === "ArrowLeft") boxShow(-1);
    if (e.key === "ArrowRight") boxShow(1);
    if (e.key === "Tab") {       // keep keyboard focus inside the viewer
      const f = $$("button:not([hidden])", box), i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  /* ---------- Gallery sliders (each one is independent) ---------- */
  C.galleries.forEach(gallery => {
    const wrap = make("div", "gallery reveal"), view = make("div", "viewport"), dots = make("div", "slider-dots");
    wrap.setAttribute("role", "group"); wrap.setAttribute("aria-roledescription", "carousel"); wrap.setAttribute("aria-label", gallery.title);
    let index = 0, timer = null, hover = false, focus = false, visible = false, viewing = false, touching = false;

    const slides = gallery.photos.map((src, i) => {
      const slide = make("button", "slide"); slide.type = "button";
      const img = make("img"); img.loading = "lazy"; img.decoding = "async";
      img.alt = `${gallery.title}, photo ${i + 1} of ${gallery.photos.length}`;
      img.onerror = () => {
        slide.classList.add("missing"); slide.setAttribute("aria-label", `${img.alt}: not added yet`);
        const p = make("span", "placeholder");
        p.append(make("i", "", "&"), make("span", "caps", `Photo ${i + 1} goes here`), make("small", "", src));
        slide.replaceChildren(p);
      };
      img.src = src; slide.append(img);
      slide.addEventListener("click", () => {
        if (slide.classList.contains("missing")) return;
        const list = slides.filter(s => !s.classList.contains("missing")).map(s => $("img", s))
          .map(im => ({ src: im.getAttribute("src"), alt: im.alt }));
        viewing = true; schedule();
        openBox(list, src, () => { viewing = false; schedule(); });
      });
      view.append(slide);
      const dot = make("button"); dot.type = "button"; dot.setAttribute("aria-label", `Show photo ${i + 1}`);
      dot.addEventListener("click", () => go(i - index)); dots.append(dot);
      return slide;
    });

    function show() {
      slides.forEach((s, i) => s.classList.toggle("active", i === index));
      [...dots.children].forEach((d, i) => d.setAttribute("aria-current", i === index));
    }
    function go(step) { index = (index + step + slides.length) % slides.length; show(); schedule(); }
    function schedule() {
      clearTimeout(timer);
      if (reduceMotion || hover || focus || touching || viewing || !visible || document.hidden) return;
      timer = setTimeout(() => go(1), C.slideSeconds * 1000);
    }

    [["prev", "‹", -1, "Previous"], ["next", "›", 1, "Next"]].forEach(([cls, sym, step, label]) => {
      const b = make("button", "arrow " + cls, sym); b.type = "button"; b.setAttribute("aria-label", `${label} photo`);
      b.addEventListener("click", () => go(step)); view.append(b);
    });
    onSwipe(view, go);
    wrap.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { hover = true; schedule(); } });
    wrap.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") { hover = false; schedule(); } });
    wrap.addEventListener("focusin", e => { focus = e.target.matches(":focus-visible"); schedule(); });
    wrap.addEventListener("focusout", () => { focus = false; schedule(); });
    wrap.addEventListener("touchstart", () => { touching = true; schedule(); }, { passive: true });
    ["touchend", "touchcancel"].forEach(t => wrap.addEventListener(t, () => { touching = false; schedule(); }, { passive: true }));
    wrap.addEventListener("keydown", e => { if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowRight") go(1); });
    document.addEventListener("visibilitychange", schedule);
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; schedule(); }, { threshold: 0.3 }).observe(wrap);

    wrap.append(make("h3", "", gallery.title), view, dots);
    $("#galleries").append(wrap); show();
  });

  /* ---------- Intro video (always muted) ---------- */
  const video = $("#heroVideo");
  video.muted = true; video.defaultMuted = true;
  video.addEventListener("volumechange", () => { if (!video.muted) video.muted = true; });
  if (C.video.poster) { video.poster = C.video.poster;
    tryImage(C.video.poster, () => { $(".hero").style.backgroundImage = `url("${encodeURI(C.video.poster)}")`; video.classList.add("ready"); }); }
  video.addEventListener("loadeddata", () => video.classList.add("ready"));
  video.addEventListener("error", () => video.classList.remove("ready"));
  video.src = C.video.src;
  const playVideo = () => { if (!reduceMotion) video.play().catch(() => {}); };
  if (reduceMotion) video.removeAttribute("autoplay");
  playVideo();
  document.addEventListener("visibilitychange", () => { if (!document.hidden) playVideo(); });

  /* ---------- Background music ---------- */
  const audio = $("#music"), sound = $("#soundButton");
  let fade = null, wantsMusic = true;
  const setButton = on => { sound.setAttribute("aria-pressed", on); sound.setAttribute("aria-label", on ? "Mute music" : "Play music"); };
  function fadeIn() {
    clearInterval(fade);
    const target = Math.min(1, Math.max(0, C.music.volume)), began = performance.now();
    audio.volume = 0;          // iPhones ignore this and use the phone's volume buttons
    fade = setInterval(() => {
      const p = Math.min(1, (performance.now() - began) / (C.music.fadeSeconds * 1000 || 1));
      audio.volume = target * p; if (p === 1) clearInterval(fade);
    }, 80);
  }
  function startMusic() {
    wantsMusic = true; audio.muted = false;
    if (!audio.paused) { setButton(true); return; }
    audio.volume = 0;
    audio.play().then(() => { fadeIn(); setButton(true); stopWaiting(); }).catch(() => setButton(false));
  }
  const GESTURES = ["pointerdown", "pointerup", "touchend", "click", "keydown"];
  const firstGesture = e => { if (wantsMusic && audio.paused && !sound.contains(e.target)) startMusic(); playVideo(); };
  function stopWaiting() { GESTURES.forEach(g => document.removeEventListener(g, firstGesture, true)); }
  GESTURES.forEach(g => document.addEventListener(g, firstGesture, true));
  sound.addEventListener("click", () => {
    if (audio.paused || audio.muted) startMusic();
    else { wantsMusic = false; audio.muted = true; setButton(false); stopWaiting(); }
  });
  audio.addEventListener("error", () => { sound.hidden = true; stopWaiting(); });
  audio.src = C.music.src;
  startMusic();

  /* ---------- Opening envelope ---------- */
  const root = document.documentElement, screen = $("#envelopeScreen");
  if (C.envelope?.enabled === false) root.classList.remove("locked");
  if (!root.classList.contains("locked")) screen.remove();
  else {
    let opening = false;
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const finish = () => {
      root.classList.remove("locked");
      window.scrollTo({ top: 0, behavior: "instant" });
      // replay the intro text animation now that it can be seen
      const text = $(".hero-text"); text.style.animation = "none"; void text.offsetWidth; text.style.animation = "";
      screen.classList.add("leaving");
      $("#home").focus({ preventScroll: true });
      setTimeout(() => screen.remove(), reduceMotion ? 0 : 1300);
    };
    const open = () => {
      if (opening) return;
      opening = true;
      try { sessionStorage.setItem("invitationOpened", "1"); } catch (e) {}
      if (wantsMusic) startMusic();           // this tap lets the browser play sound
      playVideo();
      $("#openButton").disabled = true;
      screen.classList.add("opening");
      setTimeout(finish, reduceMotion ? 200 : 3300);
    };
    $("#envelope").addEventListener("click", open);
    $("#openButton").addEventListener("click", open);
  }
  $("#home").tabIndex = -1;

  /* ---------- Directions ---------- */
  const directions = $("#directions");
  const hasAddress = C.venueAddress && !/^\[.*\]$/.test(C.venueAddress.trim());
  if (C.mapsLink || hasAddress) {
    const venue = /^\[.*\]$/.test(C.venueName.trim()) ? "" : C.venueName + ", ";
    directions.href = C.mapsLink || "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(venue + C.venueAddress);
  } else {
    directions.setAttribute("aria-disabled", "true"); directions.tabIndex = 0; directions.setAttribute("role", "button");
    const say = () => { $("#directionsNote").textContent = "Directions will be available once the venue address is added."; };
    directions.addEventListener("click", say);
    directions.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); say(); } });
  }

  /* ---------- RSVP ---------- */
  const form = $("#rsvpForm"), status = $("#rsvpStatus"), guests = $("#guests"), submit = $("button[type=submit]", form);
  for (let i = 1; i <= C.rsvp.maxGuests; i++) guests.add(new Option(i, i));
  form.addEventListener("change", () => {
    const no = form.elements.attending.value === "Not attending";
    $("#guestsField").hidden = no; guests.disabled = no;
  });
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const { provider, endpoint } = C.rsvp;
    const url = provider === "netlify" ? "/" : provider === "endpoint" ? endpoint : "";
    if (!url) {
      status.textContent = "Online RSVP isn't connected yet, so your reply has NOT been sent. Please contact the couple directly.";
      return;
    }
    const data = new URLSearchParams(new FormData(form));
    if (guests.disabled) data.set("guests", "0");
    submit.disabled = true; status.textContent = "Sending…";
    try {
      const res = await fetch(url, { method: "POST", headers: { Accept: "application/json" }, body: data });
      if (!res.ok) throw new Error(res.status);
      if (provider === "endpoint") {      // some services report failure inside a normal reply
        const reply = await res.json();
        if (reply.ok === false || reply.result === "error") throw new Error("rejected");
      }
      form.reset(); $("#guestsField").hidden = false; guests.disabled = false;
      status.textContent = "Thank you. Your RSVP has been sent.";
    } catch (err) {
      status.textContent = "Sorry, we couldn't confirm that your RSVP was sent. Please try again or contact the couple.";
    } finally { submit.disabled = false; }
  });

  /* ---------- Scroll animations and navigation ---------- */
  const reveal = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("in"); reveal.unobserve(en.target); }
  }), { threshold: 0.12 });
  $$(".reveal").forEach(el => reveal.observe(el));

  const nav = $(".dots-nav"), links = $$("a", nav);
  const spy = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    links.forEach(a => { const on = a.hash === "#" + en.target.id; a.classList.toggle("active", on);
      on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); });
    nav.classList.toggle("show", en.target.id !== "home");
  }), { rootMargin: "-50% 0px -50% 0px" });
  $$("main > section").forEach(s => spy.observe(s));
})();
