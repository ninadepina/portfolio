import { initTheme, initMenu } from './shared.js';
import { projects, type Project } from './projects.js';

/* ───────── DOM helper ───────── */

type Child = Node | string | null | undefined | false;

type ElementProps = {
  class?: string;
  text?: string;
  attrs?: Record<string, string>;
};

/* DOM helper */
const h = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: ElementProps = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] => {
  const el = document.createElement(tag);

  if (props.class) el.className = props.class;
  if (props.text !== undefined) el.textContent = props.text;

  Object.entries(props.attrs ?? {}).forEach(([key, value]) => {
    el.setAttribute(key, value);
  });

  el.append(
    ...children.filter((child): child is Node | string => child != null && child !== false),
  );

  return el;
};

/* ───────── Helpers ───────── */

const projectUrl = (slug: string): string => `/project?p=${encodeURIComponent(slug)}`;

const backLink = (): HTMLElement =>
  h('a', {
    class: 'case__back',
    text: '$ cd ../projects',
    attrs: { href: 'index.html#projects' },
  });

const renderImage = (
  image: { src: string; alt: string },
  loading: 'eager' | 'lazy' = 'lazy',
): HTMLImageElement =>
  h('img', {
    attrs: {
      src: image.src,
      alt: image.alt,
      loading,
    },
  });

const renderLinks = (p: Project): HTMLElement | null => {
  if (!p.links?.length) return null;

  return h(
    'div',
    { class: 'hero__cta' },
    ...p.links.map((link, index) =>
      h('a', {
        class: `btn ${index === 0 ? 'btn--primary' : 'btn--ghost'}`,
        text: link.label,
        attrs: {
          href: link.href,
          target: '_blank',
          rel: 'noopener',
        },
      }),
    ),
  );
};

/* ───────── Project sections ───────── */

const renderMeta = (p: Project): HTMLElement => {
  const meta: [string, string][] = [
    ['Role', p.role],
    ...(p.client ? [['Client', p.client] as [string, string]] : []),
    ['Year', p.year],
    ['Stack', p.stack.join(', ')],
  ];

  return h(
    'dl',
    { class: 'card case__meta' },
    ...meta.map(([key, value]) => h('div', {}, h('dt', { text: key }), h('dd', { text: value }))),
  );
};

const renderCover = (p: Project): HTMLElement => {
  const images = p.cover
    ? (Array.isArray(p.cover) ? p.cover : [p.cover]).map(image => renderImage(image, 'eager'))
    : [
        h(
          'div',
          { class: 'case__placeholder' },
          h('span', { class: 'p', text: '$ ' }),
          h('span', { text: `open ${p.slug}` }),
        ),
      ];

  return h(
    'div',
    { class: 'term case__cover' },
    h(
      'div',
      { class: 'term__bar' },
      h('span', { class: 'dots' }, h('i'), h('i'), h('i')),
      h('span', { class: 'term__title', text: `${p.slug}/preview` }),
    ),
    h('div', { class: 'case__cover-images' }, ...images),
  );
};

const renderMetrics = (p: Project): HTMLElement | null => {
  if (!p.metrics?.length) return null;

  return h(
    'div',
    { class: 'case__metrics' },
    ...p.metrics.map(metric =>
      h(
        'div',
        { class: 'stat' },
        h('strong', { text: metric.value }),
        h('span', { text: metric.label }),
      ),
    ),
  );
};

const renderSections = (p: Project): HTMLElement[] =>
  p.sections.map(section =>
    h(
      'section',
      { class: 'case__section' },
      h('h2', { class: 'case__h2', text: section.title }),
      h('div', { class: 'case__body' }, ...section.body.map(text => h('p', { text }))),
    ),
  );

const renderGallery = (p: Project): HTMLElement | null => {
  if (!p.gallery?.length) return null;

  return h(
    'div',
    { class: 'case__gallery' },
    ...p.gallery.map(item =>
      h(
        'figure',
        {},
        renderImage(item),
        item.caption ? h('figcaption', { text: item.caption }) : null,
      ),
    ),
  );
};

const renderNext = (project: Project): HTMLElement =>
  h(
    'a',
    {
      class: 'card case__next',
      attrs: { href: projectUrl(project.slug) },
    },
    h('small', { text: 'next project' }),
    h('strong', { text: project.title }),
    h('span', { text: project.summary }),
  );

/* ───────── Project rendering ───────── */

const renderProject = (p: Project, next: Project): HTMLElement => {
  const header = h(
    'header',
    { class: 'case__head' },
    h('span', { class: 'tag-pill', text: p.kind }),
    h('h1', { class: 'case__title text-gradient', text: p.title }),
    h('p', { class: 'case__summary', text: p.summary }),
    renderLinks(p),
  );

  const content = h(
    'div',
    { class: 'case__inner' },
    backLink(),
    header,
    renderMeta(p),
    renderCover(p),
    renderMetrics(p),
    ...renderSections(p),
    renderGallery(p),
    renderNext(next),
  );

  return content;
};

/* ───────── Not found ───────── */

const renderNotFound = (): HTMLElement =>
  h(
    'div',
    { class: 'case__inner' },
    backLink(),
    h(
      'header',
      { class: 'case__head' },
      h('h1', { class: 'case__title', text: '404: project not found' }),
      h('p', { class: 'case__summary', text: 'Pick one of these instead:' }),
    ),
    h(
      'ul',
      { class: 'case__list' },
      ...projects.map(project =>
        h(
          'li',
          {},
          h('a', {
            text: project.title,
            attrs: { href: projectUrl(project.slug) },
          }),
        ),
      ),
    ),
  );

/* ───────── Init ───────── */

const init = (): void => {
  initTheme();
  initMenu();

  const mount = document.getElementById('project');
  if (!mount) return;

  const slug = new URLSearchParams(location.search).get('p');
  const project = projects.find(project => project.slug === slug);

  mount.replaceChildren();

  if (!project) {
    document.title = 'Project not found - Nina Vens';
    mount.append(renderNotFound());
    return;
  }

  const index = projects.indexOf(project);
  const next = projects[(index + 1) % projects.length];

  document.title = `${project.title} - Nina Vens`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', project.summary);

  mount.append(renderProject(project, next));
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
