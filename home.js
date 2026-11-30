initializeNavigation();

const facebookFeed = document.querySelector('.facebook-feed');
if (facebookFeed && 'ResizeObserver' in window) {
  const feedUrl = new URL(facebookFeed.src);
  let resizeTimer;
  const facebookObserver = new ResizeObserver(([entry]) => {
    const width = Math.max(180, Math.min(500, Math.floor(entry.contentRect.width)));
    clearTimeout(resizeTimer);
    if (feedUrl.searchParams.get('width') === String(width)) return;

    resizeTimer = setTimeout(() => {
      feedUrl.searchParams.set('width', width);
      facebookFeed.src = feedUrl.href;
    }, 150);
  });
  facebookObserver.observe(facebookFeed);
}

const insuranceLogos = document.querySelector('.insurance-logos');
if ('IntersectionObserver' in window && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const insuranceObserver = new IntersectionObserver(([entry], observer) => {
    if (entry.isIntersecting) {
      insuranceLogos.classList.add('is-visible');
      observer.disconnect();
    }
  });
  insuranceObserver.observe(insuranceLogos);
}
