(() => {
  const loader = document.querySelector('#page-loader');
  const grid = document.querySelector('#project-grid');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let finished = false;
  function finish() {
    if (finished || !loader) return;
    finished = true;
    loader.classList.add('is-done');
    setTimeout(() => { loader.hidden = true; }, reduced ? 0 : 300);
  }
  if (loader) {
    loader.hidden = false;
    const check = () => { if (!grid || !grid.querySelector('.loading')) finish(); };
    if (grid) new MutationObserver(check).observe(grid, { childList: true, subtree: true });
    check();
    setTimeout(finish, 4000);
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('.button, .nav-link, .filter-button, .project-link');
    if (!button) return;
    button.classList.add('is-pressed');
    setTimeout(() => button.classList.remove('is-pressed'), 220);
  });
  if (!reduced && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('reveal-pending');
        entry.target.classList.add('reveal-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: .08 });
    document.querySelectorAll('main > section:not(.hero)').forEach(section => {
      section.classList.add('reveal-pending');
      observer.observe(section);
    });
    const skills = document.querySelector('#skills-list');
    if (skills) {
      const bars = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('skill-animate'); bars.unobserve(entry.target); }
      }));
      const watch = () => skills.querySelectorAll('.skill-bar i:not(.skill-animate)').forEach(bar => bars.observe(bar));
      new MutationObserver(watch).observe(skills, { childList: true, subtree: true });
      watch();
    }
  }
})();
