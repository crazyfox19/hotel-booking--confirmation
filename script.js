/* ============================================================
   Maison Soleil — interactions
   ============================================================ */

(function () {
  "use strict";

  /* ---------- Mobile navigation menu ---------- */
  var body = document.body;
  var openBtn = document.querySelector("[data-menu-open]");
  var closeEls = document.querySelectorAll("[data-menu-close]");

  function openMenu() {
    body.classList.add("menu-open");
    if (openBtn) openBtn.setAttribute("aria-expanded", "true");
  }
  function closeMenu() {
    body.classList.remove("menu-open");
    if (openBtn) openBtn.setAttribute("aria-expanded", "false");
  }

  if (openBtn) openBtn.addEventListener("click", openMenu);
  closeEls.forEach(function (el) { el.addEventListener("click", closeMenu); });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

  /* ---------- Copy Wi-Fi password ---------- */
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy") || "";
      var label = btn.querySelector(".copy-btn__label");
      var original = label ? label.textContent : "Copy";

      function done() {
        if (label) label.textContent = "Copied";
        btn.classList.add("is-copied");
        setTimeout(function () {
          if (label) label.textContent = original;
          btn.classList.remove("is-copied");
        }, 1800);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(fallback);
      } else {
        fallback();
      }

      function fallback() {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        try { document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(ta);
        done();
      }
    });
  });

  /* ---------- Print receipt ---------- */
  var printBtn = document.querySelector("[data-print]");
  if (printBtn) printBtn.addEventListener("click", function () { window.print(); });

  /* ---------- Add to calendar (.ics download) ---------- */
  var calBtn = document.querySelector("[data-calendar]");
  if (calBtn) {
    calBtn.addEventListener("click", function () {
      var ics = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Maison Soleil//Booking//EN",
        "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT",
        "UID:ms-2026-0421-ah@maisonsoleil.fr",
        "DTSTAMP:20260101T000000Z",
        "DTSTART:20260425T150000",
        "DTEND:20260429T110000",
        "SUMMARY:Stay at Maison Soleil — La Garrigue",
        "LOCATION:12 Rue des Oliviers\\, Cassis",
        "DESCRIPTION:Booking № MS-2026 / 0421-AH. Total paid €730.40.",
        "END:VEVENT",
        "END:VCALENDAR"
      ].join("\r\n");

      var blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "maison-soleil-stay.ics";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }
  /* ---------- Card stack fan-out (touch + keyboard friendly) ---------- */
  var cards = document.querySelector(".cards");
  if (cards) {
    function setPressed(state) {
      cards.setAttribute("aria-pressed", state ? "true" : "false");
    }
    function toggleFan() {
      var on = cards.classList.toggle("is-fanned");
      setPressed(on);
    }

    // Keyboard activation (role="button")
    cards.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleFan();
      }
    });

    // Touch devices have no hover — a tap toggles the fan state.
    // Pointer devices keep the CSS :hover behaviour, so we only attach
    // the tap handler where hover isn't available.
    var canHover = window.matchMedia
      ? window.matchMedia("(hover: hover) and (pointer: fine)").matches
      : false;
    if (!canHover) {
      cards.addEventListener("click", toggleFan);
    }
  }

  /* ---------- Messages compose (demo) ---------- */
  var compose = document.querySelector(".compose");
  if (compose) {
    var composeInput = compose.querySelector(".compose__input");
    var thread = document.querySelector(".thread");
    compose.addEventListener("submit", function (e) {
      e.preventDefault();
      var text = (composeInput && composeInput.value || "").trim();
      if (!text || !thread) return;
      var now = new Date();
      var hh = String(now.getHours()).padStart(2, "0");
      var mm = String(now.getMinutes()).padStart(2, "0");
      var bubble = document.createElement("div");
      bubble.className = "bubble bubble--guest";
      var para = document.createElement("p");
      para.className = "bubble__text";
      para.textContent = text;
      var time = document.createElement("span");
      time.className = "bubble__time";
      time.textContent = hh + ":" + mm;
      bubble.appendChild(para);
      bubble.appendChild(time);
      thread.appendChild(bubble);
      thread.scrollTop = thread.scrollHeight;
      composeInput.value = "";
      composeInput.focus();
    });
  }
})();
