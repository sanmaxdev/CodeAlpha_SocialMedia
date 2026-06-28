(function () {
  'use strict';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!window.gsap;

  const MANIFESTO =
    'Social media got loud. Orbit keeps it small. The people you choose, the moments you share, and conversations that actually feel human.';

  function buildManifesto() {
    const el = document.getElementById('manifesto');
    if (!el) return [];
    const words = MANIFESTO.split(' ');
    el.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(' ');
    return Array.from(el.querySelectorAll('.w'));
  }

  function showAllReveals() {
    document.querySelectorAll('.reveal').forEach((e) => e.classList.add('in'));
  }

  function init() {
    const words = buildManifesto();

    if (reduce || !hasGsap) {
      showAllReveals();
      words.forEach((w) => w.classList.add('lit'));
      return;
    }

    const gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);

    gsap.set('[data-hero]', { opacity: 0, y: 26 });
    gsap.to('[data-hero]', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.12, delay: 0.1 });

    window.ScrollTrigger.batch('.reveal', {
      start: 'top 86%',
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, overwrite: true }),
    });
    gsap.set('.reveal', { opacity: 0, y: 28 });

    if (words.length) {
      window.ScrollTrigger.create({
        trigger: '#how',
        start: 'top 75%',
        end: 'bottom 70%',
        scrub: true,
        onUpdate: (self) => {
          const lit = Math.round(self.progress * words.length);
          words.forEach((w, i) => w.classList.toggle('lit', i < lit));
        },
      });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
