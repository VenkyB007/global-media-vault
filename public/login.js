(function () {
  const form = document.querySelector('#login-form');
  const emailField = document.querySelector('#login-email-field');
  const emailInput = document.querySelector('#login-email');
  const passwordField = document.querySelector('#login-password-field');
  const passwordLabel = document.querySelector('#login-password-label');
  const passwordInput = document.querySelector('#login-password');
  const passwordToggle = document.querySelector('#login-password-toggle');
  const confirmSlot = document.querySelector('#login-confirm-slot');
  const submitBtn = document.querySelector('#login-submit');
  const statusEl = document.querySelector('#login-status');
  const tagline = document.querySelector('#login-tagline');
  const modeToggle = document.querySelector('#login-mode-toggle');
  const switchCopy = document.querySelector('#login-switch-copy');
  const forgotRow = document.querySelector('#login-forgot-row');
  const forgotBtn = document.querySelector('#login-forgot-btn');

  let mode = 'login'; // login | signup | forgot | reset
  let confirmInput = null;
  let resetToken = '';

  const params = new URLSearchParams(window.location.search);
  // Signing in for the Android app (a Custom Tab opened by /app-auth/start): after sign-in,
  // /app-auth/finish hands the session back to the app instead of opening the site here.
  const afterLogin = params.get('handoff') === '1' ? '/app-auth/finish' : '/';
  const resetFromUrl = (params.get('reset') || '').trim();
  if (resetFromUrl) {
    mode = 'reset';
    resetToken = resetFromUrl;
  }

  const EYE_SHOW = `
    <svg class="password-toggle-icon password-toggle-show" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z"/>
      <circle cx="12" cy="12" r="2.75"/>
    </svg>`;
  const EYE_HIDE = `
    <svg class="password-toggle-icon password-toggle-hide" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" hidden>
      <path d="M3 3l18 18"/>
      <path d="M10.6 10.6a2.75 2.75 0 0 0 3.8 3.8"/>
      <path d="M9.9 5.1A10.4 10.4 0 0 1 12 4.8c6 0 9.5 6.5 9.5 7.2a12.8 12.8 0 0 1-2.7 3.5"/>
      <path d="M6.1 6.1C4.1 7.6 2.5 10 2.5 12S6 18.5 12 18.5c1.1 0 2.1-.2 3-.5"/>
    </svg>`;

  function setStatus(message, kind) {
    if (!statusEl) return;
    statusEl.textContent = message || '';
    statusEl.classList.toggle('is-error', kind === 'error');
    statusEl.classList.toggle('is-ok', kind === 'ok');
  }

  function syncPasswordToggle(input, btn) {
    if (!input || !btn) return;
    const visible = input.type === 'text';
    btn.setAttribute('aria-pressed', visible ? 'true' : 'false');
    btn.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
    btn.title = visible ? 'Hide password' : 'Show password';
    const showIcon = btn.querySelector('.password-toggle-show');
    const hideIcon = btn.querySelector('.password-toggle-hide');
    if (showIcon) showIcon.hidden = visible;
    if (hideIcon) hideIcon.hidden = !visible;
  }

  function bindPasswordToggle(input, btn) {
    if (!input || !btn || btn.dataset.bound === '1') return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', () => {
      input.type = input.type === 'password' ? 'text' : 'password';
      syncPasswordToggle(input, btn);
      input.focus({ preventScroll: true });
    });
    syncPasswordToggle(input, btn);
  }

  function removeConfirmField() {
    if (confirmSlot) confirmSlot.innerHTML = '';
    confirmInput = null;
  }

  function ensureConfirmField(placeholder) {
    if (!confirmSlot) return null;
    if (confirmInput && confirmSlot.contains(confirmInput)) {
      confirmInput.placeholder = placeholder || 'Repeat password';
      return confirmInput;
    }
    confirmSlot.innerHTML = `
      <label class="field" id="login-confirm-field">
        <span>Confirm password</span>
        <div class="password-wrap">
          <input id="login-confirm" name="confirm" type="password" autocomplete="new-password" required placeholder="${placeholder || 'Repeat password'}" minlength="8">
          <button type="button" class="password-toggle" id="login-confirm-toggle" aria-label="Show password" aria-pressed="false" title="Show password">
            ${EYE_SHOW}${EYE_HIDE}
          </button>
        </div>
      </label>`;
    confirmInput = confirmSlot.querySelector('#login-confirm');
    bindPasswordToggle(confirmInput, confirmSlot.querySelector('#login-confirm-toggle'));
    return confirmInput;
  }

  function clearSensitiveFields() {
    if (passwordInput) {
      passwordInput.value = '';
      passwordInput.type = 'password';
      syncPasswordToggle(passwordInput, passwordToggle);
    }
    if (confirmInput) confirmInput.value = '';
  }

  function applyMode(options = {}) {
    const keepStatus = Boolean(options.keepStatus);
    const isSignup = mode === 'signup';
    const isForgot = mode === 'forgot';
    const isReset = mode === 'reset';
    const needsPassword = !isForgot;
    const needsConfirm = isSignup || isReset;
    const needsEmail = !isReset;

    document.title = isSignup
      ? 'Request access · Cinewave'
      : isForgot
        ? 'Forgot password · Cinewave'
        : isReset
          ? 'Reset password · Cinewave'
          : 'Sign in · Cinewave';

    if (tagline) {
      tagline.textContent = isSignup
        ? 'Create your account and request access. An admin must approve you before you can use the vault.'
        : isForgot
          ? 'Enter your email and we will send a reset link.'
          : isReset
            ? 'Choose a new password for your account.'
            : 'Sign in with your email and password.';
    }

    if (emailField) emailField.hidden = !needsEmail;
    if (emailInput) {
      emailInput.required = needsEmail;
      emailInput.autocomplete = 'email';
      emailInput.type = 'email';
      emailInput.inputMode = 'email';
      emailInput.disabled = !needsEmail;
    }

    if (passwordField) passwordField.hidden = !needsPassword;
    if (passwordInput) {
      passwordInput.required = needsPassword;
      passwordInput.disabled = !needsPassword;
      passwordInput.autocomplete = (isSignup || isReset) ? 'new-password' : 'current-password';
      passwordInput.placeholder = isReset
        ? 'New password'
        : isSignup
          ? 'Choose a password'
          : 'Your password';
    }
    if (passwordLabel) {
      passwordLabel.textContent = isReset ? 'New password' : 'Password';
    }

    if (needsConfirm) ensureConfirmField(isReset ? 'Repeat new password' : 'Repeat password');
    else removeConfirmField();

    if (forgotRow) forgotRow.hidden = mode !== 'login';

    if (form) {
      form.setAttribute(
        'action',
        isSignup ? '/api/signup' : isForgot ? '/api/forgot-password' : isReset ? '/api/reset-password' : '/api/login',
      );
    }

    if (submitBtn) {
      submitBtn.textContent = isSignup
        ? 'Request access'
        : isForgot
          ? 'Send reset link'
          : isReset
            ? 'Save new password'
            : 'Sign in';
    }

    if (switchCopy) {
      switchCopy.textContent = isForgot || isReset
        ? 'Remembered it?'
        : isSignup
          ? 'Already approved?'
          : 'New here?';
    }
    if (modeToggle) {
      modeToggle.textContent = isForgot || isReset || isSignup ? 'Sign in' : 'Request access';
    }

    clearSensitiveFields();
    if (!keepStatus) setStatus('');
  }

  bindPasswordToggle(passwordInput, passwordToggle);

  modeToggle?.addEventListener('click', () => {
    if (mode === 'login') mode = 'signup';
    else {
      mode = 'login';
      resetToken = '';
      if (window.history.replaceState) {
        window.history.replaceState({}, '', '/login');
      }
    }
    applyMode();
  });

  forgotBtn?.addEventListener('click', () => {
    mode = 'forgot';
    applyMode();
    emailInput?.focus();
  });

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = (emailInput?.value || '').trim();
    const password = passwordInput?.value || '';
    const confirm = confirmInput?.value || '';

    if (mode !== 'reset' && !email) {
      setStatus('Enter your email.', 'error');
      return;
    }
    if ((mode === 'login' || mode === 'signup' || mode === 'reset') && !password) {
      setStatus('Enter your password.', 'error');
      return;
    }
    if (mode === 'signup' || mode === 'reset') {
      if (password.length < 8) {
        setStatus('Password must be at least 8 characters.', 'error');
        return;
      }
      if (password !== confirm) {
        setStatus('Passwords do not match.', 'error');
        return;
      }
    }
    if (mode === 'reset' && !resetToken) {
      setStatus('Reset link is missing or invalid.', 'error');
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    const busy = {
      login: 'Signing in…',
      signup: 'Requesting access…',
      forgot: 'Sending reset link…',
      reset: 'Saving password…',
    };
    setStatus(busy[mode] || 'Working…');

    try {
      let endpoint = '/api/login';
      let payload = { email, password };
      if (mode === 'signup') {
        endpoint = '/api/signup';
        payload = { email, password, confirm };
      } else if (mode === 'forgot') {
        endpoint = '/api/forgot-password';
        payload = { email };
      } else if (mode === 'reset') {
        endpoint = '/api/reset-password';
        payload = { token: resetToken, password, confirm };
      }

      const r = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) {
        const err = new Error(body.error || 'Request failed.');
        err.pendingApproval = Boolean(body.pendingApproval);
        throw err;
      }

      if (mode === 'forgot') {
        setStatus(body.message || 'Check your email for a reset link.', 'ok');
        if (submitBtn) submitBtn.disabled = false;
        return;
      }

      // Request-access signup must never enter the app until an admin approves.
      if (mode === 'signup') {
        const approved = body.role === 'admin' || body.role === 'guest';
        const waiting = body.pending || body.pendingApproval || body.role === 'pending' || !approved;
        if (waiting) {
          mode = 'login';
          applyMode({ keepStatus: true });
          setStatus('');
          if (submitBtn) submitBtn.disabled = false;
          showRequestRaised({ email: body.email, fresh: true });
          return;
        }
      }

      if (mode === 'reset' && (body.pending || body.pendingApproval || body.role === 'pending')) {
        mode = 'login';
        resetToken = '';
        if (window.history.replaceState) window.history.replaceState({}, '', '/login');
        applyMode({ keepStatus: true });
        setStatus(
          body.message || 'Password updated. Wait for an admin to approve your access, then sign in.',
          'ok',
        );
        if (submitBtn) submitBtn.disabled = false;
        return;
      }

      setStatus(
        mode === 'signup' ? 'Account ready.' : mode === 'reset' ? 'Password updated.' : 'Signed in.',
        'ok',
      );
      window.location.href = afterLogin;
    } catch (err) {
      setStatus(err.message || 'Something went wrong.', 'error');
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  applyMode();

  // —— Request raised ——
  // Shown instead of the form once an access request exists for this device. It keeps asking
  // the server; when an admin approves, the server swaps the ticket for a session and we go in.
  const raised = document.querySelector('#request-raised');
  let raisedTimer = null;

  function setRaisedText(id, text) {
    const el = document.querySelector(id);
    if (el) el.textContent = text || '';
  }

  function hideRequestRaised() {
    if (raisedTimer) { clearInterval(raisedTimer); raisedTimer = null; }
    if (raised) { raised.hidden = true; raised.classList.remove('is-rejected', 'is-approved'); }
    if (form) form.hidden = false;
    const g = document.querySelector('#google-auth');
    if (g && g.dataset.ready === '1') g.hidden = false;
  }

  function checkRaised() {
    return fetch('/api/auth/pending-status', { cache: 'no-store' })
      .then((r) => r.json())
      .then((s) => {
        if (s.state === 'approved') {
          if (raisedTimer) { clearInterval(raisedTimer); raisedTimer = null; }
          if (raised) raised.classList.add('is-approved');
          setRaisedText('#request-raised-title', 'You\'re in');
          setRaisedText('#request-raised-copy', 'Approved. Opening Cinewave…');
          setTimeout(() => { window.location.href = '/'; }, 900);
        } else if (s.state === 'rejected') {
          if (raisedTimer) { clearInterval(raisedTimer); raisedTimer = null; }
          if (raised) raised.classList.add('is-rejected');
          setRaisedText('#request-raised-title', 'Request declined');
          setRaisedText('#request-raised-copy', 'An admin declined this request. If that\'s a mistake, ask them and request again.');
          const wait = document.querySelector('#request-raised-wait');
          if (wait) wait.hidden = true;
        }
        return s;
      })
      .catch(() => null); // offline blip: keep waiting
  }

  function showRequestRaised(info) {
    if (!raised) { setStatus('Request raised. An admin must approve you before you can sign in.', 'ok'); return; }
    if (form) form.hidden = true;
    const g = document.querySelector('#google-auth');
    if (g) g.hidden = true;
    raised.hidden = false;
    raised.classList.remove('is-rejected', 'is-approved');
    const wait = document.querySelector('#request-raised-wait');
    if (wait) wait.hidden = false;
    const tag = document.querySelector('#login-tagline');
    if (tag) tag.textContent = '';
    setRaisedText('#request-raised-title', 'Request raised');
    setRaisedText('#request-raised-copy', info && info.fresh === false
      ? 'Your request is already with the admin. You don\'t need to do anything else.'
      : 'We\'ve asked the admin to let you in. You don\'t need to do anything else.');
    setRaisedText('#request-raised-who', (info && info.email) || '');
    if (raisedTimer) clearInterval(raisedTimer);
    raisedTimer = setInterval(() => { if (!document.hidden) checkRaised(); }, 4000);
  }

  const raisedBack = document.querySelector('#request-raised-back');
  if (raisedBack) {
    raisedBack.addEventListener('click', () => {
      hideRequestRaised();
      applyMode();
    });
  }

  // Came back later (or reloaded) while still waiting: pick up where they left off.
  if (mode === 'login') {
    checkRaised().then((s) => { if (s && s.state === 'pending') showRequestRaised({ email: s.email, fresh: false }); });
  }

  // —— Sign in with Google ——
  // Only appears when an OAuth client ID is configured (data/settings.json →
  // googleAuth.clientId). Absent that, this whole block no-ops and the page is
  // exactly the email/password form it was before.
  const googleAuth = document.querySelector('#google-auth');
  const googleHost = document.querySelector('#google-btn');

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
      const el = document.createElement('script');
      el.src = src; el.async = true; el.defer = true;
      el.onload = () => resolve();
      el.onerror = () => reject(new Error('load failed'));
      document.head.append(el);
    });
  }
  const isDark = () => document.documentElement.dataset.resolved === 'dark';

  function onGoogleCredential(response) {
    const credential = response && response.credential;
    if (!credential) return;
    setStatus('Signing in with Google…');
    fetch('/api/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential }),
    })
      .then(async (r) => ({ ok: r.ok, data: await r.json().catch(() => ({})) }))
      .then(({ ok, data }) => {
        if (ok && data.ok) { window.location.href = afterLogin; return; }
        if (data.pendingApproval) {
          // New here: the server already raised the request. Say so unmistakably and wait for them.
          setStatus('');
          showRequestRaised({ email: data.email, name: data.name, fresh: data.requestRaised !== false });
          return;
        }
        setStatus(data.error || 'Google sign-in failed.', 'error');
      })
      .catch(() => setStatus('Network error during Google sign-in.', 'error'));
  }

  // Redirect-mode outcome comes back as /login?google=pending|error&msg=…
  const googleResult = params.get('google');
  if (googleResult) {
    const msg = (params.get('msg') || '').trim();
    if (googleResult === 'pending') setStatus(msg || 'Access requested — an admin must approve you before you can sign in.', 'ok');
    else setStatus(msg || 'Google sign-in failed.', 'error');
    try { history.replaceState(null, '', window.location.pathname); } catch { /* ignore */ }
  }

  async function initGoogle() {
    if (!googleAuth || !googleHost) return;
    let cfg = null;
    try { cfg = await fetch('/api/auth/config').then((r) => r.json()); } catch { return; }
    if (!cfg || !cfg.google || !cfg.google.enabled || !cfg.google.clientId) return;
    try {
      await loadScript('https://accounts.google.com/gsi/client');
    } catch { return; }
    if (!(window.google && window.google.accounts && window.google.accounts.id)) return;
    try {
      // Popup mode breaks on phones and inside the Android app's WebView: the
      // popup opens as a new tab with no window.opener and sits blank on
      // accounts.google.com/gsi/transform. Redirect mode has Google POST the
      // credential straight to the server instead, which works everywhere.
      const useRedirect = /Android|iPhone|iPad|iPod|Mobile|wv\)/i.test(navigator.userAgent)
        || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
      window.google.accounts.id.initialize({
        client_id: cfg.google.clientId,
        callback: onGoogleCredential,
        ux_mode: useRedirect ? 'redirect' : 'popup',
        login_uri: useRedirect ? `${window.location.origin}/api/auth/google/redirect` : undefined,
        auto_select: false,
        itp_support: true,
      });
      // Size the button to the form so it lines up with the fields; GIS wants an
      // integer 200–400. filled_black matches our dark theme (filled_blue renders a
      // pale card that clashes); outline is the clean choice on a light background.
      const hostW = Math.round(googleHost.getBoundingClientRect().width) || 320;
      const width = Math.min(400, Math.max(240, hostW));
      window.google.accounts.id.renderButton(googleHost, {
        type: 'standard',
        theme: isDark() ? 'filled_black' : 'outline',
        size: 'large',
        shape: 'pill',
        text: 'continue_with',
        logo_alignment: 'center',
        width,
      });
      googleAuth.dataset.ready = '1';
      googleAuth.hidden = !!(raised && !raised.hidden); // stay out of the way of "request raised"
    } catch { /* leave it hidden — email/password still works */ }
  }
  initGoogle();
})();
