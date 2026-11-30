function initializeNavigation() {
  const toggle = document.querySelector('.menu-toggle');
  const navigation = document.getElementById('site-nav');
  const mobile = window.matchMedia('(max-width: 800px)');

  function setExpanded(expanded) {
    toggle.setAttribute('aria-expanded', String(expanded));
    navigation.hidden = mobile.matches && !expanded;
  }

  function updateLayout() {
    toggle.hidden = !mobile.matches;
    setExpanded(mobile.matches && navigation.contains(document.activeElement));
  }

  toggle.addEventListener('click', () => {
    setExpanded(toggle.getAttribute('aria-expanded') === 'false');
  });

  document.querySelector('.site-header').addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setExpanded(false);
      toggle.focus();
    }
  });

  mobile.addEventListener('change', updateLayout);
  updateLayout();
}

function initializeTreatmentCardAnimations() {
  if ('IntersectionObserver' in window && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    const cardObserver = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-arriving');
        entry.target.addEventListener('animationend', () => {
          entry.target.classList.remove('is-arriving');
        }, { once: true });
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.15 });

    document.querySelectorAll('.treatment-card').forEach(card => cardObserver.observe(card));
  }
}
