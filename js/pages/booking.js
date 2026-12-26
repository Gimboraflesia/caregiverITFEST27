(function () {
  const CC = window.CC, esc = CC.esc, I = CC.icon, D = CC.data;
  const TIMES = Array.from({ length: 17 }, (_, i) => String(6 + i).padStart(2, '0') + ':00');

  CC.setBookingStatus = (b, status, by, note) => {
    b.status = status; b.history.push({ status, ts: Date.now(), by, note: note || '' }); CC.save();
  };
  const cost = (c, d) => ({ visits: d.days.length * d.weeks, hours: d.days.length * d.weeks * d.hours, total: c.rate * d.hours * d.days.length * d.weeks });

  function summary(c, d) {
    const k = cost(c, d), miss = d.days.filter((day) => !(c.availability[day] || []).includes(d.shift));
    return `<div class="row">${CC.avatar(c.name, c.tone)}<div><b>${esc(c.name)}</b><div class="muted small">${CC.money(c.rate)} per hour</div></div></div><hr class="divider">
      <dl class="kv" style="grid-template-columns:110px 1fr"><dt>Visits</dt><dd>${k.visits} (${d.days.length} a week for ${d.weeks} weeks)</dd><dt>Hours</dt><dd>${k.hours} hours in total</dd><dt>Estimate</dt><dd><b style="font-size:1.3rem">${CC.money(k.total)}</b></dd></dl>
      ${miss.length ? `<div class="notice warn mt-16">${I('triangle-alert')}<span>${esc(c.name.split(' ')[0])} is not listed as available on ${esc(miss.map(CC.dayLabel).join(', '))} (${esc(CC.shiftLabel(d.shift).toLowerCase())}). The request can still be sent, but it may be declined.</span></div>` : `<div class="notice ok mt-16">${I('circle-check')}<span>${esc(c.name.split(' ')[0])} is available for all the days and times you chose.</span></div>`}
        <p class="xs muted mt-16">Estimate only. No payment is taken in this prototype.</p>`;
  }
  const readForm = (f) => { const d = CC.formData(f); return { days: CC.arr(d.days), shift: d.shift || 'morning', hours: +d.hours || 4, weeks: +d.weeks || 4, data: d }; };

  CC.route('/book/:id', { title: 'Book a caregiver', roles: ['seeker'], nav: '/explore', render(p) {
    const S = CC.S(), c = CC.cg(p.id), a = S.assessment;
    if (!c) return CC.empty('user-x', 'Caregiver not found', 'Choose a caregiver to book.', '<a class="btn primary" href="#/explore">Find care</a>');
    if (!CC.isVisible(c)) return CC.empty('ban', 'Not accepting bookings', `${c.name} is not accepting new bookings right now.`, '<a class="btn primary" href="#/explore">Find another caregiver</a>');
    const min = new Date(Date.now() + 864e5).toISOString().slice(0, 10), requestedDate = a && a.startDate && a.startDate > CC.today() ? a.startDate : '';
    const t = requestedDate || new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10);
    const d = { days: a ? a.days : ['mon', 'tue', 'wed', 'thu', 'fri'], shift: a ? a.shifts[0] : 'morning', hours: a ? a.hours : 4, weeks: 4 };
    const shiftDef = D.shifts.find((s) => s[0] === d.shift);
    return `<a class="btn ghost sm" href="#/caregiver/${c.id}" style="margin-left:-12px">${I('arrow-left', 'sm')} Back to passport</a>${CC.pageHead('Request a booking', `Send a request to ${esc(c.name)}. They review the request and usually reply within a day.`)}${CC.simNote()}
    <div class="split mt-24"><form class="card" id="bookform" data-form="book" data-input="bookCalc" data-change="bookCalc" data-cg="${c.id}" novalidate>
      <div class="grid g2">${CC.field('Who will receive care?', `<input class="input" id="b-rname" name="rname" value="${esc(a ? a.recipient.name : '')}" placeholder="Full name or nickname" autocomplete="off">`, '', 'b-rname')}
        ${CC.field('Care category', `<select class="select" id="b-cat" name="category">${CC.options(S.categories.filter((x) => x.active).map((x) => [x.id, x.name]), a ? a.category : c.categories[0])}</select>`, '', 'b-cat')}</div>
      <div class="grid g2 mt-24">${CC.field('Contact phone', `<input class="input" id="b-phone" name="phone" type="tel" autocomplete="tel" value="${esc(S.seeker.phone || '')}" placeholder="08xx xxxx xxxx">`, 'Demo only; not sent outside this browser.', 'b-phone')}${CC.field('Care address', `<input class="input" id="b-address" name="address" autocomplete="street-address" value="" placeholder="Street, building, and unit">`, 'Add the visit location so the caregiver can review it.', 'b-address')}</div>
      <div class="field mt-24"><span class="lbl">Days of the week</span>${CC.chips('days', D.days.map((x) => [x[0], x[1]]), d.days)}</div>
      <div class="field mt-24"><span class="lbl">Time of day</span>${CC.chips('shift', D.shifts.map((x) => [x[0], x[1] + ' (' + x[2] + ')']), d.shift, 'radio')}</div>
      <div class="grid g3 mt-24">${CC.field('Start date', `<input class="input" id="b-start" type="date" name="startDate" min="${min}" value="${t}">`, requestedDate ? 'Prefilled from your assessment. You can change it.' : 'Suggested date; change it if needed.', 'b-start')}
        ${CC.field('Arrival time', `<select class="select" id="b-time" name="startTime">${CC.options(TIMES, shiftDef[3])}</select>`, '', 'b-time')}
        ${CC.field('Hours per visit', `<select class="select" id="b-hours" name="hours">${CC.options([2, 3, 4, 5, 6, 8, 10, 12].map((h) => [h, h + ' hours']), d.hours)}</select>`, '', 'b-hours')}</div>
      <div class="grid g2 mt-24">${CC.field('How long?', `<select class="select" id="b-weeks" name="weeks">${CC.options([1, 2, 4, 8, 12].map((w) => [w, w + (w === 1 ? ' week' : ' weeks')]), d.weeks)}</select>`, '', 'b-weeks')}
        ${CC.field('Area', `<input class="input" id="b-area" name="area" list="b-area-options" value="${esc(a && a.area ? CC.areaLabel(a.area) : CC.areaLabel(S.seeker.area))}" autocomplete="off"><datalist id="b-area-options">${D.areas.map((x) => `<option value="${esc(x[1])}"></option>`).join('')}</datalist>`, '', 'b-area')}</div>
      <div class="mt-24">${CC.field('Notes for the caregiver (optional)', `<textarea class="textarea" id="b-notes" name="notes" placeholder="Anything that will help the first visit go well">${esc(a ? a.notes : '')}</textarea>`, 'Do not include phone numbers or full addresses in this prototype.', 'b-notes')}</div>
      <label class="row top mt-24" style="gap:12px"><input type="checkbox" name="consent" style="width:22px;height:22px;margin-top:2px;accent-color:var(--terra-dark)"><span class="small">I understand this is a simulation. No real booking is made and no payment is taken.</span></label>
      <p class="err mt-16 hide" id="bookerr" role="alert"></p>
      <div class="row end mt-24"><a class="btn secondary" href="#/caregiver/${c.id}">Cancel</a><button class="btn primary lg" type="submit">${I('send')} Send booking request</button></div></form>
      <aside class="card" style="position:sticky;top:84px" aria-label="Booking summary"><h3 class="mb-16">Summary</h3><div id="booksum">${summary(c, d)}</div></aside></div>`;
  } });
  CC.inputs.bookCalc = CC.changes.bookCalc = (el, e) => {
    const f = document.getElementById('bookform'); if (!f) return;
    const c = CC.cg(f.dataset.cg), r = readForm(f);
    if (e && e.target.name === 'shift') { const def = D.shifts.find((s) => s[0] === r.shift); f.elements.startTime.value = def[3]; }
    const summaryRoot = document.getElementById('booksum'); summaryRoot.innerHTML = summary(c, r); CC.icons(); CC.translate(summaryRoot);
  };
  CC.forms.book = (f, d) => {
    const S = CC.S(), c = CC.cg(f.dataset.cg), days = CC.arr(d.days), err = document.getElementById('bookerr');
    const bad = (m, id) => { err.textContent = m; err.classList.remove('hide'); const el = document.getElementById(id); el && el.focus(); };
    if (!d.rname.trim()) return bad('Enter the name of the person who will receive care.', 'b-rname');
    if (!d.phone.trim()) return bad('Enter a contact phone number.', 'b-phone');
    if (!d.address.trim()) return bad('Enter the care address.', 'b-address');
    if (!days.length) return bad('Select at least one day.', 'b-start');
    if (!d.startDate || d.startDate <= CC.today()) return bad('Choose a start date after today.', 'b-start');
    if (!d.consent) return bad('Tick the box to confirm you understand this is a simulation.', 'b-notes');
    const area = D.areas.find((x) => x[1].toLowerCase() === String(d.area || '').trim().toLowerCase() || x[0] === d.area);
    const b = { id: CC.uid('b'), seekerId: S.seeker.id, seekerName: S.seeker.name, seekerPhone: d.phone.trim(), address: d.address.trim(), caregiverId: c.id, recipientName: d.rname.trim(), category: d.category, startDate: d.startDate, days, shift: d.shift, startTime: d.startTime, hours: +d.hours, weeks: +d.weeks, area: area ? area[0] : '', notes: d.notes.trim(), rate: c.rate, status: 'pending', payment: { status: 'unpaid', method: '', paidAt: null }, createdAt: Date.now(), history: [{ status: 'pending', ts: Date.now(), by: S.seeker.name }] };
    b.estCost = c.rate * b.hours * days.length * b.weeks;
    S.bookings.unshift(b); S.compare = S.compare.filter((id) => id !== c.id); S.notifications = S.notifications || []; S.notifications.unshift({ id: CC.uid('n'), forRole: 'caregiver', caregiverId: c.id, bookingId: b.id, text: `New care request from ${S.seeker.name} for ${b.recipientName}.`, ts: Date.now(), read: false }); CC.save();
    CC.toast('Booking request sent (simulation)'); CC.go('/bookings/' + b.id);
  };

  /* ---------- List ---------- */
  let bf = 'all';
  const GROUPS = [['all', 'All'], ['pending', 'Pending'], ['confirmed', 'Confirmed'], ['active', 'In care'], ['completed', 'Completed'], ['closed', 'Declined or cancelled']];
  const inGroup = (b, g) => g === 'all' || (g === 'closed' ? ['declined', 'cancelled'].includes(b.status) : b.status === g);
  const schedLine = (b) => `${CC.daysLabel(b.days)} · ${CC.shiftLabel(b.shift).toLowerCase()} ${CC.t('from')} ${b.startTime} · ${b.hours} ${CC.t('h')}`;
  function bookingRows() {
    const S = CC.S(), all = CC.myBookings().sort((x, y) => y.createdAt - x.createdAt), list = all.filter((b) => inGroup(b, bf));
    if (S.role === 'admin') {
      return list.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Booking</th><th>Family</th><th>Caregiver</th><th>Schedule</th><th>Estimate</th><th>Status</th><th></th></tr></thead><tbody>${list.map((b) => `<tr><td data-label="Booking"><b>${b.id}</b><div class="muted xs">Created ${CC.fmtDate(b.createdAt)}</div></td><td data-label="Family">${esc(b.seekerName)}<div class="muted xs">for ${esc(b.recipientName)}</div></td><td data-label="Caregiver">${esc(CC.cg(b.caregiverId).name)}</td><td data-label="Schedule" class="small">${esc(schedLine(b))}<div class="muted xs">from ${CC.fmtDate(b.startDate)}</div></td><td data-label="Estimate">${CC.money(b.estCost)}</td><td data-label="Status">${CC.statusBadge(b.status)}</td><td class="actions"><a class="btn secondary sm" href="#/bookings/${b.id}">Manage</a></td></tr>`).join('')}</tbody></table></div>` : CC.empty('calendar-x', 'No bookings in this group', 'Choose another status filter.');
    }
    if (!list.length) return all.length ? CC.empty('calendar-x', 'No bookings in this group', 'Choose another status filter.') : (S.role === 'seeker' ? CC.empty('calendar-plus', 'No bookings yet', 'Find a caregiver you like and send a booking request.', '<a class="btn primary" href="#/' + (S.assessment ? 'matches' : 'explore') + '">Find care</a>') : CC.empty('inbox', 'No requests yet', 'New booking requests from families appear here.'));
    return `<div class="col" style="gap:14px">${list.map((b) => { const c = CC.cg(b.caregiverId), seeker = S.role === 'seeker';
      return `<article class="card"><div class="row between top wrap" style="gap:16px"><div class="row top">${CC.avatar(seeker ? c.name : b.seekerName, seeker ? c.tone : 1)}<div><h3><a href="#/bookings/${b.id}" style="color:inherit;text-decoration:none">${esc(seeker ? c.name : b.seekerName)}</a></h3><p class="muted small">Care for ${esc(b.recipientName)} · ${esc(CC.category(b.category).name)}</p><p class="small mt-8">${I('calendar', 'sm')} ${esc(schedLine(b))}</p><p class="muted xs">Starts ${CC.fmtDate(b.startDate)} · ${b.weeks} weeks · ${CC.money(b.estCost)} estimate</p></div></div><div class="col" style="align-items:flex-end;gap:10px">${CC.statusBadge(b.status)}<div class="row wrap end">${S.role === 'caregiver' && b.status === 'pending' ? `<button class="btn primary sm" data-action="bkAccept" data-id="${b.id}">${I('check', 'sm')} Accept</button><button class="btn danger sm" data-action="bkDecline" data-id="${b.id}">Decline</button>` : ''}<a class="btn secondary sm" href="#/bookings/${b.id}">Details</a></div></div></div></article>`; }).join('')}</div>`;
  }
  CC.route('/bookings', { title: 'Bookings', nav: '/bookings', roles: ['seeker', 'caregiver', 'admin'], render(p, q) {
    const S = CC.S(); if (q.f) bf = q.f;
    const mine = CC.myBookings(), title = S.role === 'caregiver' ? 'Booking requests' : S.role === 'admin' ? 'Booking management' : 'Your bookings';
    const sub = S.role === 'caregiver' ? 'Review requests from families, accept what fits your schedule and start care.' : S.role === 'admin' ? 'All bookings across the platform. Open one to review or override its status.' : 'Track each request from review to completed care.';
    return CC.pageHead(title, sub, S.role === 'seeker' ? `<a class="btn primary" href="#/${S.assessment ? 'matches' : 'explore'}">${I('plus')} New booking</a>` : '') +
      `<div class="pill-nav mb-24" role="tablist" aria-label="Filter by status">${GROUPS.map(([g, l]) => `<button class="btn ${bf === g ? 'primary' : 'secondary'} sm" role="tab" aria-selected="${bf === g}" data-action="bkFilter" data-g="${g}">${l} <span style="opacity:.75">${mine.filter((b) => inGroup(b, g)).length}</span></button>`).join('')}</div><div id="bklist">${bookingRows()}</div>`;
  } });
  CC.actions.bkFilter = (el) => { bf = el.dataset.g; CC.refresh(); };
  CC.actions.bkAccept = (el) => { const b = CC.bookingOf(el.dataset.id), me = CC.whoAmI(), S = CC.S(); CC.setBookingStatus(b, 'confirmed', me.name); S.notifications = S.notifications || []; S.notifications.unshift({ id: CC.uid('n'), forRole: 'seeker', seekerId: b.seekerId, bookingId: b.id, text: `${me.name} accepted your care request.`, ts: Date.now(), read: false }); CC.save(); CC.toast('Booking confirmed. The family can now share a care plan.'); CC.refresh(); };
  CC.actions.bkDecline = async (el) => {
    const r = await CC.modal({ title: 'Decline this request?', html: `<p class="muted mb-16">The family is told the request was declined so they can choose someone else.</p>${CC.field('Reason (optional)', '<textarea class="textarea" name="reason" id="dreason" placeholder="e.g. Not available on those days"></textarea>', '', 'dreason')}`, actions: [{ label: 'Keep request', value: false }, { label: 'Decline request', cls: 'danger', value: true, collect: true }] });
    if (!r) return; const b = CC.bookingOf(el.dataset.id); CC.setBookingStatus(b, 'declined', CC.whoAmI().name, r.reason); CC.toast('Request declined'); CC.refresh();
  };

  /* ---------- Detail ---------- */
  const FLOW = [['pending', 'Requested'], ['confirmed', 'Confirmed'], ['active', 'In care'], ['completed', 'Completed']];
  CC.route('/bookings/:id', { title: 'Booking details', nav: '/bookings', render(p) {
    const S = CC.S(), b = CC.bookingOf(p.id);
    if (!b || (S.role === 'seeker' && b.seekerId !== S.seeker.id) || (S.role === 'caregiver' && b.caregiverId !== S.caregiverId)) return CC.empty('calendar-x', 'Booking not found', 'This booking is not available for your role.', '<a class="btn primary" href="#/bookings">Back to bookings</a>');
    const c = CC.cg(b.caregiverId), idx = FLOW.findIndex((f) => f[0] === b.status), closed = ['declined', 'cancelled'].includes(b.status);
    const q = `?b=${b.id}`;
    const who = S.role;
    let actions = '';
    if (who === 'caregiver') {
      if (b.status === 'pending') actions = `<button class="btn primary" data-action="bkAccept" data-id="${b.id}">${I('check')} Accept request</button><button class="btn danger" data-action="bkDecline" data-id="${b.id}">Decline</button>`;
      if (b.status === 'confirmed') actions = `<button class="btn primary" data-action="bkStart" data-id="${b.id}">${I('play')} Start care</button>`;
      if (b.status === 'active') actions = `<button class="btn secondary" data-action="bkComplete" data-id="${b.id}">${I('flag')} Complete booking</button>`;
    }
    if (who === 'seeker') {
      if (['pending', 'confirmed'].includes(b.status)) actions = `<button class="btn danger" data-action="bkCancel" data-id="${b.id}">Cancel booking</button>`;
      if (b.status === 'completed') actions = `<a class="btn primary" href="#/feedback?b=${b.id}">${I('message-square-heart')} Leave feedback</a>`;
    }
    const careLinks = ['confirmed', 'active', 'completed'].includes(b.status) && who !== 'admin' ? `<div class="grid g4 keep2 mt-24">${[['plan', 'Care Plan', 'clipboard-list'], ['reports', 'Daily reports', 'notebook-pen'], ['history', 'Care History', 'history'], ['handover', 'Handover notes', 'arrow-left-right']].map((x) => `<a class="card sm" style="text-decoration:none;color:inherit" href="#/care?tab=${x[0]}&b=${b.id}">${I(x[2], 'lg')}<b style="display:block" class="mt-8">${x[1]}</b></a>`).join('')}</div>` : '';
    const payment = who === 'seeker' && ['confirmed', 'active', 'completed'].includes(b.status) ? (() => { const p = b.payment || (b.payment = { status: 'unpaid', method: '', paidAt: null }); const methods = { transfer: 'Bank transfer', ewallet: 'E-wallet', cash: 'Cash to caregiver' }; return `<section class="card mt-24 payment-card"><div class="panel-title"><div><h3>Payment</h3><p class="muted small mt-8">Estimated total for ${b.weeks} weeks · ${b.hours} hours per visit</p></div><span class="badge ${p.status === 'paid' ? 'ok' : 'warn'}">${p.status === 'paid' ? 'Paid' : 'Unpaid'}</span></div><div class="row wrap between mt-16"><div><span class="muted small">Total estimate</span><strong class="payment-total">${CC.money(b.estCost)}</strong>${p.status === 'paid' ? `<div class="muted xs mt-8">${esc(methods[p.method] || p.method)} · ${CC.fmtDate(p.paidAt)}</div>` : ''}</div>${p.status === 'paid' ? '' : `<button class="btn primary" data-action="payBooking" data-id="${b.id}">${I('credit-card')} Pay in demo</button>`}</div><p class="xs muted mt-16">Demo checkout only. No money is charged and no payment details are collected.</p></section>`; })() : '';
    const demoTip = who === 'seeker' && b.status === 'pending' ? `<div class="notice mt-24">${I('lightbulb')}<span style="flex:1">Demo tip: the caregiver normally confirms this. Switch to ${esc(c.name.split(' ')[0])} to accept the request yourself.</span><button class="btn secondary sm" data-action="actAsCg" data-cg="${c.id}" data-b="${b.id}">View as ${esc(c.name.split(' ')[0])}</button></div>` : who === 'caregiver' && b.status === 'confirmed' ? `<div class="notice mt-24">${I('lightbulb')}<span>Start care to begin daily reports. Filling in the first report also starts care automatically.</span></div>` : '';
    const adminBox = who === 'admin' ? `<section class="card mt-24"><h3>Admin override</h3><p class="muted small mt-8">Change the status if a caregiver or family cannot. This is recorded in the booking history.</p><div class="row wrap mt-16"><select class="select" id="adm-status" style="max-width:240px" aria-label="New status">${CC.options(Object.entries(CC.STATUS).map(([k, v]) => [k, v.label]), b.status)}</select><button class="btn primary" data-action="bkAdmin" data-id="${b.id}">Update status</button></div></section>` : '';
    return `<a class="btn ghost sm" href="#/bookings" style="margin-left:-12px">${I('arrow-left', 'sm')} All bookings</a>${CC.pageHead(`Booking ${b.id}`, `Care for ${esc(b.recipientName)} with ${esc(c.name)}`, CC.statusBadge(b.status))}
    <div class="card">${closed ? `<div class="notice bad">${I('circle-x')}<span>This booking was ${b.status}${b.history[b.history.length - 1].note ? ': ' + esc(b.history[b.history.length - 1].note) : '.'}</span></div>` : `<ol class="steps" aria-label="Booking progress">${FLOW.map((f, i) => `<li class="${i < idx ? 'done' : i === idx ? 'done now' : ''}">${f[1]}</li>`).join('')}</ol>`}</div>
    <div class="split mt-24"><section class="card"><h3>Details</h3><dl class="kv mt-16"><dt>Caregiver</dt><dd><a href="#/caregiver/${c.id}">${esc(c.name)}</a> ${CC.verifyBadge(c)}</dd><dt>Family</dt><dd>${esc(b.seekerName)}</dd>${b.seekerPhone ? `<dt>Contact phone</dt><dd><a href="tel:${esc(b.seekerPhone)}">${esc(b.seekerPhone)}</a></dd>` : ''}${b.address ? `<dt>Care address</dt><dd>${esc(b.address)}</dd>` : ''}<dt>Care for</dt><dd>${esc(b.recipientName)} · ${esc(CC.category(b.category).name)}</dd><dt>Schedule</dt><dd>${esc(schedLine(b))}</dd><dt>Starts</dt><dd>${CC.fmtDate(b.startDate)} for ${b.weeks} weeks</dd><dt>Area</dt><dd>${esc(CC.areaLabel(b.area))}</dd><dt>Estimate</dt><dd><b>${CC.money(b.estCost)}</b> <span class="muted xs">(${CC.money(b.rate)}/h, simulation)</span></dd>${b.notes ? `<dt>Notes</dt><dd>${esc(b.notes)}</dd>` : ''}</dl>${['confirmed', 'active'].includes(b.status) && who !== 'admin' ? `<a class="btn secondary mt-16" href="#/chat?b=${b.id}">${I('messages-square')} Open chat</a>` : ''}${actions ? `<div class="row wrap mt-24">${actions}</div>` : ''}</section>
      <section class="card"><h3>History</h3><ul class="timeline mt-16">${b.history.slice().reverse().map((h) => `<li><span class="dot">${I((CC.STATUS[h.status] || {}).icon || 'circle', 'sm')}</span><b>${(CC.STATUS[h.status] || { label: h.status }).label}</b><div class="muted small">${CC.fmtDT(h.ts)} · ${esc(h.by)}${h.note ? ' · ' + esc(h.note) : ''}</div></li>`).join('')}</ul></section></div>${payment}${demoTip}${careLinks}${adminBox}`;
  } });
  CC.actions.bkStart = (el) => { const b = CC.bookingOf(el.dataset.id); CC.setBookingStatus(b, 'active', CC.whoAmI().name); CC.toast('Care started'); CC.refresh(); };
  CC.actions.bkComplete = async (el) => { if (!(await CC.confirm('Complete this booking?', 'The family can then leave feedback. Reports and history stay available.', 'Complete booking'))) return; const b = CC.bookingOf(el.dataset.id); CC.setBookingStatus(b, 'completed', CC.whoAmI().name); CC.toast('Booking completed'); CC.refresh(); };
  CC.actions.bkCancel = async (el) => { if (!(await CC.confirm('Cancel this booking?', 'The caregiver will be told. You can book someone else afterwards.', 'Cancel booking', true))) return; const b = CC.bookingOf(el.dataset.id); CC.setBookingStatus(b, 'cancelled', CC.whoAmI().name, 'Cancelled by family'); CC.toast('Booking cancelled'); CC.refresh(); };
  CC.actions.bkAdmin = (el) => { const b = CC.bookingOf(el.dataset.id), v = document.getElementById('adm-status').value; if (v === b.status) { CC.toast('Status is already ' + CC.STATUS[v].label, 'err'); return; } CC.setBookingStatus(b, v, 'Admin', 'Status set by administrator'); CC.toast('Status updated'); CC.refresh(); };
  CC.actions.payBooking = async (el) => { const b = CC.bookingOf(el.dataset.id), S = CC.S(); if (!b || S.role !== 'seeker' || !['confirmed', 'active', 'completed'].includes(b.status)) return; const methods = [['transfer', CC.language() === 'id' ? 'Transfer bank (simulasi)' : 'Bank transfer (demo)'], ['ewallet', CC.language() === 'id' ? 'Dompet digital (simulasi)' : 'E-wallet (demo)'], ['cash', CC.language() === 'id' ? 'Tunai ke pendamping (simulasi)' : 'Cash to caregiver (demo)']]; const r = await CC.modal({ title: CC.language() === 'id' ? 'Pembayaran demo' : 'Demo payment', html: `<p class="muted mb-16">${CC.language() === 'id' ? 'Total estimasi' : 'Estimated total'}: <b>${CC.money(b.estCost)}</b>. ${CC.language() === 'id' ? 'Pilih metode untuk mencatat pembayaran simulasi.' : 'Choose a method to record a simulated payment.'}</p>${CC.field(CC.language() === 'id' ? 'Metode pembayaran' : 'Payment method', `<select class="select" name="method" id="pay-method" required>${CC.options(methods, 'transfer')}</select>`, '', 'pay-method')}`, actions: [{ label: CC.language() === 'id' ? 'Batal' : 'Cancel', value: false }, { label: CC.language() === 'id' ? 'Konfirmasi pembayaran demo' : 'Confirm demo payment', cls: 'primary', value: true, collect: true }] }); if (!r) return; b.payment = { status: 'paid', method: r.method, paidAt: Date.now() }; S.notifications = S.notifications || []; S.notifications.unshift({ id: CC.uid('n'), forRole: 'caregiver', caregiverId: b.caregiverId, bookingId: b.id, text: `${S.seeker.name} recorded a demo payment for ${b.recipientName}.`, ts: Date.now(), read: false }); CC.save(); CC.toast(CC.language() === 'id' ? 'Pembayaran simulasi tercatat.' : 'Demo payment recorded.'); CC.refresh(); };
  CC.actions.actAsCg = (el) => CC.actAs('caregiver', el.dataset.cg, '/bookings/' + el.dataset.b);
  CC.route('/chat', { title: 'Booking chat', roles: ['seeker', 'caregiver'], nav: '/bookings', render(p, q) {
    const S = CC.S(), b = CC.bookingOf(q.b);
    if (!b || !['confirmed', 'active', 'completed'].includes(b.status) || (S.role === 'seeker' && b.seekerId !== S.seeker.id) || (S.role === 'caregiver' && b.caregiverId !== S.caregiverId)) return CC.pageHead('Booking chat') + CC.empty('messages-square', 'Chat opens after both sides accept', 'A chat is available only for an accepted booking.', '<a class="btn primary" href="#/bookings">View bookings</a>');
    const msgs = b.messages || [];
    return CC.pageHead('Booking chat', `Conversation about ${b.recipientName} with ${S.role === 'seeker' ? CC.cg(b.caregiverId).name : b.seekerName}.`) + CC.simNote('Messages in this prototype stay in this browser. No email or push notification is sent.') + `<section class="card mt-24"><div class="chat-thread" aria-live="polite">${msgs.length ? msgs.map((m) => { const mine = m.role ? m.role === S.role : m.by === CC.whoAmI().name; return `<article class="chat-message ${mine ? 'mine' : 'theirs'}"><span class="chat-sender">${esc(m.by)}</span><p>${esc(m.text)}</p><time>${CC.fmtDT(m.ts)}</time></article>`; }).join('') : '<p class="muted small">Say hello and confirm the visit details.</p>'}</div><form data-form="chatSend" data-booking="${b.id}" class="row mt-24"><input class="input grow" name="text" placeholder="Write a message" aria-label="Write a message"><button class="btn primary" type="submit">Send</button></form></section>`;
  } });
  CC.forms.chatSend = (f, d) => { const b = CC.bookingOf(f.dataset.booking), text = d.text.trim(); if (!text) return; b.messages = b.messages || []; b.messages.push({ by: CC.whoAmI().name, role: CC.S().role, text, ts: Date.now() }); CC.save(); CC.refresh(); };
})();
