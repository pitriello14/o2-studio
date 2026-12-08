// Studio O2 — small, dependency-free interactions.

// TODO before launch: the owner's WhatsApp number, international format, digits only (e.g. 972501234567).
const WHATSAPP_NUMBER = "972526763598";

document.documentElement.classList.add("js");
// "Stop animations": OS setting or the accessibility panel / hero pause button
const motionOff = () => document.documentElement.classList.contains("a11y-motion") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
document.getElementById("year").textContent = new Date().getFullYear();

// Intro: show once per session, and never let it block the page
const intro = document.querySelector(".intro");
if (intro) {
  try { sessionStorage.setItem("o2-intro", "1"); } catch (e) {}
  setTimeout(() => intro.remove(), 1400);
}

// WhatsApp links with a prefilled message
document.querySelectorAll(".js-wa").forEach((a) => {
  const msg = encodeURIComponent(a.dataset.msg || "היי Studio O2");
  a.href = WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}` : `https://wa.me/?text=${msg}`;
  a.target = "_blank";
  a.rel = "noopener";
});

// Header background + floating WhatsApp after the hero
const header = document.querySelector(".header");
const waFloat = document.querySelector(".wa-float");
let ticking = false;
const onScroll = () => {
  const y = window.scrollY;
  header.classList.toggle("is-scrolled", y > 40);
  waFloat.classList.toggle("is-visible", y > window.innerHeight * 0.6);
  ticking = false;
};
window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
onScroll();

// Mobile menu
const menuBtn = document.querySelector(".menu-btn");
const menu = document.getElementById("mobile-menu");
const setMenu = (open) => {
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "סגור תפריט" : "פתח תפריט");
  menu.hidden = !open;
  document.body.style.overflow = open ? "hidden" : "";
  document.body.classList.toggle("menu-open", open);
};
menuBtn.addEventListener("click", () => setMenu(menu.hidden));
menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { setMenu(false); menuBtn.focus(); } });

// Scroll reveal with a light stagger
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const siblings = [...el.parentElement.querySelectorAll(":scope > .reveal")];
      el.style.setProperty("--d", `${Math.min(siblings.indexOf(el), 5) * 0.07}s`);
      el.classList.add("is-in");
      io.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("is-in"));
}

// Lookbook: wipe reveal + scroll parallax (images drift inside their frames)
const lbItems = document.querySelectorAll(".lb__tile, .lb__line");
if ("IntersectionObserver" in window) {
  const lbIo = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      lbIo.unobserve(entry.target);
    });
  }, { threshold: 0.15 });
  lbItems.forEach((el) => lbIo.observe(el));
} else {
  lbItems.forEach((el) => el.classList.add("is-in"));
}

const lbTiles = [...document.querySelectorAll(".lb__tile")];
if (lbTiles.length && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let lbTick = false;
  const parallax = () => {
    lbTick = false;
    if (motionOff()) { lbTiles.forEach((t) => t.querySelectorAll("img").forEach((img) => { img.style.transform = ""; })); return; }
    const vh = window.innerHeight;
    lbTiles.forEach((tile, i) => {
      const r = tile.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      // -1 when the tile enters at the bottom, +1 when it leaves at the top
      const p = ((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2);
      const strength = i % 2 ? 7 : 8; // neighbours move at different speeds
      const t = `translate3d(0, ${(-p * strength).toFixed(2)}%, 0)`;
      tile.querySelectorAll("img").forEach((img) => { img.style.transform = t; });
    });
    lbTick = false;
  };
  window.addEventListener("scroll", () => { if (!lbTick) { requestAnimationFrame(parallax); lbTick = true; } }, { passive: true });
  window.addEventListener("resize", parallax);
  parallax();
}

// Street luxury slideshow: slides sideways every 3s, swipeable, loops seamlessly
const track = document.querySelector(".lb__track");
if (track) {
  const real = track.children.length;
  [...track.children].forEach((s) => { const c = s.cloneNode(true); c.setAttribute("aria-hidden", "true"); track.appendChild(c); }); // clones for a seamless loop
  const dots = [...document.querySelectorAll(".lb__dots i")];
  let idx = 0;
  let showTimer = null;
  const go = (n, anim = true) => {
    track.classList.toggle("no-anim", !anim);
    idx = n;
    const step = (track.children[0].offsetWidth / track.offsetWidth) * 100; // 1 slide on phones, 3 on desktop
    track.style.transform = `translate3d(${-idx * step}%, 0, 0)`;
    dots.forEach((d, i) => d.classList.toggle("is-on", i === idx % real));
  };
  track.addEventListener("transitionend", (e) => {
    if (e.target !== track) return;
    if (idx === real) { go(0, false); void track.offsetWidth; track.classList.remove("no-anim"); }
  });
  const next = (auto) => { if (auto === true && motionOff()) return; if (idx < real) go(idx + 1); };
  const prev = () => { if (idx === 0) { go(real, false); void track.offsetWidth; } go(idx - 1); };
  const showStart = () => { if (!showTimer) showTimer = setInterval(() => next(true), 3200); };
  const showStop = () => { clearInterval(showTimer); showTimer = null; };
  document.addEventListener("visibilitychange", () => (document.hidden ? showStop() : showStart()));
  // Swipe
  let x0 = null;
  track.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; showStop(); }, { passive: true });
  track.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) { dx < 0 ? next() : prev(); }
    x0 = null;
    showStart();
  });
  window.addEventListener("resize", () => go(idx, false));
  showStart();
}

// Hero slideshow: swap every ~5s with a slow crossfade; pauses when the tab is hidden or motion is reduced
const slides = [...document.querySelectorAll(".hero__img")];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (slides.length > 1 && !reduceMotion) {
  let current = 0;
  let timer = null;
  const next = () => {
    if (motionOff()) return;
    slides[current].classList.remove("is-active");
    current = (current + 1) % slides.length;
    slides[current].classList.add("is-active");
  };
  const start = () => { if (!timer) timer = setInterval(next, 5200); };
  const stop = () => { clearInterval(timer); timer = null; };
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  start();
}
