(() => {
  const loginBanner = document.getElementById('loginBanner');

  const showError = (message) => {
    if (!loginBanner) return;
    loginBanner.textContent = message;
    loginBanner.className = 'login-banner login-banner-error';
    loginBanner.style.display = 'flex';
  };

  document.querySelectorAll('.login-form[action="/login"]').forEach((form) => {
    form.addEventListener('submit', async (event) => {
      if (form.dataset.submitting === 'true') {
        event.preventDefault();
        return;
      }

      event.preventDefault();
      const submitButton = event.submitter || form.querySelector('button[type="submit"]');
      form.dataset.submitting = 'true';
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.setAttribute('aria-busy', 'true');
      }

      try {
        const formData = new URLSearchParams(new FormData(form));
        const response = await fetch(form.action, {
          method: 'POST',
          credentials: 'same-origin',
          redirect: 'follow',
          headers: {
            Accept: 'text/html',
            'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8'
          },
          body: formData.toString()
        });

        if (!response.ok) throw new Error('Login request failed');

        // The server is the authority for credentials. Its final redirect URL
        // is used instead of marking a browser session before authentication.
        const destination = new URL(response.url, window.location.origin);
        window.location.assign(`${destination.pathname}${destination.search}${destination.hash}`);
      } catch (_) {
        showError('Không thể đăng nhập lúc này. Vui lòng kiểm tra kết nối và thử lại.');
        form.dataset.submitting = 'false';
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.removeAttribute('aria-busy');
        }
      }
    });
  });
})();
