(function () {
  const CC = window.CC, esc = CC.esc, I = CC.icon;

  CC.route('/circle', { title: 'Care contacts', roles: ['seeker'], render() {
    const members = CC.S().circle.members;
    return CC.pageHead('Care contacts', 'Keep trusted people in the loop by email. Contacts do not need a CareConnect account.', `<button class="btn primary" data-action="cmAdd">${I('mail-check')} Add email contact</button>`) +
      CC.simNote('This prototype saves contact details in this browser and opens your email app to send an invitation. It does not send or share reports automatically.') +
      `<div class="grid g3 keep2 mt-24"><div class="card sm stat"><b>${members.length}</b><span>email contacts</span></div></div>
      <section class="col mt-24" style="gap:14px">${members.length ? members.map((m) => `<article class="card"><div class="row wrap between" style="gap:14px"><div class="row">${CC.avatar(m.name || m.email, 2)}<div><h3>${esc(m.name || m.email)}</h3><p class="muted small">${esc(m.email || 'No email address saved')}</p></div></div><div class="row wrap gap-8">${m.email ? `<a class="btn secondary sm" href="mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent('Care update for ' + (CC.S().seeker.name || 'our family'))}&body=${encodeURIComponent('Hi ' + (m.name || '') + ',\\n\\nI would like to keep you informed about care updates. Please reply to this email so we can coordinate.')}">${I('mail-check', 'sm')} Open email</a>` : ''}<button class="btn danger sm" data-action="cmRemove" data-id="${esc(m.id)}">${I('user-minus', 'sm')} Remove</button></div></div></article>`).join('') : CC.empty('mail-check', 'No email contacts yet', 'Add a trusted person’s email address to prepare an invitation.')}</section>`;
  } });

  CC.actions.cmAdd = async () => {
    const r = await CC.modal({ title: 'Add an email contact', html: `<div class="col" style="gap:14px">${CC.field('Name (optional)', '<input class="input" name="name" id="cm-name" autocomplete="off">', '', 'cm-name')}${CC.field('Email address', '<input class="input" name="email" id="cm-mail" type="email" placeholder="name@example.com" required>', 'You can use your email app to contact them. No invitation is sent automatically.', 'cm-mail')}<p class="err hide" id="cm-err" role="alert"></p></div>`,
      actions: [{ label: 'Cancel', value: false }, { label: 'Save contact', cls: 'primary', value: true, collect: true, validate: (v, box) => { const e = box.querySelector('#cm-err'); let m = ''; if (!/^\\S+@\\S+\\.\\S+$/.test((v.email || '').trim())) m = 'Enter a valid email address.'; else if (CC.S().circle.members.some((x) => (x.email || '').toLowerCase() === v.email.trim().toLowerCase())) m = 'This email is already saved.'; e.textContent = m; e.classList.toggle('hide', !m); return !m; } }] });
    if (!r) return;
    const c = CC.S().circle; c.members.push({ id: CC.uid('cm'), name: r.name.trim(), email: r.email.trim(), status: 'saved' }); CC.save(); CC.toast('Email contact saved'); CC.refresh();
  };
  CC.actions.cmRemove = async (el) => { const c = CC.S().circle, m = c.members.find((x) => x.id === el.dataset.id); if (!m) return; if (!(await CC.confirm(`Remove ${m.email || m.name}?`, 'This only removes the saved contact from this browser.', 'Remove', true))) return; c.members = c.members.filter((x) => x.id !== m.id); CC.save(); CC.toast('Email contact removed'); CC.refresh(); };
})();
