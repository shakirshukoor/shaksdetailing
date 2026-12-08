const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");

const setMenuOpen = (isOpen) => {
  navLinks.classList.toggle("open", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
};

menuButton.addEventListener("click", () => {
  setMenuOpen(menuButton.getAttribute("aria-expanded") !== "true");
});

navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    setMenuOpen(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuButton.focus();
  }
});

document.addEventListener("click", (event) => {
  if (
    menuButton.getAttribute("aria-expanded") === "true" &&
    !event.target.closest(".nav")
  ) {
    setMenuOpen(false);
  }
});

const sectionLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
const navigableSections = sectionLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;

        for (const link of sectionLinks) {
          if (link.getAttribute("href") === `#${entry.target.id}`) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        }
      }
    },
    { rootMargin: "-30% 0px -60% 0px" },
  );

  navigableSections.forEach((section) => sectionObserver.observe(section));
}

const revealElements = [
  ...document.querySelectorAll(".section"),
  ...document.querySelectorAll(".catalog-item, .why-card"),
];

revealElements.forEach((element, index) => {
  element.classList.add("reveal-ready");
  element.style.setProperty("--reveal-index", String(index % 6));
});

if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0.08 },
  );

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

const serviceFilters = document.querySelectorAll(".service-filter");
const serviceCards = document.querySelectorAll(".catalog-item");
const serviceResults = document.querySelector(".service-results");

serviceFilters.forEach((filter) => {
  filter.addEventListener("click", () => {
    const category = filter.dataset.filter;

    serviceFilters.forEach((button) => {
      const isActive = button === filter;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    serviceCards.forEach((card) => {
      card.hidden = category !== "all" && card.dataset.category !== category;
    });

    const visibleCount = [...serviceCards].filter((card) => !card.hidden).length;
    serviceResults.textContent = category === "all"
      ? `Showing all ${visibleCount} services.`
      : `Showing ${visibleCount} ${filter.textContent.toLowerCase()} services.`;
  });
});

const reviewSlides = [...document.querySelectorAll(".review-slide")];
const reviewPosition = document.querySelector(".review-position");
const reviewCarousel = document.querySelector(".review-carousel");
let activeReviewIndex = 0;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let reviewTimer;

const showReview = (index) => {
  activeReviewIndex = (index + reviewSlides.length) % reviewSlides.length;

  reviewSlides.forEach((slide, slideIndex) => {
    const isActive = slideIndex === activeReviewIndex;
    slide.hidden = !isActive;
    slide.classList.toggle("is-active", isActive);
    slide.setAttribute("aria-hidden", String(!isActive));
  });

  reviewPosition.textContent = `${activeReviewIndex + 1} / ${reviewSlides.length}`;
};

const stopReviewTimer = () => {
  window.clearInterval(reviewTimer);
  reviewTimer = undefined;
};

const startReviewTimer = () => {
  stopReviewTimer();
  if (
    reduceMotion.matches ||
    document.hidden ||
    reviewCarousel.matches(":hover") ||
    reviewCarousel.contains(document.activeElement) ||
    reviewSlides.length < 2
  ) return;
  reviewTimer = window.setInterval(() => {
    showReview(activeReviewIndex + 1);
  }, 7000);
};

let swipeStart;
reviewCarousel.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse" && event.button !== 0) return;
  swipeStart = { x: event.clientX, y: event.clientY };
  reviewCarousel.setPointerCapture(event.pointerId);
});

reviewCarousel.addEventListener("pointerup", (event) => {
  if (!swipeStart) return;

  const deltaX = event.clientX - swipeStart.x;
  const deltaY = event.clientY - swipeStart.y;
  swipeStart = undefined;

  if (Math.abs(deltaX) < 50 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
  showReview(activeReviewIndex + (deltaX < 0 ? 1 : -1));
  startReviewTimer();
});

reviewCarousel.addEventListener("pointercancel", () => {
  swipeStart = undefined;
});

reviewCarousel.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  showReview(activeReviewIndex + (event.key === "ArrowRight" ? 1 : -1));
});

reviewCarousel.addEventListener("mouseenter", stopReviewTimer);
reviewCarousel.addEventListener("mouseleave", startReviewTimer);
reviewCarousel.addEventListener("focusin", stopReviewTimer);
reviewCarousel.addEventListener("focusout", (event) => {
  if (!reviewCarousel.contains(event.relatedTarget)) startReviewTimer();
});
document.addEventListener("visibilitychange", startReviewTimer);
reduceMotion.addEventListener("change", startReviewTimer);

startReviewTimer();
