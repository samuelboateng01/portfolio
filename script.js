/* Portfolio app — builds each page from data.js, then adds interactivity.
   <body data-page="home|about|projects" data-theme="plain|tailwind"> picks what to render and how it is styled. */
(() => {
  'use strict';

  const D = window.PORTFOLIO;
  if (!D) { console.error('data.js did not load: window.PORTFOLIO is missing.'); return; }

  // Set this to a form service URL (e.g. a Formspree endpoint) to really send messages.
  // While it is empty, the form validates and shows the success message but sends nothing.
  const FORM_ENDPOINT = '';

  const kind = document.body.dataset.page;
  const themeName = document.body.dataset.theme || 'plain';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  // ---------- Class maps: the plain theme adds none, the tailwind theme styles every element ----------
  const card = 'rounded-xl border border-slate-800 bg-slate-900 px-5 py-3';
  const THEMES = {
    plain: {},
    tailwind: {
      navLink: 'rounded-lg px-5 py-2 text-sm font-semibold text-slate-300 transition hover:bg-indigo-500/15 hover:text-indigo-300',
      h1: 'text-center text-3xl font-extrabold tracking-tight text-white sm:text-4xl',
      pageTitle: 'text-center text-3xl font-extrabold tracking-tight text-white sm:text-4xl',
      photo: 'mx-auto h-64 w-64 rounded-2xl border-4 border-indigo-500/40 object-cover shadow-2xl shadow-indigo-950/50 sm:h-72 sm:w-72',
      h2: 'mb-4 mt-8 text-xl font-bold tracking-wide text-indigo-300',
      h2Tight: 'text-xl font-bold tracking-wide text-indigo-300',
      h2Name: 'text-center text-2xl font-bold text-indigo-300 sm:text-3xl',
      bio: 'rounded-2xl border border-slate-800 bg-slate-900 p-6 leading-8 text-slate-300 shadow-xl',
      bioPlain: 'leading-8 text-slate-300',
      aboutCard: 'space-y-7 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl sm:p-10',
      pill: `${card} text-slate-200`,
      grid: 'grid gap-3 sm:grid-cols-2',
      gridOl: 'grid list-inside list-decimal gap-3 sm:grid-cols-2',
      li: `${card} text-slate-300 transition hover:border-indigo-500/60 hover:bg-slate-900/80`,
      table: 'w-full overflow-hidden rounded-xl border border-slate-700 text-left text-sm',
      th: 'border-b border-slate-700 bg-indigo-600/20 px-4 py-3 font-bold text-indigo-200',
      td: 'border-b border-slate-800 px-4 py-3 text-slate-300',
      linkPrimary: 'mr-3 mt-6 inline-block rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-500',
      linkSecondary: 'mt-6 inline-block rounded-lg border border-indigo-400 px-5 py-3 font-semibold text-indigo-300 transition hover:bg-indigo-500/15',
      form: 'space-y-4',
      label: 'mb-1 block text-sm font-semibold text-slate-300',
      field: 'w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-slate-100 placeholder-slate-500',
      submit: 'rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60',
    },
  };
  const T = THEMES[themeName] || THEMES.plain;
  const cls = (key) => T[key] || '';

  // ---------- Tiny DOM builder (uses text nodes, so content can never inject markup) ----------
  const el = (tag, className = '', content = null, attrs = {}) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== null) node.append(...[].concat(content));
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
    return node;
  };
  const pageHref = (p) => `${p.file}${themeName === 'tailwind' ? '_tailwind' : ''}.html`;

  const buildTable = (headers, rows) => {
    const thead = el('thead', '', el('tr', '', headers.map((h) => el('th', cls('th'), h))));
    const tbody = el('tbody', '', rows.map((r) => el('tr', '', r.map((cell) => el('td', cls('td'), cell)))));
    return el('table', cls('table'), [thead, tbody], themeName === 'plain' ? { border: '4' } : {});
  };
  const photo = () => el('img', cls('photo'), null, { src: D.photo.src, alt: D.photo.alt, width: 300, height: 300 });

  // ---------- Page renderers ----------
  const renderers = {
    home: (main) => [
      el('h1', cls('h1'), D.name),
      photo(),
      el('h2', cls('h2'), 'BIOGRAPHY'),
      el('p', cls('bio'), D.bio),
      el('h2', cls('h2'), 'PROGRAMME'),
      ...D.programmes.map((p) => el('p', cls('pill'), el('strong', '', p))),
      el('h2', cls('h2'), 'INSTITUTION'),
      el('p', cls('pill'), el('strong', '', D.institution)),
      el('h2', cls('h2'), 'HOBBIES'),
      el('ul', cls('grid'), D.hobbies.map((h) => el('li', cls('li'), h))),
      el('h2', cls('h2'), 'SKILLS'),
      el('ol', cls('gridOl'), D.skills.map((s) => el('li', cls('li'), s))),
      el('h2', cls('h2'), 'EDUCATION'),
      buildTable(
        ['Institution', 'Programme', 'Year', 'Status'],
        D.education.map((e) => [e.institution, e.programme, e.year, e.status])
      ),
      ...D.links.map((l) =>
        el('a', cls(l.style === 'primary' ? 'linkPrimary' : 'linkSecondary'), l.label, {
          href: l.url, target: '_blank', rel: 'noopener',
        })
      ),
    ],

    about: () => [
      el('h2', cls('pageTitle'), 'About'),
      el('section', cls('aboutCard'), [
        el('h2', cls('h2Name'), D.name),
        photo(),
        el('h2', cls('h2Tight'), 'BIOGRAPHY'),
        el('p', cls('bioPlain'), D.bio),
      ]),
    ],

    projects: () => [
      el('h2', cls('pageTitle'), 'Projects'),
      el('div', '', el('ul', cls('grid'), D.projects.map((p) => el('li', cls('li'), p)), { id: 'project-list' })),
      el('h2', cls('h2'), 'Skills'),
      buildTable(
        ['Programming Language', 'Development Domain', 'Proficiency Level'],
        D.stack.map((s) => [s.language, s.domain, s.level])
      ),
      el('h2', cls('h2'), D.contact.heading),
      el('form', cls('form'), [
        ...D.contact.fields.map((f) => {
          const common = { id: f.id, name: f.id, required: '' };
          if (f.placeholder) common.placeholder = f.placeholder;
          const control = f.type === 'textarea'
            ? el('textarea', cls('field'), null, { ...common, rows: 5 })
            : el('input', cls('field'), null, { ...common, type: f.type });
          return el('div', '', [el('label', cls('label'), f.label, { for: f.id }), control]);
        }),
        el('button', cls('submit'), D.contact.submitLabel, { type: 'submit' }),
      ]),
    ],
  };

  document.title = D.title;
  const nav = $('header nav');
  nav.replaceChildren(...D.pages.map((p) => {
    const a = el('a', cls('navLink'), p.label, { href: pageHref(p) });
    if (p.id === kind) a.setAttribute('aria-current', 'page');
    return a;
  }));
  const main = $('main');
  main.replaceChildren(...(renderers[kind] || renderers.home)(main));
  const footer = $('footer');
  footer.textContent = D.footer || `\u00A9 ${new Date().getFullYear()} ${D.name}`;

  // ================= Interactivity (runs on the rendered page) =================

  const style = document.createElement('style');
  style.textContent = `
    .js-hidden { display: none !important; }
    nav a[aria-current="page"] { font-weight: 700; text-decoration: underline; text-underline-offset: 6px; }
    .tagline { min-height: 1.6em; margin: .5rem 0 1rem; font-weight: 600; opacity: .85; }
    .tagline::after { content: ''; display: inline-block; width: 2px; height: 1em; margin-left: 3px;
      vertical-align: text-bottom; background: currentColor; animation: caret 1s steps(1) infinite; }
    @keyframes caret { 50% { opacity: 0; } }
    .collapsible { cursor: pointer; user-select: none; }
    .collapsible::after { content: ' \\25BE'; font-size: .7em; opacity: .6; }
    .collapsible[aria-expanded="false"]::after { content: ' \\25B8'; }
    .collapsible:focus-visible, th.sortable:focus-visible, #back-top:focus-visible { outline: 2px solid #818cf8; outline-offset: 2px; }
    th.sortable { cursor: pointer; user-select: none; }
    th.sortable::after { content: ' \\2195'; opacity: .4; font-weight: 400; }
    th[aria-sort="ascending"]::after { content: ' \\2191'; opacity: 1; }
    th[aria-sort="descending"]::after { content: ' \\2193'; opacity: 1; }
    .project-tools { display: flex; flex-wrap: wrap; gap: .5rem; align-items: center; margin: .75rem 0; }
    .project-tools input, .project-tools button { padding: .4rem .6rem; font: inherit; }
    #project-list li { cursor: pointer; }
    #project-list li.done { text-decoration: line-through; opacity: .55; }
    .field-error { display: block; color: #f87171; font-size: .85rem; margin: .15rem 0 .5rem; }
    [aria-invalid="true"] { outline: 2px solid #f87171; }
    .char-count { display: block; font-size: .8rem; opacity: .65; margin-bottom: .5rem; }
    #form-status { margin-top: .75rem; font-weight: 600; }
    #back-top { position: fixed; right: 1.25rem; bottom: 1.25rem; width: 2.75rem; height: 2.75rem; border: 0;
      border-radius: 999px; background: #4f46e5; color: #fff; font-size: 1.25rem; cursor: pointer;
      opacity: 0; pointer-events: none; transition: opacity .2s; }
    #back-top.show { opacity: 1; pointer-events: auto; }
    .toast { position: fixed; left: 50%; bottom: 1.5rem; transform: translateX(-50%); background: #4f46e5; color: #fff;
      padding: .65rem 1.1rem; border-radius: .5rem; font-size: .9rem; z-index: 50; box-shadow: 0 6px 20px rgba(0,0,0,.3); }
  `;
  document.head.appendChild(style);

  function toast(message) {
    const node = el('div', 'toast', message, { role: 'status' });
    document.body.appendChild(node);
    setTimeout(() => node.remove(), 3000);
  }

  // ---------- Typing tagline (home) ----------
  const h1 = $('main h1');
  if (h1 && D.roles && D.roles.length) {
    const roles = D.roles;
    const tagline = el('p', 'tagline', null, { 'aria-label': roles.join(', ') });
    if (getComputedStyle(h1).textAlign === 'center') tagline.style.textAlign = 'center';
    h1.after(tagline);

    if (reducedMotion) {
      tagline.textContent = roles[0];
    } else {
      let role = 0, chars = 0, deleting = false;
      const tick = () => {
        const text = roles[role];
        chars += deleting ? -1 : 1;
        tagline.textContent = text.slice(0, chars);
        let delay = deleting ? 35 : 70;
        if (!deleting && chars === text.length) { deleting = true; delay = 1400; }
        else if (deleting && chars === 0) { deleting = false; role = (role + 1) % roles.length; delay = 350; }
        setTimeout(tick, delay);
      };
      tick();
    }
  }

  // ---------- Collapsible sections (home + projects) ----------
  if (kind === 'home' || kind === 'projects') {
    $$('main > h2').forEach((heading) => {
      const body = [];
      let node = heading.nextElementSibling;
      while (node && !['H2', 'A'].includes(node.tagName)) { body.push(node); node = node.nextElementSibling; }
      if (!body.length) return;

      heading.classList.add('collapsible');
      heading.tabIndex = 0;
      heading.setAttribute('role', 'button');
      heading.setAttribute('aria-expanded', 'true');
      const toggle = () => {
        const open = heading.getAttribute('aria-expanded') === 'true';
        heading.setAttribute('aria-expanded', String(!open));
        body.forEach((item) => item.classList.toggle('js-hidden', open));
      };
      heading.addEventListener('click', toggle);
      heading.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
      });
    });
  }

  // ---------- Sortable tables ----------
  $$('table').forEach((table) => {
    const body = $('tbody', table);
    const heads = $$('thead th', table);
    if (!body) return;
    heads.forEach((th, col) => {
      let ascending = true;
      th.classList.add('sortable');
      th.tabIndex = 0;
      th.title = 'Click to sort';
      const sort = () => {
        const rows = $$('tr', body).sort((a, b) => {
          const x = a.cells[col].textContent.trim();
          const y = b.cells[col].textContent.trim();
          return (ascending ? 1 : -1) * x.localeCompare(y, undefined, { numeric: true });
        });
        rows.forEach((row) => body.appendChild(row));
        heads.forEach((h) => h.removeAttribute('aria-sort'));
        th.setAttribute('aria-sort', ascending ? 'ascending' : 'descending');
        ascending = !ascending;
      };
      th.addEventListener('click', sort);
      th.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sort(); } });
    });
  });

  // ---------- Projects: search, add, tick off (added + done items are remembered in this browser) ----------
  const projectList = $('#project-list');
  if (projectList) {
    const STORE_KEY = 'portfolio.projects.v1';
    const load = () => {
      try {
        const s = JSON.parse(localStorage.getItem(STORE_KEY));
        return { added: Array.isArray(s && s.added) ? s.added : [], done: Array.isArray(s && s.done) ? s.done : [] };
      } catch (err) { return { added: [], done: [] }; }
    };
    const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (err) { /* storage unavailable */ } };
    const state = load();
    const makeItem = (title) => el('li', cls('li'), title);
    const exists = (title) => $$('li', projectList).some((li) => li.textContent.trim().toLowerCase() === title.toLowerCase());

    state.added.forEach((title) => { if (!exists(title)) projectList.appendChild(makeItem(title)); });
    $$('li', projectList).forEach((li) => li.classList.toggle('done', state.done.includes(li.textContent.trim())));

    const tools = el('div', 'project-tools', [
      el('input', '', null, { type: 'search', id: 'project-search', placeholder: 'Search projects', 'aria-label': 'Search projects' }),
      el('input', '', null, { type: 'text', id: 'project-new', placeholder: 'New project name', 'aria-label': 'New project name' }),
      el('button', '', 'Add project', { type: 'button', id: 'project-add' }),
      el('button', '', 'Reset my changes', { type: 'button', id: 'project-reset' }),
      el('span', '', null, { id: 'project-count', role: 'status' }),
    ]);
    projectList.parentElement.before(tools);

    const search = $('#project-search');
    const input = $('#project-new');
    const count = $('#project-count');

    const refresh = () => {
      const q = search.value.trim().toLowerCase();
      let visible = 0;
      $$('li', projectList).forEach((li) => {
        const show = li.textContent.toLowerCase().includes(q);
        li.classList.toggle('js-hidden', !show);
        if (show) visible++;
      });
      count.textContent = visible ? `${visible} project${visible === 1 ? '' : 's'}` : 'No projects match your search';
    };
    const addProject = () => {
      const name = input.value.trim();
      if (!name) { input.focus(); return; }
      if (exists(name)) { toast(`"${name}" is already on the list`); return; }
      projectList.appendChild(makeItem(name));
      state.added.push(name);
      save();
      input.value = '';
      search.value = '';
      refresh();
      toast(`Added "${name}"`);
    };

    search.addEventListener('input', refresh);
    $('#project-add').addEventListener('click', addProject);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') addProject(); });
    $('#project-reset').addEventListener('click', () => {
      state.added = [];
      state.done = [];
      save();
      $$('li', projectList).forEach((li) => { if (!D.projects.includes(li.textContent.trim())) li.remove(); else li.classList.remove('done'); });
      refresh();
      toast('Project list reset');
    });
    projectList.addEventListener('click', (e) => {
      const li = e.target.closest('li');
      if (!li) return;
      const title = li.textContent.trim();
      const done = li.classList.toggle('done');
      state.done = state.done.filter((t) => t !== title);
      if (done) state.done.push(title);
      save();
    });
    refresh();
  }

  // ---------- Contact form ----------
  const form = $('form');
  if (form) {
    form.noValidate = true;
    const fields = {
      name: { el: $('#name', form), check: (v) => (v.length >= 2 ? '' : 'Enter your full name.') },
      email: { el: $('#email', form), check: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter a valid email, like name@example.com.') },
      message: { el: $('#message', form), check: (v) => (v.length >= 10 ? '' : 'Write at least 10 characters.') },
    };
    const MAX = 500;
    const messageBox = fields.message.el;
    messageBox.maxLength = MAX;

    const counter = el('span', 'char-count');
    messageBox.after(counter);
    const updateCounter = () => { counter.textContent = `${messageBox.value.length} / ${MAX}`; };
    updateCounter();

    const status = el('p', '', null, { id: 'form-status', role: 'status' });
    form.after(status);

    Object.values(fields).forEach((f) => {
      f.error = el('span', 'field-error', null, { 'aria-live': 'polite' });
      f.el.after(f.error);
    });

    const validate = (f) => {
      const message = f.check(f.el.value.trim());
      f.error.textContent = message;
      f.el.setAttribute('aria-invalid', String(Boolean(message)));
      return !message;
    };

    Object.values(fields).forEach((f) => {
      f.el.addEventListener('blur', () => validate(f));
      f.el.addEventListener('input', () => { if (f.el.getAttribute('aria-invalid') === 'true') validate(f); });
    });
    messageBox.addEventListener('input', updateCounter);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      status.textContent = '';
      const results = Object.values(fields).map(validate);
      if (results.includes(false)) {
        Object.values(fields).find((f) => f.el.getAttribute('aria-invalid') === 'true').el.focus();
        return;
      }

      const button = $('button[type="submit"]', form);
      const label = button.textContent;
      button.disabled = true;
      button.textContent = 'Sending...';
      try {
        if (FORM_ENDPOINT) {
          const response = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
          if (!response.ok) throw new Error(`Request failed with ${response.status}`);
        }
        const first = fields.name.el.value.trim().split(' ')[0];
        status.textContent = `Thanks, ${first}. Your message is on its way.`;
        form.reset();
        updateCounter();
        Object.values(fields).forEach((f) => f.el.removeAttribute('aria-invalid'));
      } catch (err) {
        status.textContent = 'Your message was not sent. Check your connection and try again.';
      } finally {
        button.disabled = false;
        button.textContent = label;
      }
    });
  }

  // ---------- Back to top ----------
  const backTop = el('button', '', '\u2191', { id: 'back-top', type: 'button', 'aria-label': 'Back to top' });
  document.body.appendChild(backTop);
  backTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }));
  addEventListener('scroll', () => backTop.classList.toggle('show', scrollY > 400), { passive: true });
})();
