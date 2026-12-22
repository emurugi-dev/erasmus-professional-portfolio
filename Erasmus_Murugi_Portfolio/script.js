/* =====================================================
   CONTENTS
   1. Settings (edit here first)
   2. Page menu
   3. Phone menu
   4. Back and Next buttons
   5. Home slider
   6. Expanding cards
   7. Start
===================================================== */


/* 1. SETTINGS ======================================= */
const SETTINGS = {
  siteName: "Erasmus Wahome",
  slideDelayMs: 5500,
  swipeDistancePx: 40,
  phoneBreakpointPx: 820,
  glowDelayMs: 260          /* how long a Back / Next button glows before the page changes */
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");


/* 2. PAGE MENU ====================================== */
const pageElements = document.querySelectorAll(".page");
const menuLinks = document.querySelectorAll("#main-nav a");
const contentElement = document.getElementById("content");
const pageIds = Array.from(pageElements, (page) => page.id);

function showPage(pageId) {
  if (!pageIds.includes(pageId)) { pageId = "home"; }

  pageElements.forEach((page) => { page.hidden = page.id !== pageId; });

  menuLinks.forEach((link) => {
    const isCurrent = link.getAttribute("href") === "#" + pageId;
    link.classList.toggle("active", isCurrent);
    if (isCurrent) { link.setAttribute("aria-current", "page"); }
    else { link.removeAttribute("aria-current"); }
  });

  contentElement.scrollTop = 0;
  window.scrollTo(0, 0);

  const pageName = menuLinks[pageIds.indexOf(pageId)].textContent;
  document.title = (pageId === "home" ? SETTINGS.siteName : pageName + " | " + SETTINGS.siteName) + " | Portfolio";

  setPhoneMenuOpen(false);
  setSliderRunning(pageId === "home");
}

function showPageFromAddress() {
  showPage(location.hash.replace("#", "") || "home");
}

window.addEventListener("hashchange", showPageFromAddress);


/* 3. PHONE MENU ===================================== */
const sidebarElement = document.querySelector(".sidebar");
const menuToggleButton = document.getElementById("sidebar-toggle");

function setPhoneMenuOpen(isOpen) {
  sidebarElement.classList.toggle("menu-open", isOpen);
  menuToggleButton.setAttribute("aria-expanded", String(isOpen));
  menuToggleButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
}

menuToggleButton.addEventListener("click", () => {
  setPhoneMenuOpen(!sidebarElement.classList.contains("menu-open"));
});

/* also closes the menu when the visitor taps the page they are already on */
menuLinks.forEach((link) => link.addEventListener("click", () => setPhoneMenuOpen(false)));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") { setPhoneMenuOpen(false); }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > SETTINGS.phoneBreakpointPx) { setPhoneMenuOpen(false); }
});


/* 4. BACK AND NEXT BUTTONS ==========================
   A Back / Next bar is added at the bottom of every page, following the menu order.
   Home has Next only. The last page has Back only. */
function createArrow(symbol) {
  const arrow = document.createElement("span");
  arrow.className = "page-nav-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = symbol;
  return arrow;
}

function createPageNavLink(menuLink, direction) {
  const isBack = direction === "back";
  const link = document.createElement("a");
  const name = document.createElement("span");

  link.className = "page-nav-link page-nav-" + direction;
  link.href = menuLink.getAttribute("href");
  link.setAttribute("aria-label", (isBack ? "Back to " : "Next: ") + menuLink.textContent);

  name.className = "page-nav-name";
  name.textContent = ": " + menuLink.textContent;

  link.append(...(isBack
    ? [createArrow("\u2190"), "Back", name]
    : ["Next", name, createArrow("\u2192")]));
  return link;
}

pageElements.forEach((page, index) => {
  const bar = document.createElement("nav");
  bar.className = "page-nav";
  bar.setAttribute("aria-label", "Previous and next section");

  if (menuLinks[index - 1]) { bar.append(createPageNavLink(menuLinks[index - 1], "back")); }
  if (menuLinks[index + 1]) { bar.append(createPageNavLink(menuLinks[index + 1], "next")); }

  page.append(bar);
});

/* The button glows briefly, then the page changes, so the glow is seen even on a quick tap.
   Ctrl / Cmd / Shift clicks keep their normal browser behaviour. */
