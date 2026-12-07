// Studio O2 — small, dependency-free interactions.

// TODO before launch: the owner's WhatsApp number, international format, digits only (e.g. 972501234567).
const WHATSAPP_NUMBER = "";

document.documentElement.classList.add("js");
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
    const vh = window.innerHeight;
    lbTiles.forEach((tile, i) => {
      const r = tile.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      // -1 when the tile enters at the bottom, +1 when it leaves at the top
      const p = ((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2);
      const strength = i % 2 ? 8 : 10.5; // neighbours move at different speeds
      const t = `translate3d(0, ${(-p * strength).toFixed(2)}%, 0)`;
      tile.querySelectorAll("img").forEach((img) => { img.style.transform = t; });
    });
    lbTick = false;
  };
  window.addEventListener("scroll", () => { if (!lbTick) { requestAnimationFrame(parallax); lbTick = true; } }, { passive: true });
  window.addEventListener("resize", parallax);
  parallax();
}

// Street luxury slideshow inside the lookbook
const showSlides = [...document.querySelectorAll(".lb__slide")];
if (showSlides.length > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let s = 0;
  let showTimer = null;
  const showNext = () => {
    showSlides[s].classList.remove("is-active");
    s = (s + 1) % showSlides.length;
    showSlides[s].classList.add("is-active");
  };
  const showStart = () => { if (!showTimer) showTimer = setInterval(showNext, 3200); };
  const showStop = () => { clearInterval(showTimer); showTimer = null; };
  document.addEventListener("visibilitychange", () => (document.hidden ? showStop() : showStart()));
  showStart();
}

// Hero slideshow: swap every ~5s with a slow crossfade; pauses when the tab is hidden or motion is reduced
const slides = [...document.querySelectorAll(".hero__img")];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (slides.length > 1 && !reduceMotion) {
  let current = 0;
  let timer = null;
  const next = () => {
    slides[current].classList.remove("is-active");
    current = (current + 1) % slides.length;
    slides[current].classList.add("is-active");
  };
  const start = () => { if (!timer) timer = setInterval(next, 5200); };
  const stop = () => { clearInterval(timer); timer = null; };
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  start();
}
