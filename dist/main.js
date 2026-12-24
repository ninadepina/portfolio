import { initTheme, initMenu } from './shared.js';
/* ───────── Active nav link while scrolling ───────── */
const initScrollSpy = () => {
    const navLinks = Array.from(document.querySelectorAll('[data-spy]'));
    // Sections without their own nav link map to the closest one above them.
    const groups = {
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
        .filter((element) => element !== null);
    const setActive = (key) => {
        navLinks.forEach(link => {
            link.classList.toggle('is-active', link.dataset.spy === key);
        });
    };
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const key = groups[entry.target.id];
                if (key)
                    setActive(key);
            }
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(section => observer.observe(section));
};
/* ───────── Stat counters ───────── */
const initCounters = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
        return;
    const elements = Array.from(document.querySelectorAll('[data-count]'));
    const run = (element) => {
        const target = parseFloat(element.dataset.count ?? '0');
        const decimals = parseInt(element.dataset.decimals ?? '0', 10);
        const suffix = element.dataset.suffix ?? '';
        const start = performance.now();
        const duration = 1100;
        const tick = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            element.textContent = (target * eased).toFixed(decimals) + (progress === 1 ? suffix : '');
            if (progress < 1)
                requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting)
                return;
            run(entry.target);
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.6 });
    elements.forEach(element => observer.observe(element));
};
const CONTRIBUTION_CELLS = 26 * 7;
const initContributions = async () => {
    const grid = document.getElementById('contrib');
    if (!grid)
        return;
    // Show the full grid right away, so the layout doesn't change when the data arrives.
    const cells = Array.from({ length: CONTRIBUTION_CELLS }, () => {
        const cell = document.createElement('i');
        cell.dataset.l = '0'; // was '1'
        return cell;
    });
    grid.replaceChildren(...cells);
    grid.setAttribute('aria-busy', 'true');
    try {
        const response = await fetch('/api/contributions');
        if (!response.ok)
            throw new Error('Failed to fetch contributions.');
        const { days } = await response.json();
        days.slice(-CONTRIBUTION_CELLS).forEach(({ date, count, level }, index) => {
            const cell = cells[index];
            cell.dataset.l = String(level);
            cell.dataset.date = date;
            cell.title = `${count} contributions on ${date}`;
            cell.setAttribute('aria-label', cell.title);
        });
    }
    catch (error) {
        console.error('Could not load GitHub contributions:', error);
    }
    finally {
        grid.removeAttribute('aria-busy');
    }
};
const ACTIVITY_STYLE = {
    merged: { className: 'ok', icon: 'i-check' },
    opened: { className: 'open', icon: 'i-dot' },
    push: { className: 'maint', icon: 'i-dot' },
};
const createIcon = (id) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'ico');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttribute('href', `#${id}`);
    svg.append(use);
    return svg;
};
const initActivity = async () => {
    const list = document.getElementById('activity');
    if (!list)
        return;
    try {
        const response = await fetch('/api/activity');
        if (!response.ok)
            throw new Error('Failed to fetch activity.');
        const { items } = await response.json();
        if (items.length === 0)
            throw new Error('No recent activity.');
        list.replaceChildren(...items.map(item => {
            const { className, icon } = ACTIVITY_STYLE[item.kind];
            const title = document.createElement('strong');
            title.textContent = item.title;
            const link = document.createElement('a');
            link.href = item.url;
            link.target = '_blank';
            link.rel = 'noopener';
            link.append(title);
            const detail = document.createElement('p');
            detail.textContent = item.detail;
            const body = document.createElement('div');
            body.append(link, detail);
            const li = document.createElement('li');
            li.className = className;
            li.append(createIcon(icon), body);
            return li;
        }));
    }
    catch (error) {
        const li = document.createElement('li');
        li.className = 'empty';
        li.textContent = 'Recent activity is unavailable right now.';
        list.replaceChildren(li);
        console.error('Could not load GitHub activity:', error);
    }
    finally {
        list.removeAttribute('aria-busy');
    }
};
/* ───────── Init ───────── */
initTheme();
document.addEventListener('DOMContentLoaded', () => {
    initMenu();
    initScrollSpy();
    initCounters();
    void initContributions();
    void initActivity();
});
