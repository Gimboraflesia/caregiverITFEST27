/* Local prototype account flow. Credentials are never persisted or verified. */
(function () {
  const CC = window.CC, I = CC.icon, esc = CC.esc;

  const routeFor = (mode, next, role) => CC.href('/auth', { mode, next: next || '', role: role === 'caregiver' ? 'caregiver' : '' });
  CC.route('/auth', { title: 'Account access', layout: 'auth', render(params, q) {
    const id = CC.language() === 'id', mode = q.mode === 'signup' ? 'signup' : 'login';
    const next = typeof q.next === 'string' && q.next.startsWith('/') && !q.next.startsWith('//') ? q.next : '';
    const selectedRole = q.role === 'caregiver' ? 'caregiver' : 'seeker';
    const signup = mode === 'signup';
    return `<section class="auth-wrap">
      <a class="auth-back" href="#/">${I('arrow-left', 'sm')} ${id ? 'Kembali ke beranda' : 'Back to home'}</a>
      <div class="auth-card">
        <div class="auth-brand"><span class="brand-mark" aria-hidden="true"><i class="fa-solid fa-heart-pulse"></i></span><div><span>CareConnect</span><p>${id ? 'Perawatan yang berpusat pada keluarga' : 'Care centered around your family'}</p></div></div>
        <div class="auth-heading"><h1>${signup ? (id ? 'Buat akun' : 'Create an account') : (id ? 'Selamat datang kembali' : 'Welcome back')}</h1><p>${signup ? (id ? 'Daftar untuk mulai mencari pendamping yang sesuai.' : 'Sign up to find care that fits your family.') : (id ? 'Masuk untuk melanjutkan ke ruang perawatan Anda.' : 'Sign in to continue to your care workspace.')}</p></div>
        <div class="auth-tabs" role="tablist" aria-label="${id ? 'Akses akun' : 'Account access'}">
          <a role="tab" aria-selected="${!signup}" href="${routeFor('login', next, selectedRole)}">${id ? 'Masuk' : 'Sign in'}</a>
          <a role="tab" aria-selected="${signup}" href="${routeFor('signup', next, selectedRole)}">${id ? 'Daftar' : 'Sign up'}</a>
        </div>
        <form class="auth-form" data-form="auth" data-mode="${mode}">
          <input type="hidden" name="next" value="${esc(next)}">
          ${signup ? `<div class="field"><label for="auth-name">${id ? 'Nama lengkap' : 'Full name'}</label><input class="input" id="auth-name" name="name" autocomplete="name" required maxlength="80" placeholder="${id ? 'Nama Anda' : 'Your name'}"></div>` : ''}
          <div class="field"><label for="auth-email">${id ? 'Email' : 'Email address'}</label><input class="input" id="auth-email" name="email" type="email" autocomplete="email" required placeholder="name@example.com"></div>
          <div class="field"><label for="auth-password">${id ? 'Kata sandi' : 'Password'}</label><input class="input" id="auth-password" name="password" type="password" autocomplete="${signup ? 'new-password' : 'current-password'}" required minlength="8" placeholder="${id ? 'Minimal 8 karakter' : 'At least 8 characters'}"></div>
          <div class="field"><label for="auth-role">${id ? 'Saya menggunakan CareConnect untuk' : 'I want to use CareConnect to'}</label><select class="select" id="auth-role" name="role"><option value="seeker" ${selectedRole === 'seeker' ? 'selected' : ''}>${id ? 'Mencari pendamping untuk keluarga' : 'Find a caregiver for someone'}</option><option value="caregiver" ${selectedRole === 'caregiver' ? 'selected' : ''}>${id ? 'Menjadi pendamping' : 'Work as a caregiver'}</option></select><small class="auth-role-hint">${id ? 'Gunakan email yang sama; pilih peran sesuai kebutuhan.' : 'Use the same email; choose the role you need.'}</small></div>
          <p class="auth-error hide" id="auth-error" role="alert"></p>
          <button class="btn primary block auth-submit" type="submit">${signup ? (id ? 'Buat akun demo' : 'Create demo account') : (id ? 'Masuk ke demo' : 'Sign in to demo')}</button>
        </form>
        <div class="auth-note">${I('info', 'sm')}<p>${id ? 'Ini prototipe: akun hanya simulasi di perangkat ini. Kata sandi tidak disimpan atau diverifikasi. Gunakan kata sandi rekaan, bukan kata sandi asli.' : 'Prototype only: account access is simulated on this device. Passwords are not saved or verified. Use an invented password, not a real one.'}</p></div>
      </div>
    </section>`;
  } });

  CC.forms.auth = (form) => {
    const id = CC.language() === 'id', signup = form.dataset.mode === 'signup';
    const name = (form.elements.name?.value || '').trim(), email = (form.elements.email.value || '').trim();
    const password = form.elements.password.value || '', role = form.elements.role.value === 'caregiver' ? 'caregiver' : 'seeker';
    const error = document.getElementById('auth-error');
    let message = '';
    if (signup && name.length < 2) message = id ? 'Masukkan nama minimal 2 karakter.' : 'Enter a name with at least 2 characters.';
    else if (!/^\S+@\S+\.\S+$/.test(email)) message = id ? 'Masukkan alamat email yang valid.' : 'Enter a valid email address.';
    else if (password.length < 8) message = id ? 'Kata sandi demo minimal 8 karakter.' : 'Demo password must be at least 8 characters.';
    if (message) { error.textContent = message; error.classList.remove('hide'); return; }

    const S = CC.S();
    S.auth = { signedIn: true, name: signup ? name : (S.auth?.name || S.seeker.name), email: email.toLowerCase() };
    if (signup) S.seeker.name = name;
    S.role = role;
    CC.save();
    CC.toast(id ? 'Sesi demo dimulai. Kata sandi tidak disimpan.' : 'Demo session started. Password not saved.');
    const requested = (form.elements.next.value || '').trim();
    let next = requested.startsWith('/') && !requested.startsWith('//') ? requested : (signup && role === 'seeker' ? '/assessment' : '/dashboard');
    if (role === 'caregiver' && ['/assessment', '/explore', '/matches'].includes(next.split('?')[0])) next = '/dashboard';
    CC.go(next);
  };
})();
