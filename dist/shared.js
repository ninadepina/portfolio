/* Shared functionality: theme switch + mobile menu */
const STORAGE_KEY = 'theme';
const root = document.documentElement;
/* ───────── Theme ───────── */
const readStoredTheme = () => {
    try {
        const theme = localStorage.getItem(STORAGE_KEY);
        return theme === 'dark' || theme === 'light' ? theme : null;
    }
    catch {
        return null;
    }
};
const applyTheme = (theme, persist = false) => {
    root.setAttribute('data-theme', theme);
    document
        .getElementById('themeToggle')
        ?.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
    if (!persist)
        return;
    try {
        localStorage.setItem(STORAGE_KEY, theme);
    }
    catch {
        // Theme still applies for this visit.
    }
};
export const initTheme = () => {
    root.classList.add('js');
    const media = window.matchMedia('(prefers-color-scheme: light)');
    const toggle = document.getElementById('themeToggle');
    const storedTheme = readStoredTheme();
    let hasStoredTheme = storedTheme !== null;
    applyTheme(storedTheme ?? (media.matches ? 'light' : 'dark'));
    toggle?.addEventListener('click', () => {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        hasStoredTheme = true;
        applyTheme(next, true);
    });
    // Follow OS preference until the visitor selects a theme.
    media.addEventListener('change', event => {
        if (!hasStoredTheme)
            applyTheme(event.matches ? 'light' : 'dark');
    });
};
/* ───────── Mobile menu ───────── */
export const initMenu = () => {
    const burger = document.getElementById('burger');
    const links = document.getElementById('navLinks');
    if (!burger || !links)
        return;
    let isOpen = false;
    const setOpen = (open) => {
        isOpen = open;
        burger.setAttribute('aria-expanded', String(open));
        burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        links.classList.toggle('is-open', open);
    };
    burger.addEventListener('click', () => setOpen(!isOpen));
    links.addEventListener('click', event => {
        if (event.target instanceof Element && event.target.closest('a')) {
            setOpen(false);
        }
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && isOpen)
            setOpen(false);
    });
};