contentElement.addEventListener("click", (event) => {
  const link = event.target.closest(".page-nav-link");
  const isPlainClick = event.button === 0 && !(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey);
  if (!link || !isPlainClick) { return; }

  event.preventDefault();
  link.classList.add("glow");
  setTimeout(() => {
    link.classList.remove("glow");
    location.hash = link.getAttribute("href");
  }, prefersReducedMotion.matches ? 0 : SETTINGS.glowDelayMs);
});

/* lets iPhones and iPads show the pressed (glow) state while a finger is down */
document.addEventListener("touchstart", () => {}, { passive: true });


/* 5. HOME SLIDER ==================================== */
const sliderElement = document.getElementById("slider");
const sliderTrack = document.getElementById("slider-track");
const sliderDotsBox = document.getElementById("slider-dots");
const slideElements = sliderTrack.querySelectorAll(".slide");
const slideCount = slideElements.length;
const sliderDots = [];
let currentSlide = 0;
let sliderTimer = null;
let sliderRunning = true;

function showSlide(slideNumber) {
  currentSlide = (slideNumber + slideCount) % slideCount;
  sliderTrack.style.transform = "translateX(-" + currentSlide * 100 + "%)";

  sliderDots.forEach((dot, number) => dot.classList.toggle("active", number === currentSlide));

  slideElements.forEach((slide, number) => {
    const video = slide.querySelector("video");
    if (!video) { return; }
    if (number === currentSlide && sliderRunning) { video.play().catch(() => {}); }
    else { video.pause(); }
  });
}

function stopSlider() { clearInterval(sliderTimer); }

function startSlider() {
  stopSlider();
  if (prefersReducedMotion.matches) { return; }
  sliderTimer = setInterval(() => showSlide(currentSlide + 1), SETTINGS.slideDelayMs);
}

function restartSlider() { if (sliderRunning) { startSlider(); } }

function setSliderRunning(isRunning) {
  sliderRunning = isRunning;
  showSlide(currentSlide);
  if (isRunning) { startSlider(); } else { stopSlider(); }
}

/* a visitor's own move (arrow, dot or swipe) also restarts the timer */
function goToSlide(slideNumber) {
  showSlide(slideNumber);
  restartSlider();
}

for (let number = 0; number < slideCount; number++) {
  const dot = document.createElement("button");
  dot.setAttribute("aria-label", "Go to slide " + (number + 1));
  dot.addEventListener("click", () => goToSlide(number));
  sliderDotsBox.append(dot);
  sliderDots.push(dot);
}

document.getElementById("slider-prev").addEventListener("click", () => goToSlide(currentSlide - 1));
document.getElementById("slider-next").addEventListener("click", () => goToSlide(currentSlide + 1));
sliderElement.addEventListener("mouseenter", stopSlider);
sliderElement.addEventListener("mouseleave", restartSlider);

/* swipe on touch screens */
let swipeStartX = null;

sliderElement.addEventListener("touchstart", (event) => {
  swipeStartX = event.touches[0].clientX;
}, { passive: true });

sliderElement.addEventListener("touchend", (event) => {
  if (swipeStartX === null) { return; }
  const distance = event.changedTouches[0].clientX - swipeStartX;
  if (Math.abs(distance) > SETTINGS.swipeDistancePx) { goToSlide(currentSlide + (distance < 0 ? 1 : -1)); }
  swipeStartX = null;
});


/* 6. EXPANDING CARDS ================================
   Tap, click or Enter keeps a card open ("open").
   A mouse pointer opens it while hovering ("hovering"). */
function setCardOpen(card, isOpen) {
  card.classList.toggle("open", isOpen);
  card.setAttribute("aria-expanded", String(isOpen));
}

function toggleCard(card) {
  setCardOpen(card, !card.classList.contains("open"));
}

document.querySelectorAll(".expand-card").forEach((card) => {
  card.setAttribute("tabindex", "0");
  card.setAttribute("role", "button");
  card.setAttribute("aria-expanded", "false");

  card.addEventListener("click", (event) => {
    if (!event.target.closest("a")) { toggleCard(card); }
  });

  card.addEventListener("keydown", (event) => {
    if (event.target === card && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      toggleCard(card);
    }
  });

  card.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") { card.classList.add("hovering"); }
  });
  card.addEventListener("pointerleave", () => card.classList.remove("hovering"));
});


/* 7. START ========================================== */
showSlide(0);
startSlider();
showPageFromAddress();
