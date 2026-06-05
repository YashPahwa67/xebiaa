import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const REVEAL_SELECTOR = [
  '.auth-card',
  '.auth-aside',
  '.dashboard-hero',
  '.metric-card',
  '.card',
  '.profile-card',
  '.tabs',
  '.modal',
  '.empty-state',
].join(', ');

export function PremiumEffects() {
  const location = useLocation();

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.documentElement;

    if (!prefersReducedMotion) {
      const revealTargets = Array.from(document.querySelectorAll(REVEAL_SELECTOR));
      revealTargets.forEach((el, index) => {
        el.classList.add('reveal-ready');
        el.style.setProperty('--reveal-delay', `${Math.min(index * 45, 320)}ms`);
      });

      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
      );

      revealTargets.forEach((el) => revealObserver.observe(el));

      const onScroll = () => {
        root.style.setProperty('--scroll-y', `${window.scrollY * 0.035}px`);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });

      return () => {
        revealObserver.disconnect();
        window.removeEventListener('scroll', onScroll);
      };
    }
  }, [location.pathname]);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || prefersReducedMotion) return undefined;

    let frame = 0;
    const root = document.documentElement;

    const onMove = (event) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        root.style.setProperty('--cursor-x', `${event.clientX}px`);
        root.style.setProperty('--cursor-y', `${event.clientY}px`);
      });
    };

    const moveButton = (event) => {
      const button = event.currentTarget;
      const rect = button.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      button.style.setProperty('--magnetic-x', `${x * 0.12}px`);
      button.style.setProperty('--magnetic-y', `${y * 0.18}px`);
    };

    const resetButton = (event) => {
      event.currentTarget.style.setProperty('--magnetic-x', '0px');
      event.currentTarget.style.setProperty('--magnetic-y', '0px');
    };

    const buttons = Array.from(document.querySelectorAll('.btn, .nav-link, .action-menu-trigger'));
    buttons.forEach((button) => {
      button.classList.add('magnetic-ready');
      button.addEventListener('pointermove', moveButton);
      button.addEventListener('pointerleave', resetButton);
    });

    window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      buttons.forEach((button) => {
        button.removeEventListener('pointermove', moveButton);
        button.removeEventListener('pointerleave', resetButton);
      });
    };
  }, [location.pathname]);

  return <div className="cursor-glow" aria-hidden="true" />;
}
