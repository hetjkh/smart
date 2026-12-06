if (typeof window.Lenis === "function") {
  new window.Lenis({
    autoRaf: true,
    anchors: true,
    allowNestedScroll: true
  });
}

if ("IntersectionObserver" in window && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  }, { rootMargin: "48px 0px" });

  document.addEventListener("focusin", (event) => {
    const target = event.target.closest('[data-reveal="item"]');
    if (!target) return;

    target.classList.add("is-visible", "reveal-immediate");
    observer.unobserve(target);
  });

  document.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));
  document.documentElement.classList.add("has-scroll-reveals");
}

document.querySelectorAll("[data-review-carousel]").forEach((root) => {
  const viewport = root.querySelector(".review-viewport");
  const track = root.querySelector(".review-track");
  const slides = [...track.children];
  const current = root.querySelector("[data-review-current]");
  const total = root.querySelector("[data-review-total]");
  const fill = root.querySelector("[data-review-fill]");
  const motionOk = matchMedia("(prefers-reduced-motion: no-preference)").matches;
  let index = 0;
  let timer = 0;
  let userMoved = false;

  total.textContent = String(slides.length).padStart(2, "0");

  function step() {
    return slides[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap) || 0);
  }

  function paint() {
    slides.forEach((slide, i) => {
      const active = i === index;
      slide.classList.toggle("is-current", active);
      slide.setAttribute("aria-hidden", active ? "false" : "true");
    });
    current.textContent = String(index + 1).padStart(2, "0");
    fill.style.transform = "scaleX(" + ((index + 1) / slides.length) + ")";
  }

  function go(next) {
    index = (next + slides.length) % slides.length;
    viewport.scrollTo({ left: index * step(), behavior: motionOk ? "smooth" : "auto" });
    paint();
  }

  root.querySelector("[data-review-prev]").addEventListener("click", () => {
    userMoved = true;
    window.clearInterval(timer);
    go(index - 1);
  });

  root.querySelector("[data-review-next]").addEventListener("click", () => {
    userMoved = true;
    window.clearInterval(timer);
    go(index + 1);
  });

  slides.forEach((slide, i) => {
    slide.addEventListener("click", () => {
      if (i === index) return;
      userMoved = true;
      window.clearInterval(timer);
      go(i);
    });
  });

  viewport.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    userMoved = true;
    window.clearInterval(timer);
    go(index + (event.key === "ArrowRight" ? 1 : -1));
  });

  let frame = 0;
  viewport.addEventListener("scroll", () => {
    window.cancelAnimationFrame(frame);
    frame = window.requestAnimationFrame(() => {
      const next = Math.round(viewport.scrollLeft / step());
      if (next === index || next < 0 || next >= slides.length) return;
      index = next;
      paint();
    });
  }, { passive: true });

  viewport.addEventListener("pointerdown", () => {
    userMoved = true;
    window.clearInterval(timer);
  });

  paint();

  if (!motionOk) return;
  const play = () => {
    if (userMoved) return;
    timer = window.setInterval(() => go(index + 1), 5600);
  };
  const pause = () => window.clearInterval(timer);
  root.addEventListener("mouseenter", pause);
  root.addEventListener("mouseleave", play);
  root.addEventListener("focusin", pause);
  root.addEventListener("focusout", play);
  play();
});
