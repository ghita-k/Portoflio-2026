(() => {
  const doc = document.documentElement;
  const header = document.querySelector(".site-header");
  const nav = document.querySelector(".nav");
  const toggle = document.querySelector(".nav-toggle");
  const progress = document.querySelector(".scroll-progress");
  const year = document.querySelector("#year");
  const form = document.querySelector("#contact-form");
  const navLinks = document.querySelectorAll('.nav a[href^="#"]');
  const sections = [...document.querySelectorAll("main section[id]")];

  if (year) year.textContent = String(new Date().getFullYear());

  /* Mobile nav */
  const setNav = (open) => {
    if (!nav || !toggle) return;
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  };

  toggle?.addEventListener("click", () => {
    setNav(!nav.classList.contains("is-open"));
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => setNav(false));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setNav(false);
  });

  /* Header state + scroll progress fallback */
  const supportsScrollTimeline =
    CSS.supports("animation-timeline: scroll()") ||
    CSS.supports("animation-timeline: scroll(root)");

  const onScroll = () => {
    const y = window.scrollY || doc.scrollTop;
    header?.classList.toggle("is-scrolled", y > 12);

    if (!supportsScrollTimeline && progress) {
      const max = doc.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progress.style.setProperty("--scroll", String(ratio));
    }
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Active nav section */
  const setActiveLink = () => {
    const offset = (header?.offsetHeight || 0) + 24;
    let current = sections[0]?.id;
    for (const section of sections) {
      if (section.getBoundingClientRect().top - offset <= 0) {
        current = section.id;
      }
    }
    navLinks.forEach((link) => {
      const id = link.getAttribute("href")?.slice(1);
      link.toggleAttribute("aria-current", id === current);
    });
  };

  window.addEventListener("scroll", setActiveLink, { passive: true });
  setActiveLink();

  /* Reveal on intersect */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  /* Contact form → mailto */
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const note = form.querySelector(".form-note");
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();

    const show = (text, state = "ok") => {
      if (!note) return;
      note.hidden = false;
      note.dataset.state = state;
      note.textContent = text;
    };

    if (!name || !email || !message) {
      show("Merci de remplir tous les champs.", "error");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      show("Adresse email invalide.", "error");
      return;
    }

    const subject = encodeURIComponent(`Portfolio — message de ${name}`);
    const body = encodeURIComponent(
      `${message}\n\n—\n${name}\n${email}`
    );
    show("Ouverture de votre client mail…");
    window.location.href = `mailto:ekghita@gmail.com?subject=${subject}&body=${body}`;
    form.reset();
  });
})();
