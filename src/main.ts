import { initTheme, initMenu } from './shared.js';

/* ───────── Active nav link while scrolling ───────── */

const initScrollSpy = (): void => {
  const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-spy]'));

  // Sections without their own nav link map to the closest one above them.
  const groups: Record<string, string> = {
    home: 'home',
    stats: 'stack',
    stack: 'stack',
    projects: 'projects',
    experience: 'projects',
    opensource: 'projects',
    testimonials: 'projects',
    writing: 'projects',
    contact: 'contact',
  };

  const sections = Object.keys(groups)
    .map(id => document.getElementById(id))
    .filter((element): element is HTMLElement => element !== null);

  const setActive = (key: string): void => {
    navLinks.forEach(link => {
      link.classList.toggle('is-active', link.dataset.spy === key);
    });
  };

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const key = groups[entry.target.id];
          if (key) setActive(key);
        }
      });
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );

  sections.forEach(section => observer.observe(section));
};

/* ───────── Stat counters ───────── */

const initCounters = (): void => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-count]'));

  const run = (element: HTMLElement): void => {
    const target = parseFloat(element.dataset.count ?? '0');
    const decimals = parseInt(element.dataset.decimals ?? '0', 10);
    const suffix = element.dataset.suffix ?? '';
    const start = performance.now();
    const duration = 1100;

    const tick = (now: number): void => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      element.textContent = (target * eased).toFixed(decimals) + (progress === 1 ? suffix : '');

      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        run(entry.target as HTMLElement);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.6 },
  );

  elements.forEach(element => observer.observe(element));
};

/* ───────── Contribution graph ───────── */

type Contribution = {
  date: string;
  count: number;
  level: number;
};

type ContributionResponse = {
  total: number;
  days: Contribution[];
};

const initContributions = async (): Promise<void> => {
  const grid = document.getElementById('contrib');
  if (!grid) return;

  try {
    const response = await fetch('/api/contributions');

    if (!response.ok) {
      throw new Error('Failed to fetch contributions.');
    }

    const { days }: ContributionResponse = await response.json();

    const fragment = document.createDocumentFragment();

    days.forEach(({ date, count, level }) => {
      const cell = document.createElement('i');

      cell.dataset.l = String(level);
      cell.dataset.date = date;
      cell.title = `${count} contributions on ${date}`;
      cell.setAttribute('aria-label', cell.title);

      fragment.appendChild(cell);
    });

    grid.replaceChildren(fragment);
  } catch (error) {
    console.error('Could not load GitHub contributions:', error);
  }
};

/* ───────── Init ───────── */

initTheme();

document.addEventListener('DOMContentLoaded', () => {
  initMenu();
  initScrollSpy();
  initCounters();
  void initContributions();
});
