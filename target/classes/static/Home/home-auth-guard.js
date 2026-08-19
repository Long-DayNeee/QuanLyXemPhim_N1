(() => {
  'use strict';

  const protectedActionSelector = '[data-auth-required="movie-action"]';
  const loginUrl = '/Login/login.html';
  const redirectDelay = 1500;

  let authState = null;
  let redirectTimer = null;

  const authRequest = fetch('/api/check-auth', {
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { Accept: 'application/json' }
  })
    .then((response) => response.ok ? response.json() : null)
    .then((data) => {
      authState = Boolean(data && data.isLoggedIn);
      return authState;
    })
    .catch(() => {
      // Restricted actions fail closed when the session cannot be verified.
      authState = false;
      return false;
    });

  function createToast() {
    const toast = document.createElement('div');
    toast.className = 'auth-action-toast';
    toast.hidden = true;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    toast.setAttribute('aria-atomic', 'true');

    const icon = document.createElement('span');
    icon.className = 'auth-action-toast__icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '!';

    const content = document.createElement('div');
    content.className = 'auth-action-toast__content';

    const message = document.createElement('p');
    message.textContent = 'Vui lòng đăng nhập để xem phim và đặt vé.';

    const hint = document.createElement('span');
    hint.textContent = 'Đang chuyển đến trang đăng nhập…';

    content.append(message, hint);
    toast.append(icon, content);
    document.body.appendChild(toast);
    return toast;
  }

  function showLoginRequiredToast() {
    const toast = document.querySelector('.auth-action-toast') || createToast();
    toast.hidden = false;

    window.requestAnimationFrame(() => {
      toast.classList.add('is-visible');
    });

    if (redirectTimer !== null) return;
    redirectTimer = window.setTimeout(() => {
      window.location.assign(loginUrl);
    }, redirectDelay);
  }

  function resumeAction(action) {
    if (!action.isConnected) return;

    if (action instanceof HTMLAnchorElement && action.href) {
      window.location.assign(action.href);
      return;
    }

    action.click();
  }

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;

    const action = event.target.closest(protectedActionSelector);
    if (!action) return;

    // Once the server session is known to be valid, preserve the native action.
    if (authState === true) return;

    // Navigation and any target-level handlers must wait for session verification.
    event.preventDefault();
    event.stopPropagation();

    if (authState === false) {
      showLoginRequiredToast();
      return;
    }

    void authRequest.then((isLoggedIn) => {
      if (isLoggedIn) {
        resumeAction(action);
      } else {
        showLoginRequiredToast();
      }
    });
  }, true);
})();
