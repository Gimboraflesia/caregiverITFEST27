/* Local prototype account flow. Credentials are never persisted or verified. */
(function () {
  const CC = window.CC, I = CC.icon, esc = CC.esc;
  CC.authDraft = { common: {}, seeker: {}, caregiver: {} };

  const routeFor = (mode, next, role, step) => CC.href('/auth', { mode, next: next || '', role: role === 'caregiver' ? 'caregiver' : '', step: step || '' });
  const roleName = (role, id) => role === 'caregiver' ? (id ? 'Pendamping' : 'Caregiver') : (id ? 'Keluarga pencari pendamping' : 'Family seeking care');
  const stepsFor = (role) => role === 'caregiver' ? [
    ['Account', 'Akun'], ['Your profile', 'Profil Anda'], ['Care services', 'Layanan perawatan'], ['Review', 'Tinjau']
  ] : [['Account', 'Akun'], ['Contact details', 'Kontak'], ['Review', 'Tinjau']];

  function collect(form, role) {
    const draft = CC.authDraft || (CC.authDraft = { common: {}, seeker: {}, caregiver: {} });
    const read = (name) => form.elements[name] ? form.elements[name].value.trim() : '';
    if (form.elements.name) draft.common.name = read('name');
    if (form.elements.email) draft.common.email = read('email');
    const data = draft[role] || (draft[role] = {});
    for (const el of form.elements) {
      if (!el.name || ['name', 'email', 'role', 'next', 'password', 'confirmPassword'].includes(el.name)) continue;
      data[el.name] = el.value.trim();
    }
    return draft;
  }

  function roleChoice(id, role, signup) {
    return `<div class="field"><label for="auth-role">${id ? 'Saya ingin menggunakan CareConnect untuk' : 'I want to use CareConnect to'}</label><select class="select" id="auth-role" name="role" ${signup ? 'data-change="authRole"' : ''}><option value="seeker" ${role === 'seeker' ? 'selected' : ''}>${id ? 'Mencari pendamping untuk keluarga' : 'Find a caregiver for someone'}</option><option value="caregiver" ${role === 'caregiver' ? 'selected' : ''}>${id ? 'Menjadi pendamping' : 'Work as a caregiver'}</option></select><small class="auth-role-hint">${id ? 'Gunakan akun yang sama; pilih peran sesuai kebutuhan.' : 'Use the same account; choose the role you need.'}</small></div>`;
  }

  function commonStep(id, role, draft) {
    const c = draft.common;
    return `<div class="field"><label for="auth-name">${id ? 'Nama lengkap' : 'Full name'}</label><input class="input" id="auth-name" name="name" autocomplete="name" required maxlength="80" value="${esc(c.name || '')}" placeholder="${id ? 'Nama Anda' : 'Your name'}"></div>
      <div class="field"><label for="auth-email">${id ? 'Email' : 'Email address'}</label><input class="input" id="auth-email" name="email" type="email" autocomplete="email" required value="${esc(c.email || '')}" placeholder="name@example.com"></div>
      ${roleChoice(id, role, true)}`;
  }

  function signupStage(id, role, step, draft, next) {
    const data = draft[role] || {}, S = CC.S(), total = stepsFor(role).length, labels = stepsFor(role);
    if (step === 1) return commonStep(id, role, draft);
    if (role === 'seeker' && step === 2) return `<div class="field"><label for="auth-phone">${id ? 'Nomor telepon' : 'Phone number'}</label><input class="input" id="auth-phone" name="phone" type="tel" autocomplete="tel" required value="${esc(data.phone || '')}" placeholder="+62 812 3456 7890"></div>
      <div class="field"><label for="auth-area">${id ? 'Area layanan yang dicari' : 'Area where you need care'}</label><select class="select" id="auth-area" name="area" required><option value="">${id ? 'Pilih area' : 'Choose an area'}</option>${CC.options(CC.data.areas.map((a) => [a[0], a[1]]), data.area || S.seeker.area)}</select><small class="auth-role-hint">${id ? 'Area ini akan mengisi pilihan awal saat mencari pendamping.' : 'This will prefill your area when you look for care.'}</small></div>`;
    if (role === 'caregiver' && step === 2) return `<div class="field"><label for="auth-phone">${id ? 'Nomor telepon' : 'Phone number'}</label><input class="input" id="auth-phone" name="phone" type="tel" autocomplete="tel" required value="${esc(data.phone || '')}" placeholder="+62 812 3456 7890"></div>
      <div class="field"><label for="auth-headline">${id ? 'Judul profil singkat' : 'Short profile headline'}</label><input class="input" id="auth-headline" name="headline" required maxlength="100" value="${esc(data.headline || '')}" placeholder="${id ? 'Contoh: Pendamping lansia berpengalaman' : 'Example: Experienced elderly care companion'}"></div>
      <div class="grid g2"><div class="field"><label for="auth-years">${id ? 'Pengalaman' : 'Experience'}</label><select class="select" id="auth-years" name="years" required><option value="">${id ? 'Pilih pengalaman' : 'Choose experience'}</option>${CC.options([['0-1', id ? 'Di bawah 1 tahun' : 'Under 1 year'], ['1-3', id ? '1–3 tahun' : '1–3 years'], ['3-5', id ? '3–5 tahun' : '3–5 years'], ['5+', id ? 'Lebih dari 5 tahun' : 'Over 5 years']], data.years || '')}</select></div><div class="field"><label for="auth-certificate">${id ? 'Sertifikat utama (opsional)' : 'Main certificate (optional)'}</label><input class="input" id="auth-certificate" name="certificate" value="${esc(data.certificate || '')}" placeholder="${id ? 'Nama pelatihan' : 'Training name'}"></div></div>
      <div class="field"><label for="auth-intro">${id ? 'Pengalaman dan cara Anda mendampingi' : 'Your care experience and approach'}</label><textarea class="textarea auth-textarea" id="auth-intro" name="intro" required minlength="20" maxlength="500" placeholder="${id ? 'Ceritakan pengalaman, pendekatan, dan hal yang penting bagi keluarga.' : 'Share your experience, approach, and what families should know.'}">${esc(data.intro || '')}</textarea></div>`;
    if (role === 'caregiver' && step === 3) return `<div class="field"><label for="auth-service">${id ? 'Layanan utama' : 'Primary care service'}</label><select class="select" id="auth-service" name="service" required><option value="">${id ? 'Pilih layanan' : 'Choose a service'}</option>${CC.options(S.categories.filter((x) => x.active).map((x) => [x.id, x.name]), data.service || '')}</select></div>
      <div class="field"><label for="auth-area">${id ? 'Area layanan' : 'Service area'}</label><select class="select" id="auth-area" name="area" required><option value="">${id ? 'Pilih area' : 'Choose an area'}</option>${CC.options(CC.data.areas.map((a) => [a[0], a[1]]), data.area || '')}</select></div>
      <div class="grid g2"><div class="field"><label for="auth-rate">${id ? 'Tarif per jam (Rp)' : 'Hourly rate (Rp)'}</label><input class="input" id="auth-rate" name="rate" type="number" min="10000" max="1000000" step="5000" inputmode="numeric" required value="${esc(data.rate || '')}" placeholder="90000"></div><div class="field"><label for="auth-availability">${id ? 'Ketersediaan umum' : 'General availability'}</label><select class="select" id="auth-availability" name="availability" required><option value="">${id ? 'Pilih jadwal' : 'Choose availability'}</option>${CC.options([['weekdays', id ? 'Hari kerja' : 'Weekdays'], ['weekends', id ? 'Akhir pekan' : 'Weekends'], ['daily', id ? 'Setiap hari' : 'Every day'], ['flexible', id ? 'Fleksibel' : 'Flexible']], data.availability || '')}</select></div></div>
      <div class="field"><label for="auth-shift">${id ? 'Waktu yang tersedia' : 'Available time of day'}</label><select class="select" id="auth-shift" name="shift" required><option value="">${id ? 'Pilih waktu' : 'Choose a time'}</option>${CC.options([['morning', id ? 'Pagi' : 'Morning'], ['afternoon', id ? 'Siang' : 'Afternoon'], ['evening', id ? 'Sore atau malam' : 'Evening'], ['flexible', id ? 'Fleksibel' : 'Flexible']], data.shift || '')}</select></div>`;
    if (step === total) {
      const review = role === 'caregiver'
        ? [[id ? 'Nama' : 'Name', draft.common.name], [id ? 'Email' : 'Email', draft.common.email], [id ? 'Judul profil' : 'Profile headline', data.headline], [id ? 'Layanan' : 'Service', data.service ? CC.category(data.service).name : ''], [id ? 'Area' : 'Area', data.area ? CC.areaLabel(data.area) : ''], [id ? 'Tarif' : 'Rate', data.rate ? CC.money(+data.rate) + (id ? '/jam' : '/hour') : '']]
        : [[id ? 'Nama' : 'Name', draft.common.name], [id ? 'Email' : 'Email', draft.common.email], [id ? 'Nomor telepon' : 'Phone', data.phone], [id ? 'Area' : 'Area', data.area ? CC.areaLabel(data.area) : '']];
      return `<div class="auth-review">${review.map(([label, value]) => `<div><span>${label}</span><b>${esc(value || '—')}</b></div>`).join('')}</div>
        <div class="field"><label for="auth-password">${id ? 'Buat kata sandi demo' : 'Create a demo password'}</label><input class="input" id="auth-password" name="password" type="password" autocomplete="new-password" required minlength="8" placeholder="${id ? 'Minimal 8 karakter' : 'At least 8 characters'}"></div>
        <div class="field"><label for="auth-confirm">${id ? 'Ulangi kata sandi' : 'Confirm password'}</label><input class="input" id="auth-confirm" name="confirmPassword" type="password" autocomplete="new-password" required minlength="8" placeholder="${id ? 'Masukkan kembali kata sandi' : 'Enter your password again'}"></div>`;
    }
    return `<div class="field"><label>${id ? 'Peran akun' : 'Account role'}</label><p class="muted">${roleName(role, id)}</p></div>`;
  }

  CC.route('/auth', { title: 'Account access', layout: 'auth', render(params, q) {
    const id = CC.language() === 'id', mode = q.mode === 'signup' ? 'signup' : 'login';
    const next = typeof q.next === 'string' && q.next.startsWith('/') && !q.next.startsWith('//') ? q.next : '';
    const role = q.role === 'caregiver' ? 'caregiver' : 'seeker', signup = mode === 'signup';
    const draft = CC.authDraft || (CC.authDraft = { common: {}, seeker: {}, caregiver: {} });
    const total = stepsFor(role).length, step = Math.max(1, Math.min(total, Number(q.step) || 1)), labels = stepsFor(role);
    const stageName = labels[step - 1][id ? 1 : 0];
    const progress = `<div class="auth-progress"><div class="auth-progress-copy"><span>${id ? `Tahap ${step} dari ${total}` : `Step ${step} of ${total}`}</span><b>${stageName}</b></div><div class="auth-progress-track"><i style="width:${Math.round(step / total * 100)}%"></i></div></div>`;
    const body = signup ? signupStage(id, role, step, draft, next) : `<div class="field"><label for="auth-email">${id ? 'Email' : 'Email address'}</label><input class="input" id="auth-email" name="email" type="email" autocomplete="email" required placeholder="name@example.com"></div>
      <div class="field"><label for="auth-password">${id ? 'Kata sandi' : 'Password'}</label><input class="input" id="auth-password" name="password" type="password" autocomplete="current-password" required minlength="8" placeholder="${id ? 'Minimal 8 karakter' : 'At least 8 characters'}"></div>${roleChoice(id, role, false)}`;
    const prev = signup && step > 1 ? `<a class="btn secondary auth-back-step" href="${routeFor('signup', next, role, step - 1)}">${I('arrow-left', 'sm')} ${id ? 'Kembali' : 'Back'}</a>` : '';
    const submit = signup && step < total ? (id ? 'Lanjutkan' : 'Continue') : signup ? (id ? 'Buat akun demo' : 'Create demo account') : (id ? 'Masuk ke demo' : 'Sign in to demo');
    return `<section class="auth-wrap">
      <a class="auth-back" href="#/">${I('arrow-left', 'sm')} ${id ? 'Kembali ke beranda' : 'Back to home'}</a>
      <div class="auth-card">
        <div class="auth-brand"><span class="brand-mark" aria-hidden="true"><i class="fa-solid fa-heart-pulse"></i></span><div><span>CareConnect</span><p>${id ? 'Perawatan yang berpusat pada keluarga' : 'Care centered around your family'}</p></div></div>
        <div class="auth-heading"><h1>${signup ? (id ? 'Buat akun' : 'Create an account') : (id ? 'Selamat datang kembali' : 'Welcome back')}</h1><p>${signup ? (id ? 'Lengkapi data secara bertahap sesuai peran Anda.' : 'Complete a few steps for the role you choose.') : (id ? 'Masuk dengan akun yang sama, lalu pilih peran Anda.' : 'Use the same account, then choose your role.')}</p></div>
        <div class="auth-tabs" role="tablist" aria-label="${id ? 'Akses akun' : 'Account access'}"><a role="tab" aria-selected="${!signup}" href="${routeFor('login', next, role)}">${id ? 'Masuk' : 'Sign in'}</a><a role="tab" aria-selected="${signup}" href="${routeFor('signup', next, role, 1)}">${id ? 'Daftar' : 'Sign up'}</a></div>
        ${signup ? progress : ''}
        <form class="auth-form" data-form="auth" data-mode="${mode}" data-step="${step}" data-role="${signup ? role : ''}"><input type="hidden" name="next" value="${esc(next)}">${body}<p class="auth-error hide" id="auth-error" role="alert"></p><div class="auth-form-actions">${prev}<button class="btn primary ${prev ? '' : 'block'} auth-submit" type="submit">${submit}</button></div></form>
        <div class="auth-note">${I('info', 'sm')}<p>${id ? 'Ini prototipe: akun hanya simulasi di perangkat ini. Kata sandi tidak disimpan atau diverifikasi. Gunakan kata sandi rekaan, bukan kata sandi asli.' : 'Prototype only: account access is simulated on this device. Passwords are not saved or verified. Use an invented password, not a real one.'}</p></div>
      </div>
    </section>`;
  } });

  CC.changes.authRole = (el) => {
    const form = el.closest('form'), next = form.elements.next.value || '', role = el.value === 'caregiver' ? 'caregiver' : 'seeker';
    const draft = CC.authDraft || (CC.authDraft = { common: {}, seeker: {}, caregiver: {} });
    draft.common.name = form.elements.name.value.trim(); draft.common.email = form.elements.email.value.trim();
    CC.go(routeFor('signup', next, role, 1));
  };

  CC.forms.auth = (form) => {
    const id = CC.language() === 'id', signup = form.dataset.mode === 'signup', role = form.dataset.role || (form.elements.role.value === 'caregiver' ? 'caregiver' : 'seeker');
    const error = document.getElementById('auth-error');
    if (signup) {
      const draft = collect(form, role), step = +form.dataset.step, total = stepsFor(role).length;
      if (step < total) { CC.go(routeFor('signup', form.elements.next.value, role, step + 1)); return; }
      const password = form.elements.password.value || '', confirm = form.elements.confirmPassword.value || '';
      if (password !== confirm) { error.textContent = id ? 'Kata sandi belum sama.' : 'Passwords do not match.'; error.classList.remove('hide'); return; }
      const S = CC.S(), user = draft.common, profile = draft[role];
      S.auth = { signedIn: true, name: user.name, email: user.email.toLowerCase(), profile: Object.assign({ role }, profile) };
      S.seeker.name = user.name;
      if (profile.phone) S.seeker.phone = profile.phone;
      if (role === 'seeker' && profile.area) S.seeker.area = profile.area;
      S.role = role;
      CC.save(); CC.authDraft = { common: {}, seeker: {}, caregiver: {} };
      CC.toast(id ? 'Akun demo siap. Kata sandi tidak disimpan.' : 'Demo account is ready. Password not saved.');
      const requested = (form.elements.next.value || '').trim();
      let next = requested.startsWith('/') && !requested.startsWith('//') ? requested : (role === 'seeker' ? '/assessment' : '/dashboard');
      if (role === 'caregiver' && ['/assessment', '/explore', '/matches'].includes(next.split('?')[0])) next = '/dashboard';
      CC.go(next); return;
    }

    const email = form.elements.email.value.trim(), password = form.elements.password.value || '', selectedRole = form.elements.role.value === 'caregiver' ? 'caregiver' : 'seeker';
    if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 8) { error.textContent = id ? 'Periksa email dan kata sandi demo Anda.' : 'Check your email and demo password.'; error.classList.remove('hide'); return; }
    const S = CC.S();
    S.auth = Object.assign({}, S.auth, { signedIn: true, name: S.auth?.name || S.seeker.name, email: email.toLowerCase() });
    S.role = selectedRole; CC.save();
    CC.toast(id ? 'Sesi demo dimulai. Kata sandi tidak disimpan.' : 'Demo session started. Password not saved.');
    const requested = (form.elements.next.value || '').trim();
    const next = requested.startsWith('/') && !requested.startsWith('//') ? requested : '/dashboard';
    CC.go(selectedRole === 'caregiver' && ['/assessment', '/explore', '/matches'].includes(next.split('?')[0]) ? '/dashboard' : next);
  };
})();
