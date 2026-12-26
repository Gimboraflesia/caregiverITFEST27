/* Accessible select popups, positioned outside scrolling cards and dialogs. */
(function () {
  const CC = window.CC;
  let active = null;
  const menus = new WeakMap();
  const visibleOptions = (list) => [...list.querySelectorAll('.select-option:not(:disabled):not([hidden])')];
  CC.closeSelects = (except) => {
    if (!active || active.wrap === except) return;
    const { wrap, trigger, menu } = active;
    active = null;
    wrap.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    menu.remove();
  };
  CC.refreshSelect = (select) => {
    const wrap = select?.closest('.select-wrap');
    const trigger = wrap?.querySelector('.select-trigger');
    if (!trigger) return;
    trigger.querySelector('.select-value').textContent = select.selectedOptions[0]?.textContent || '';
    trigger.disabled = select.disabled;
    if (select.value) {
      wrap.classList.remove('has-error');
      trigger.removeAttribute('aria-invalid');
      wrap.querySelector('.select-error')?.remove();
    }
    const menu = menus.get(wrap);
    menu?.querySelectorAll('.select-option').forEach((item) => {
      const selected = item.dataset.value === select.value;
      item.setAttribute('aria-selected', String(selected));
      item.querySelector('.select-option-check').textContent = selected ? '✓' : '';
    });
  };
  function place() {
    if (!active) return;
    const { trigger, menu } = active;
    if (!trigger.isConnected) { CC.closeSelects(); return; }
    const r = trigger.getBoundingClientRect();
    if (r.bottom <= 0 || r.top >= window.innerHeight) { CC.closeSelects(); return; }
    const width = Math.min(Math.max(r.width, 220), window.innerWidth - 24);
    const below = Math.max(0, window.innerHeight - r.bottom - 12);
    const above = Math.max(0, r.top - 12);
    const up = below < Math.min(menu.scrollHeight + 8, 300) && above > below;
    const room = up ? above : below;
    menu.style.width = width + 'px';
    menu.style.left = Math.max(12, Math.min(r.left, window.innerWidth - width - 12)) + 'px';
    menu.style.maxHeight = Math.max(44, Math.min(320, room)) + 'px';
    menu.style.top = up ? 'auto' : (r.bottom + 7) + 'px';
    menu.style.bottom = up ? (window.innerHeight - r.top + 7) + 'px' : 'auto';
  }
  CC.enhanceSelects = (root = document) => {
    root.querySelectorAll('select.select:not([data-select-enhanced])').forEach((select) => {
      select.dataset.selectEnhanced = 'true';
      const label = select.labels?.[0] || select.closest('.field')?.querySelector('label');
      const wrap = document.createElement('div');
      wrap.className = 'select-wrap';
      if (/width\s*:\s*auto/i.test(select.getAttribute('style') || '')) wrap.classList.add('is-auto');
      select.before(wrap);
      wrap.append(select);
      select.classList.add('select-native');
      select.tabIndex = -1;
      select.setAttribute('aria-hidden', 'true');
      if (select.required) { select.dataset.customRequired = 'true'; select.required = false; }
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'select-trigger';
      trigger.id = (select.id || 'cc-select-' + Math.random().toString(36).slice(2)) + '-trigger';
      const name = label?.textContent.trim() || select.getAttribute('aria-label') || 'Choose an option';
      trigger.setAttribute('role', 'combobox');
      trigger.setAttribute('aria-label', name);
      trigger.setAttribute('aria-haspopup', 'listbox');
      trigger.setAttribute('aria-expanded', 'false');
      if (select.dataset.customRequired) trigger.setAttribute('aria-required', 'true');
      trigger.innerHTML = '<span class="select-value"></span><span class="select-trigger-icon" aria-hidden="true"><i class="fa-solid fa-chevron-down"></i></span>';
      if (label) label.htmlFor = trigger.id;
      const menu = document.createElement('div');
      menu.className = 'select-menu select-portal';
      menus.set(wrap, menu);
      const list = document.createElement('div');
      list.className = 'select-options';
      list.id = trigger.id + '-list';
      list.setAttribute('role', 'listbox');
      list.setAttribute('aria-label', name);
      trigger.setAttribute('aria-controls', list.id);
      if (select.options.length > 8) {
        const search = document.createElement('input');
        search.type = 'search';
        search.className = 'select-search';
        search.placeholder = CC.t('Search options');
        search.setAttribute('aria-label', search.placeholder);
        search.addEventListener('input', () => {
          list.querySelectorAll('.select-option').forEach((item) => {
            item.hidden = !item.textContent.toLowerCase().includes(search.value.trim().toLowerCase());
          });
        });
        search.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); visibleOptions(list)[0]?.focus(); }
        });
        menu.append(search);
      }
      [...select.options].forEach((option) => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'select-option';
        item.setAttribute('role', 'option');
        item.dataset.value = option.value;
        item.disabled = option.disabled;
        const text = document.createElement('span');
        text.className = 'select-option-label';
        text.textContent = option.textContent;
        const check = document.createElement('span');
        check.className = 'select-option-check';
        check.setAttribute('aria-hidden', 'true');
        item.append(text, check);
        item.addEventListener('click', () => {
          select.value = option.value;
          CC.closeSelects();
          CC.refreshSelect(select);
          trigger.focus({ preventScroll: true });
          select.dispatchEvent(new Event('change', { bubbles: true }));
        });
        item.addEventListener('keydown', (e) => {
          const items = visibleOptions(list), index = items.indexOf(item);
          let next;
          if (e.key === 'ArrowDown') next = items[(index + 1) % items.length];
          if (e.key === 'ArrowUp') next = items[(index - 1 + items.length) % items.length];
          if (e.key === 'Home') next = items[0];
          if (e.key === 'End') next = items[items.length - 1];
          if (next) { e.preventDefault(); next.focus(); }
        });
        list.append(item);
      });
      menu.append(list);
      menu.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' || e.key === 'Tab') {
          if (e.key === 'Escape') e.preventDefault();
          CC.closeSelects();
          trigger.focus({ preventScroll: true });
        }
      });
      const open = () => {
        if (trigger.disabled) return;
        if (active?.wrap === wrap) { CC.closeSelects(); return; }
        CC.closeSelects();
        const search = menu.querySelector('.select-search');
        if (search) {
          search.value = '';
          list.querySelectorAll('.select-option').forEach((item) => { item.hidden = false; });
        }
        active = { wrap, trigger, menu };
        wrap.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
        document.body.append(menu);
        place();
        const current = list.querySelector('[aria-selected="true"]:not(:disabled)') || visibleOptions(list)[0];
        (search || current)?.focus({ preventScroll: true });
        if (!search && current) list.scrollTop = Math.max(0, current.offsetTop - list.offsetTop);
      };
      trigger.addEventListener('click', open);
      trigger.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (active?.wrap !== wrap) open(); }
      });
      wrap.append(trigger);
      select.addEventListener('change', () => CC.refreshSelect(select));
      CC.refreshSelect(select);
    });
    CC.icons();
  };
  document.addEventListener('pointerdown', (e) => {
    if (active && !active.wrap.contains(e.target) && !active.menu.contains(e.target)) CC.closeSelects();
  });
  window.addEventListener('resize', () => CC.closeSelects(), { passive: true });
  document.addEventListener('scroll', (e) => {
    if (active && !active.menu.contains(e.target)) place();
  }, { passive: true, capture: true });
})();
