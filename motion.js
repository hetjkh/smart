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
