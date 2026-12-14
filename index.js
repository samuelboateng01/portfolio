/* Portfolio interactivity — shared by every page.
   Each feature checks that its elements exist, so one file works everywhere. */
(() => {
  'use strict';

  // Set this to a form service URL (e.g. a Formspree endpoint) to really send messages.
  // While it is empty, the form validates and shows the success message but sends nothing.
  const FORM_ENDPOINT = '';
  const OWNER = 'Samuel Kwadjo Boateng';
  const ROLES = [
    'Software Engineering student',
    'AI developer in training',
    'Builder of useful things',
    'Anime fan',
  ];

  const page = (location.pathname.split(/[\\/]/).pop() || 'index.html').toLowerCase();
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Styles for the things this script adds ----------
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
    const el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.textContent = message;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  // ---------- Footer ----------
  const footer = $('footer');
  if (footer && !footer.textContent.trim()) {
    footer.textContent = `\u00A9 ${new Date().getFullYear()} ${OWNER}`;
  }

  // ---------- Highlight the current page in the nav ----------
  $$('nav a').forEach((a) => {
    const target = a.getAttribute('href').split(/[\\/]/).pop().toLowerCase();
    if (target === page) a.setAttribute('aria-current', 'page');
  });

  // ---------- Typing tagline under the name (home page) ----------
  const h1 = $('main h1');
  if (h1) {
    const tagline = document.createElement('p');
    tagline.className = 'tagline';
    tagline.setAttribute('aria-label', ROLES.join(', '));
    if (getComputedStyle(h1).textAlign === 'center') tagline.style.textAlign = 'center';
    h1.after(tagline);

    if (reducedMotion) {
      tagline.textContent = ROLES[0];
    } else {
      let role = 0, chars = 0, deleting = false;
      const tick = () => {
        const text = ROLES[role];
        chars += deleting ? -1 : 1;
        tagline.textContent = text.slice(0, chars);
        let delay = deleting ? 35 : 70;
        if (!deleting && chars === text.length) { deleting = true; delay = 1400; }
        else if (deleting && chars === 0) { deleting = false; role = (role + 1) % ROLES.length; delay = 350; }
        setTimeout(tick, delay);
      };
      tick();
    }
  }

  // ---------- Collapsible sections (click a heading to fold it) ----------
  if (page.startsWith('index') || page.startsWith('projects')) {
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
        body.forEach((el) => el.classList.toggle('js-hidden', open));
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

  // ---------- Projects: search, add, and tick off ----------
  const projectList = page.startsWith('projects') ? $('main ul') : null;
  if (projectList) {
    projectList.id = 'project-list';
    const tools = document.createElement('div');
    tools.className = 'project-tools';
    tools.innerHTML = `
      <input type="search" id="project-search" placeholder="Search projects" aria-label="Search projects">
      <input type="text" id="project-new" placeholder="New project name" aria-label="New project name">
      <button type="button" id="project-add">Add project</button>
      <span id="project-count" role="status"></span>`;
    projectList.before(tools);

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
      const li = document.createElement('li');
      li.textContent = name;
      projectList.appendChild(li);
      input.value = '';
      search.value = '';
      refresh();
      toast(`Added "${name}"`);
    };

    search.addEventListener('input', refresh);
    $('#project-add').addEventListener('click', addProject);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') addProject(); });
    projectList.addEventListener('click', (e) => {
      const li = e.target.closest('li');
      if (li) li.classList.toggle('done');
    });
    refresh();
  }

  // ---------- Contact form ----------
  const form = $('form');
  if (form) {
    form.noValidate = true; // we show our own messages
    const fields = {
      name: { el: $('#name', form), check: (v) => (v.length >= 2 ? '' : 'Enter your full name.') },
      email: { el: $('#email', form), check: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter a valid email, like name@example.com.') },
      message: { el: $('#message', form), check: (v) => (v.length >= 10 ? '' : 'Write at least 10 characters.') },
    };
    const MAX = 500;
    const messageBox = fields.message.el;
    messageBox.maxLength = MAX;

    const counter = document.createElement('span');
    counter.className = 'char-count';
    messageBox.after(counter);
    const updateCounter = () => { counter.textContent = `${messageBox.value.length} / ${MAX}`; };
    updateCounter();

    const status = document.createElement('p');
    status.id = 'form-status';
    status.setAttribute('role', 'status');
    form.after(status);

    Object.values(fields).forEach((f) => {
      f.error = document.createElement('span');
      f.error.className = 'field-error';
      f.error.setAttribute('aria-live', 'polite');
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
      const label = button ? button.textContent : '';
      if (button) { button.disabled = true; button.textContent = 'Sending...'; }
      try {
        if (FORM_ENDPOINT) {
          const response = await fetch(FORM_ENDPOINT, {
            method: 'POST',
            headers: { Accept: 'application/json' },
            body: new FormData(form),
          });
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
        if (button) { button.disabled = false; button.textContent = label; }
      }
    });
  }

  // ---------- Back to top ----------
  const backTop = document.createElement('button');
  backTop.id = 'back-top';
  backTop.type = 'button';
  backTop.setAttribute('aria-label', 'Back to top');
  backTop.textContent = '\u2191';
  document.body.appendChild(backTop);
  backTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' }));
  addEventListener('scroll', () => backTop.classList.toggle('show', scrollY > 400), { passive: true });
})();