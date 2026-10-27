// Lesson page: remembers the lesson, "Check yourself" checkboxes, "Mark as complete",
// the "On this page" highlight, Mermaid diagrams, and the track picker.
import { readJson, store } from './storage';

const lesson = readJson<{ topicId: string; track: string; title: string; trackTitle: string; url: string }>('lesson-data');
const learnTracks = readJson<Record<string, string>>('learn-tracks') ?? {};
const nav = readJson<{ tracks: Record<string, { learn: string }> }>('nav-data');

document.querySelector<HTMLSelectElement>('[data-track-select]')?.addEventListener('change', (event) => {
  const key = (event.target as HTMLSelectElement).value;
  location.href = nav?.tracks[key]?.learn ?? learnTracks[key];
});

if (lesson) {
  store.setLast(lesson);
  // Opening a lesson counts as starting the topic.
  if (!store.progress()[lesson.topicId]) store.setStatus(lesson.topicId, 'progress');

  const complete = document.querySelector<HTMLButtonElement>('[data-complete]');
  const syncComplete = () => {
    if (!complete) return;
    const done = store.progress()[lesson.topicId] === 'done';
    complete.setAttribute('aria-pressed', String(done));
    complete.textContent = (done ? complete.dataset.labelDone : complete.dataset.labelTodo) ?? '';
  };
  syncComplete();
  complete?.addEventListener('click', () => {
    store.setStatus(lesson.topicId, store.progress()[lesson.topicId] === 'done' ? 'progress' : 'done');
    syncComplete();
  });

  // GFM renders task-list checkboxes disabled; here they are the learner's own checklist.
  const boxes = [...document.querySelectorAll<HTMLInputElement>('[data-lesson-body] .task-list-item input[type="checkbox"]')];
  const checked = new Set(store.checks(lesson.topicId));
  boxes.forEach((box, i) => {
    box.disabled = false;
    box.checked = checked.has(i);
    box.addEventListener('change', () => {
      store.setChecks(
        lesson.topicId,
        boxes.flatMap((b, j) => (b.checked ? [j] : [])),
      );
    });
  });
}

/* "On this page": highlight the section being read. */
const tocLinks = [...document.querySelectorAll<HTMLAnchorElement>('[data-toc]')];
const targets = tocLinks.map((link) => document.getElementById(link.dataset.toc!)).filter((el): el is HTMLElement => !!el);
if (targets.length) {
  // The current section is the last heading that has reached the top third of the window.
  const update = () => {
    const line = window.innerHeight / 3;
    const current = [...targets].reverse().find((el) => el.getBoundingClientRect().top <= line) ?? targets[0];
    tocLinks.forEach((link) => (link.dataset.toc === current.id ? link.setAttribute('aria-current', 'location') : link.removeAttribute('aria-current')));
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
}

/* Mermaid diagrams: rendered in the browser, re-rendered when the theme changes. */
const diagrams = [...document.querySelectorAll<HTMLElement>('pre.mermaid')];
if (diagrams.length) {
  diagrams.forEach((el) => (el.dataset.source = el.textContent ?? ''));
  const renderDiagrams = async () => {
    const { default: mermaid } = await import('mermaid');
    const css = getComputedStyle(document.documentElement);
    const v = (name: string) => css.getPropertyValue(name).trim();
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'base',
      fontFamily: v('--font-mono'),
      themeVariables: {
        fontSize: '13px',
        background: v('--figure-bg'),
        primaryColor: v('--bg'),
        primaryBorderColor: v('--border-hover'),
        primaryTextColor: v('--text'),
        secondaryColor: v('--accent-soft'),
        tertiaryColor: v('--surface'),
        lineColor: v('--icon'),
        textColor: v('--text'),
      },
    });
    diagrams.forEach((el) => {
      el.removeAttribute('data-processed');
      el.textContent = el.dataset.source ?? '';
    });
    await mermaid.run({ nodes: diagrams });
  };
  void renderDiagrams();
  document.addEventListener('its:themechange', () => void renderDiagrams());
}
