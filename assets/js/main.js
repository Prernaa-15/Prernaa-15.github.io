// Portfolio interactions: current-section marker in the nav, project filter, reveal (article pages).
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  // reveal on scroll (article pages still use .reveal)
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".reveal").forEach((el) => (reduce ? el.classList.add("in") : io.observe(el)));

  // mark the section currently being read (homepage nav, article table of contents)
  const links = [...document.querySelectorAll(".nav a, .toc a")];
  const targets = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if (targets.length) {
    const mark = () => {
      const y = innerHeight * 0.3;
      let cur = null;
      for (const t of targets) if (t.getBoundingClientRect().top <= y) cur = t;
      links.forEach((a) => a.classList.toggle("active", !!cur && a.getAttribute("href") === "#" + cur.id));
    };
    addEventListener("scroll", mark, { passive: true });
    mark();
  }

  // project filter by domain: featured projects + archive rows, with a live count and an empty state
  const buttons = document.querySelectorAll(".filters button");
  const status = document.getElementById("filter-status");
  const empty = document.getElementById("project-empty");
  buttons.forEach((b) => b.addEventListener("click", () => {
    const f = b.dataset.filter;
    buttons.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    let featured = 0, archived = 0;
    document.querySelectorAll("#project-list .project, table.archive tbody tr").forEach((el) => {
      const show = f === "all" || el.dataset.domains.split(" ").includes(f);
      el.classList.toggle("hide", !show);
      if (show) el.matches("tr") ? archived++ : featured++;
    });
    if (empty) empty.hidden = featured > 0;
    if (status) status.textContent = f === "all" ? "" :
      `${featured} featured · ${archived} in the archive`;
  }));
})();
