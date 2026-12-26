/* Router + shell. Hash routing keeps the prototype deployable on GitHub Pages or Vercel with no server rules. */
(function () {
  const CC = window.CC, esc = CC.esc, I = CC.icon;
  CC.routes = []; CC.actions = {}; CC.forms = {}; CC.changes = {}; CC.inputs = {};
  CC.ROLE = { seeker: 'Care Seeker', caregiver: 'Caregiver', admin: 'Administrator' };

  CC.route = (pattern, def) => {
    const keys = [];
    const re = new RegExp('^' + pattern.replace(/:([a-z]+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '/?$');
    CC.routes.push(Object.assign({ re, keys, pattern }, def));
  };
  CC.parse = () => {
    const h = location.hash.slice(1) || '/'; const i = h.indexOf('?');
    const path = i < 0 ? h : h.slice(0, i), q = {};
    new URLSearchParams(i < 0 ? '' : h.slice(i + 1)).forEach((v, k) => (q[k] = v));
    return { path, q };
  };
  CC.href = (path, q) => { const p = new URLSearchParams(); Object.entries(q || {}).forEach(([k, v]) => v !== '' && v != null && p.set(k, v)); const s = p.toString(); return '#' + path + (s ? '?' + s : ''); };
  CC.go = (path, q) => { const h = CC.href(path, q); if (h === location.hash || (path === '/' && !location.hash)) CC.render(); else location.hash = h.slice(1); };

  const NAV = {
    seeker: [['/dashboard', 'Home', 'house'], ['/explore', 'Find care', 'search'], ['/matches', 'My matches', 'sparkles'], ['/bookings', 'Bookings', 'calendar-check'], ['/care', 'Care', 'clipboard-list'], ['/circle', 'Care contacts', 'mail-check'], ['/feedback', 'Feedback', 'message-square-heart'], ['/safety', 'Trust and safety', 'shield-check']],
    caregiver: [['/dashboard', 'Home', 'house'], ['/bookings', 'Requests', 'inbox'], ['/schedule', 'Schedule', 'calendar-days'], ['/care', 'Care', 'clipboard-list'], ['/profile', 'My profile', 'id-card'], ['/safety', 'Trust and safety', 'shield-check']],
    admin: [['/dashboard', 'Dashboard', 'layout-dashboard'], ['/admin/users', 'Users', 'users'], ['/admin/caregivers', 'Caregivers', 'user-check'], ['/bookings', 'Bookings', 'calendar-check'], ['/admin/moderation', 'Complaints and feedback', 'flag'], ['/admin/categories', 'Categories', 'tags']]
  };
  const BOTTOM = {
    seeker: [['/dashboard', 'Home', 'house'], ['/explore', 'Find', 'search'], ['/bookings', 'Bookings', 'calendar-check'], ['/care', 'Care', 'clipboard-list'], ['more', 'More', 'ellipsis']],
    caregiver: [['/dashboard', 'Home', 'house'], ['/bookings', 'Requests', 'inbox'], ['/schedule', 'Schedule', 'calendar-days'], ['/care', 'Care', 'clipboard-list'], ['/profile', 'Profile', 'id-card']],
    admin: [['/dashboard', 'Home', 'layout-dashboard'], ['/admin/users', 'Users', 'users'], ['/admin/caregivers', 'Caregivers', 'user-check'], ['/bookings', 'Bookings', 'calendar-check'], ['more', 'More', 'ellipsis']]
  };
  const SOLID_ICON = { house:'fa-house', search:'fa-magnifying-glass', 'calendar-check':'fa-calendar-check', 'clipboard-list':'fa-clipboard-list', ellipsis:'fa-ellipsis', inbox:'fa-inbox', 'calendar-days':'fa-calendar-days', 'id-card':'fa-id-card', 'layout-dashboard':'fa-gauge-high', users:'fa-users', 'user-check':'fa-user-check', route:'fa-route', sparkles:'fa-wand-magic-sparkles', play:'fa-play' };
  const bottomIcon = (name) => `<i class="fa-solid ${SOLID_ICON[name] || 'fa-circle'}" aria-hidden="true"></i>`;
  CC.NAV = NAV;

  CC.whoAmI = () => {
    const S = CC.S();
    if (S.role === 'caregiver') { const c = CC.cg(S.caregiverId); return { name: c.name, tone: c.tone }; }
    if (S.role === 'admin') return { name: 'Care Team Admin', tone: 2 };
    return { name: (S.auth && S.auth.name) || S.seeker.name, tone: 1 };
  };
  CC.setRole = (role, cgId) => { const S = CC.S(); S.role = role; if (cgId) S.caregiverId = cgId; CC.save(); };
  CC.actAs = (role, cgId, path) => { CC.setRole(role, cgId); CC.toast('Now viewing as ' + CC.ROLE[role] + (role === 'caregiver' ? ': ' + CC.cg(CC.S().caregiverId).name : '')); CC.go(path || '/dashboard'); };

  function navActive(href, path, def) { const t = def && def.nav ? def.nav : path; return href === '/dashboard' ? t === '/dashboard' : t === href || t.startsWith(href + '/'); }

  function header(def) {
    const S = CC.S(), me = CC.whoAmI(), landing = def.layout === 'landing', authPage = def.layout === 'auth', signedIn = !!(S.auth && S.auth.signedIn);
    const roleItems = ['seeker', 'caregiver', 'admin'].map((r) => {
      const n = r === 'seeker' ? S.seeker.name : r === 'admin' ? 'Care Team Admin' : CC.cg(S.caregiverId).name;
      return `<button type="button" class="pop-item" role="menuitemradio" aria-checked="${S.role === r}" data-action="switchRole" data-role="${r}">${CC.avatar(n, r === 'seeker' ? 1 : r === 'admin' ? 2 : 3, 'sm')}<span><b>${CC.ROLE[r]}</b><small>${esc(n)}</small></span></button>`;
    }).join('');
    const alerts = (S.notifications || []).filter((n) => !n.read && n.forRole === S.role && (S.role === 'caregiver' ? n.caregiverId === S.caregiverId : n.seekerId === S.seeker.id)).length;
    return `<header class="header ${landing ? 'header-landing' : ''}">
      <a class="logo" href="#/" aria-label="CareConnect home"><span class="brand-mark" aria-hidden="true"><i class="fa-solid fa-heart-pulse"></i></span><span>CareConnect</span></a>
      ${landing ? `<nav class="topnav" aria-label="Sections"><a href="#/" data-action="scrollTo" data-target="how">How it works</a><a href="#/" data-action="scrollTo" data-target="features">Features</a><a href="#/" data-action="scrollTo" data-target="trust">Trust</a><a href="#/" data-action="scrollTo" data-target="demo">Try the demo</a></nav>` : ''}
      <span class="spacer"></span>
      ${landing ? (signedIn ? `<a class="btn secondary sm hide-sm" href="#/dashboard">Open app</a><a class="btn primary sm header-cta" href="#/assessment" aria-label="${CC.t('Find care')}" data-action="startSeeker"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><span>${CC.t('Find care')}</span></a>` : `<a class="btn secondary sm header-login" href="#/auth?mode=login">${CC.language() === 'id' ? 'Masuk' : 'Sign in'}</a><a class="btn primary sm header-cta" href="#/auth?mode=signup" aria-label="${CC.language() === 'id' ? 'Daftar akun' : 'Create an account'}"><i class="fa-solid fa-user-plus" aria-hidden="true"></i><span>${CC.language() === 'id' ? 'Daftar' : 'Sign up'}</span></a>`) : ''}
      <button type="button" class="language-toggle" data-action="toggleLanguage" aria-label="Switch language">${CC.language() === 'id' ? 'ID' : 'EN'}<span>${CC.language() === 'id' ? 'Bahasa Indonesia' : 'English'}</span></button>
      ${signedIn && !authPage ? `<div class="account-menu" style="position:relative">
        <button type="button" class="btn secondary sm" data-action="menu" aria-haspopup="true" aria-expanded="false" aria-label="Demo role menu" style="padding:4px 10px 4px 5px">${CC.avatar(me.name, me.tone, 'sm')}<span class="hide-sm" style="text-align:left;line-height:1.1"><span class="xs muted" style="display:block;font-weight:600">${CC.ROLE[S.role]}</span>${esc(S.role === 'admin' ? 'Admin' : me.name.split(' ')[0])}</span>${alerts ? `<span class="notification-count">${alerts}</span>` : ''}${I('chevron-down', 'sm')}</button>
        <div class="popover hide" id="menu" role="menu">
          <p class="xs muted" style="padding:6px 10px 2px;font-weight:700">${CC.language() === 'id' ? 'Ganti peran demo' : 'Switch demo role'}</p>${alerts ? `<div class="notification-list">${(S.notifications || []).filter((n) => !n.read && n.forRole === S.role && (S.role === 'caregiver' ? n.caregiverId === S.caregiverId : n.seekerId === S.seeker.id)).slice(0, 5).map((n) => `<div class="notice ${n.urgent ? 'urgent-notice' : 'warn'}" style="margin:6px 0">${I(n.urgent ? 'triangle-alert' : 'bell', 'sm')}<span>${esc(n.text)}<a class="small strong" style="display:block" href="${n.kind === 'caregiverApplication' ? '#/caregiver-review' : '#/bookings/' + n.bookingId}">${n.kind === 'caregiverApplication' ? (CC.language() === 'id' ? 'Lihat status pendaftaran' : 'View application status') : 'Open booking'}</a></span></div>`).join('')}<button class="btn ghost sm block" data-action="clearNotifications">Mark notifications read</button></div>` : ''}${roleItems}
          <div class="field" style="padding:6px 10px"><label class="xs muted" for="actas" style="font-weight:700">Caregiver identity for the demo</label><select class="select" id="actas" data-change="actAsSelect">${CC.options(CC.caregivers().map((c) => [c.id, c.name]), S.caregiverId)}</select></div>
          <div class="divider" style="margin:6px 0"></div>
          <button type="button" class="pop-item" data-action="resetDemo">${I('rotate-ccw')}<span><b>Reset demo data</b><small>Restore the starting dataset</small></span></button>
        <button type="button" class="pop-item sign-out-item" data-action="signOut"><i class="fa-solid fa-right-from-bracket" aria-hidden="true"></i><span><b>${CC.language() === 'id' ? 'Keluar' : 'Sign out'}</b><small>${CC.language() === 'id' ? 'Akhiri sesi demo ini' : 'End this demo session'}</small></span></button>
        </div></div>` : ''}
    </header>`;
  }

  function sidebar(def, path) {
    const S = CC.S(), me = CC.whoAmI();
    return `<aside class="side" aria-label="Main navigation"><div class="who"><div class="row">${CC.avatar(me.name, me.tone)}<div style="min-width:0"><b style="display:block;line-height:1.2">${esc(me.name)}</b><span class="xs muted">${CC.ROLE[S.role]}</span></div></div></div>
      ${NAV[S.role].map(([h, l, ic]) => `<a class="nav" href="#${h}" title="${esc(l)}" ${navActive(h, path, def) ? 'aria-current="page"' : ''}>${I(ic)}<span>${esc(l)}</span></a>`).join('')}
      <div class="demo-note">${I('flask-conical', 'sm')} Prototype. Data stays in this browser only.</div></aside>`;
  }
  function bottomNav(def, path) {
    const S = CC.S();
    return `<nav class="bottom" aria-label="Quick navigation">${BOTTOM[S.role].map(([h, l, ic]) => h === 'more' ? `<button type="button" data-action="more">${bottomIcon(ic)}<span>${CC.t(l)}</span></button>` : `<a href="#${h}" ${navActive(h, path, def) ? 'aria-current="page"' : ''}>${bottomIcon(ic)}<span>${CC.t(l)}</span></a>`).join('')}</nav>`;
  }
  function landingBottom() {
    return `<nav class="bottom landing-bottom" aria-label="Quick navigation"><button type="button" data-action="scrollTo" data-target="top" aria-current="location">${bottomIcon('house')}<span>${CC.t('Top')}</span></button><button type="button" data-action="scrollTo" data-target="how">${bottomIcon('route')}<span>${CC.t('How')}</span></button><button type="button" data-action="scrollTo" data-target="features">${bottomIcon('sparkles')}<span>${CC.t('Features')}</span></button><button type="button" data-action="scrollTo" data-target="demo">${bottomIcon('play')}<span>${CC.t('Demo')}</span></button><a href="#/assessment" data-action="startSeeker">${bottomIcon('search')}<span>${CC.t('Find')}</span></a></nav>`;
  }

  CC.guard = (roles) => {
    const S = CC.S(); if (!roles || roles.includes(S.role)) return null;
    const r = roles[0];
    return `<div class="empty card">${'<span class="ico-badge">' + I('lock-keyhole') + '</span>'}<h3>This page is for the ${CC.ROLE[r]} role</h3><p>You are viewing as ${CC.ROLE[S.role]}. Switch roles to continue. No login is needed in this demo.</p><button class="btn primary" data-action="switchRole" data-role="${r}" data-stay="1">Switch to ${CC.ROLE[r]}</button></div>`;
  };

  let lastPath = null;
  let scrollSyncQueued = false;
  function syncLandingNav() {
    const nav = document.querySelector('.landing-bottom'); if (!nav) return;
    const items = [...nav.querySelectorAll('[data-target]')]; let active = 'top';
    const threshold = Math.min(230, window.innerHeight * .34);
    items.forEach((el) => { const target = el.dataset.target !== 'top' && document.getElementById(el.dataset.target); if (target && target.getBoundingClientRect().top <= threshold) active = el.dataset.target; });
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 32) active = 'demo';
    items.forEach((el) => { if (el.dataset.target === active) el.setAttribute('aria-current', 'location'); else el.removeAttribute('aria-current'); });
  }
  function syncHeaderScroll() {
    if (scrollSyncQueued) return;
    scrollSyncQueued = true;
    window.requestAnimationFrame(() => {
      document.querySelector('.header')?.classList.toggle('is-scrolled', window.scrollY > 28);
      syncLandingNav();
      scrollSyncQueued = false;
    });
  }
  window.addEventListener('scroll', syncHeaderScroll, { passive: true });
  CC.render = () => {
    CC.closeSelects();
    const { path, q } = CC.parse();
    CC.destroyCharts();
    let def = null, params = {};
    for (const r of CC.routes) { const m = path.match(r.re); if (m) { def = r; r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1]))); break; } }
    if (!def) def = { title: 'Page not found', layout: 'app', render: () => CC.empty('compass', 'We could not find that page', 'The link may be old. Go back to your dashboard to continue.', '<a class="btn primary" href="#/dashboard">Go to dashboard</a>') };
    const signedIn = !!(CC.S().auth && CC.S().auth.signedIn);
    if (!signedIn && path !== '/' && path !== '/auth') { const next = location.hash.slice(1) || '/dashboard'; location.hash = CC.href('/auth', { mode: 'signup', next }); return; }
    if (signedIn && CC.S().role === 'caregiver') { const c = CC.cg(CC.S().caregiverId); if (c && c.applicationStatus && c.applicationStatus !== 'approved' && path !== '/caregiver-review' && !(c.applicationStatus === 'rejected' && path === '/profile')) { location.hash = '#/caregiver-review'; return; } }
    const landing = def.layout === 'landing', authPage = def.layout === 'auth';
    let body;
    try { body = CC.guard(def.roles) || def.render(params, q); } catch (e) { console.error(e); body = CC.empty('triangle-alert', 'Something went wrong on this page', 'Reload the page. If it continues, use Reset demo data in the role menu.'); }
    const app = document.getElementById('app');
    app.innerHTML = `${landing ? `<div class="demo-banner">${CC.t('Competition prototype for Social Care and Well-being. Caregivers, families and data shown here are fictional.')}</div>` : ''}${header(def)}
      <div class="layout ${landing ? 'noside' : authPage ? 'auth-layout' : ''}">${landing || authPage ? '' : sidebar(def, path)}<main id="main" tabindex="-1">${body}</main></div>${landing ? landingBottom() : authPage ? '' : bottomNav(def, path)}${CC.compareBar && !landing && !authPage ? CC.compareBar(path) : ''}`;
    syncHeaderScroll();
    document.title = (def.title ? CC.t(def.title) + ' · ' : '') + 'CareConnect';
    const description = document.querySelector('meta[name="description"]');
    const ogTitle = document.querySelector('meta[property="og:title"]');
    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (description) description.content = CC.t('Find caregivers for older adults, child care and post-hospital recovery. Compare care fit, schedules and rates, then manage care plans and daily updates.');
    if (ogTitle) ogTitle.content = CC.t('CareConnect — Trusted in-home care for your family');
    if (ogDescription) ogDescription.content = CC.t('Find caregivers for older adults, child care and post-hospital recovery. Compare care fit, schedules and rates, then manage care plans and daily updates.');
    CC.icons();
    if (def.after) { try { def.after(params, q); } catch (e) { console.error(e); } }
    CC.translate(document.body);
    const lang = CC.language();
    const toggle = document.querySelector('[data-action="toggleLanguage"]');
    if (toggle) { toggle.innerHTML = `${lang === 'id' ? 'ID' : 'EN'}<span>${lang === 'id' ? 'Bahasa Indonesia' : 'English'}</span>`; toggle.setAttribute('aria-label', CC.t(lang === 'id' ? 'Switch to English' : 'Switch to Indonesian')); }
    CC.enhanceSelects(document.getElementById('app'));
    if (lastPath !== path) { window.scrollTo(0, 0); lastPath = path; if (CC._focusMain) document.getElementById('main').focus({ preventScroll: true }); }
    CC._focusMain = true;
  };
  CC.refresh = () => { const y = window.scrollY, f = lastPath; CC.render(); window.scrollTo(0, y); lastPath = f; };

  /* ---- Event delegation ---- */
  document.addEventListener('click', (e) => {
    if (e.target.closest('.skip')) {
      const main = document.getElementById('main');
      if (main) { e.preventDefault(); main.focus(); main.scrollIntoView({ block: 'start' }); }
      return;
    }
    const menu = document.getElementById('menu');
    if (menu && !menu.classList.contains('hide') && !e.target.closest('#menu') && !e.target.closest('[data-action="menu"]')) { menu.classList.add('hide'); const b = document.querySelector('[data-action="menu"]'); b && b.setAttribute('aria-expanded', 'false'); }
    const el = e.target.closest('[data-action]'); if (!el) return;
    const fn = CC.actions[el.dataset.action]; if (!fn) return;
    if (el.tagName === 'BUTTON' && !el.type) el.type = 'button';
    const r = fn(el, e); if (r === false) e.preventDefault();
  });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault();
    const missingSelect = [...f.querySelectorAll('select[data-custom-required]')].find((select) => !select.value);
    if (missingSelect) { const wrap = missingSelect.closest('.select-wrap'), trigger = wrap?.querySelector('.select-trigger'); wrap?.classList.add('has-error'); trigger?.setAttribute('aria-invalid', 'true'); let note = wrap?.querySelector('.select-error'); if (!note) { note = document.createElement('span'); note.className = 'select-error'; note.id = trigger.id + '-error'; note.textContent = CC.t('Choose an option before continuing.'); wrap.appendChild(note); trigger.setAttribute('aria-describedby', note.id); } trigger?.focus(); return; }
    const fn = CC.forms[f.dataset.form]; fn && fn(f, CC.formData(f), e);
  });
  document.addEventListener('change', (e) => { const el = e.target.closest('[data-change]'); if (el && CC.changes[el.dataset.change]) CC.changes[el.dataset.change](el, e); });
  document.addEventListener('input', (e) => { const el = e.target.closest('[data-input]'); if (el && CC.inputs[el.dataset.input]) CC.inputs[el.dataset.input](el, e); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { const m = document.getElementById('menu'); if (m && !m.classList.contains('hide')) { m.classList.add('hide'); const b = document.querySelector('[data-action="menu"]'); b && (b.setAttribute('aria-expanded', 'false'), b.focus()); } } });
  window.addEventListener('hashchange', () => CC.render());

  CC.actions.menu = (el) => { const m = document.getElementById('menu'); const open = m.classList.toggle('hide') === false; el.setAttribute('aria-expanded', String(open)); };
  CC.actions.switchRole = (el) => { CC.actAs(el.dataset.role, null, el.dataset.stay ? CC.parse().path + location.hash.slice(1).replace(/^[^?]*/, '') : '/dashboard'); };
  CC.changes.actAsSelect = (el) => { const S = CC.S(); S.caregiverId = el.value; CC.save(); if (S.role === 'caregiver') CC.go('/dashboard'); else { CC.toast('Caregiver identity set to ' + CC.cg(el.value).name); CC.refresh(); const m = document.getElementById('menu'); m && m.classList.remove('hide'); } };
  CC.actions.resetDemo = async () => { const ok = await CC.confirm('Reset demo data?', 'This restores the starting dataset and clears your assessment, bookings, plans and reports.', 'Reset data', true); if (!ok) return; CC.resetData(); CC.toast('Demo data restored'); CC.go('/'); };
  CC.actions.signOut = () => { const S = CC.S(); S.auth = { signedIn: false, name: '', email: '' }; CC.save(); CC.go('/'); };
  CC.actions.clearNotifications = () => { const S = CC.S(); (S.notifications || []).filter((n) => n.forRole === S.role && (S.role === 'caregiver' ? n.caregiverId === S.caregiverId : n.seekerId === S.seeker.id)).forEach((n) => n.read = true); CC.save(); CC.refresh(); };
  CC.actions.appResubmit = () => { const S = CC.S(), c = (S.registeredCaregivers || []).find((x) => x.id === S.caregiverId); if (!c) return; c.applicationStatus = 'pending'; c.status = 'pending'; c.applicationSubmittedAt = Date.now(); c.applicationReviewedAt = null; c.applicationReason = ''; CC.save(); CC.toast(CC.language() === 'id' ? 'Pendaftaran dikirim ulang untuk ditinjau.' : 'Application resubmitted for review.'); CC.refresh(); };
  CC.actions.scrollTo = (el, e) => { if (location.hash && location.hash !== '#/' && location.hash !== '') { return true; } const t = el.dataset.target === 'top' ? document.body : document.getElementById(el.dataset.target); t && t.scrollIntoView({ behavior: 'smooth', block: 'start' }); return false; };
  CC.actions.startSeeker = () => { const S = CC.S(); if (S.role !== 'seeker') { S.role = 'seeker'; CC.save(); } return true; };
  CC.actions.more = () => {
    const S = CC.S(), shown = BOTTOM[S.role].map((x) => x[0]), rest = NAV[S.role].filter((x) => !shown.includes(x[0]));
    const extra = S.role === 'seeker' ? [['/assessment', 'Care needs assessment', 'clipboard-check']] : [];
    const root = document.getElementById('modal-root');
    const back = document.createElement('div'); back.className = 'modal-back';
    const previous = document.activeElement;
    back.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="More"><h3>More</h3><div class="col gap-8">${rest.concat(extra).map(([h, l, ic]) => `<a class="btn secondary block" style="justify-content:flex-start" href="#${h}">${I(ic)} ${esc(l)}</a>`).join('')}<button type="button" class="btn ghost block" data-close>Close</button></div></div>`;
    root.appendChild(back); CC.icons(); CC.translate(back);
    const close = () => {
      back.remove();
      document.removeEventListener('keydown', onKey);
      if (previous?.isConnected) previous.focus();
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      if (e.key === 'Tab') {
        const items = [...back.querySelectorAll('a,button')];
        if (e.shiftKey && document.activeElement === items[0]) { e.preventDefault(); items.at(-1).focus(); }
        else if (!e.shiftKey && document.activeElement === items.at(-1)) { e.preventDefault(); items[0].focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    back.querySelector('a,button')?.focus();
    back.addEventListener('click', (e) => { if (e.target === back || e.target.closest('a') || e.target.closest('[data-close]')) close(); });
  };
  CC.actions.printPage = () => window.print();
  CC.actions.toggleLanguage = () => { CC.setLanguage(CC.language() === 'id' ? 'en' : 'id'); CC._exHash = null; CC.render(); };
})();
