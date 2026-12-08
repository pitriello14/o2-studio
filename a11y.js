// Accessibility panel (IS 5568 / Regulation 35 comfort tool).
// It only toggles classes on <html>; it never changes the page content.
(function () {
  const KEY = "o2-a11y";
  const root = document.documentElement;
  const SIZES = [0, 115, 130, 150];
  let prefs = {};
  try { prefs = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) {}

  const apply = () => {
    SIZES.slice(1).forEach((s) => root.classList.toggle("a11y-text-" + s, prefs.text === s));
    ["contrast", "links", "font", "motion"].forEach((k) => root.classList.toggle("a11y-" + k, !!prefs[k]));
    try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {}
    sync();
  };

  // Panel markup
  const wrap = document.createElement("div");
  wrap.className = "a11y";
  wrap.innerHTML = `
    <button class="a11y__trigger" type="button" aria-expanded="false" aria-controls="a11y-panel" aria-keyshortcuts="Alt+A" aria-label="תפריט נגישות (Alt+A)">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.5" r="2"/><path d="M4 8.5c2.6.8 5.3 1.2 8 1.2s5.4-.4 8-1.2M12 9.7V15m0 0-3 6m3-6 3 6"/></svg>
    </button>
    <div class="a11y__panel" id="a11y-panel" role="dialog" aria-modal="false" aria-labelledby="a11y-title" hidden>
      <div class="a11y__head">
        <h2 id="a11y-title">נגישות</h2>
        <button class="a11y__close" type="button" aria-label="סגירת תפריט הנגישות">×</button>
      </div>
      <div class="a11y__grid">
        <button type="button" data-a="text"></button>
        <button type="button" data-a="contrast" aria-pressed="false">ניגודיות גבוהה</button>
        <button type="button" data-a="links" aria-pressed="false">הדגשת קישורים</button>
        <button type="button" data-a="font" aria-pressed="false">גופן קריא</button>
        <button type="button" data-a="motion" aria-pressed="false">עצירת אנימציות</button>
        <button type="button" data-a="reset">איפוס</button>
      </div>
      <a class="a11y__link" href="accessibility.html">הצהרת נגישות</a>
    </div>
    <p class="sr-only" role="status" aria-live="polite"></p>`;
  document.body.appendChild(wrap);

  const trigger = wrap.querySelector(".a11y__trigger");
  const panel = wrap.querySelector(".a11y__panel");
  const live = wrap.querySelector("[role=status]");
  const textBtn = wrap.querySelector('[data-a="text"]');
  const heroBtn = document.querySelector(".motion-btn");

  function sync() {
    if (!textBtn) return;
    textBtn.textContent = "גודל טקסט: " + (prefs.text ? prefs.text + "%" : "רגיל");
    wrap.querySelectorAll("[aria-pressed]").forEach((b) => b.setAttribute("aria-pressed", String(!!prefs[b.dataset.a])));
    if (heroBtn) {
      heroBtn.setAttribute("aria-pressed", String(!!prefs.motion));
      heroBtn.setAttribute("aria-label", prefs.motion ? "הפעלת התמונות המתחלפות" : "עצירת התמונות המתחלפות");
    }
  }

  const open = (on) => {
    panel.hidden = !on;
    trigger.setAttribute("aria-expanded", String(on));
    if (on) panel.querySelector("button").focus();
  };

  trigger.addEventListener("click", () => open(panel.hidden));
  wrap.querySelector(".a11y__close").addEventListener("click", () => { open(false); trigger.focus(); });
  wrap.querySelector(".a11y__grid").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const a = b.dataset.a;
    if (a === "text") prefs.text = SIZES[(SIZES.indexOf(prefs.text || 0) + 1) % SIZES.length] || undefined;
    else if (a === "reset") prefs = {};
    else prefs[a] = !prefs[a];
    apply();
    live.textContent = a === "reset" ? "ההגדרות אופסו" : b.textContent + (b.hasAttribute("aria-pressed") ? (prefs[a] ? " פעיל" : " כבוי") : "");
  });
  if (heroBtn) heroBtn.addEventListener("click", () => { prefs.motion = !prefs.motion; apply(); });

  document.addEventListener("keydown", (e) => {
    if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.code === "KeyA") { e.preventDefault(); open(panel.hidden); }
    if (e.key === "Escape" && !panel.hidden) { open(false); trigger.focus(); }
  });

  apply();
})();
