(() => {
  const pendingKey = 'evl:welcome-promo-pending';
  const shownKey = 'evl:welcome-promo-shown';
  const remoteFallbackImage = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=85';

  const readSession = (key) => {
    try {
      return sessionStorage.getItem(key);
    } catch (_) {
      return null;
    }
  };

  const writeSession = (key, value) => {
    try {
      sessionStorage.setItem(key, value);
      return true;
    } catch (_) {
      return false;
    }
  };

  const removeSession = (key) => {
    try {
      sessionStorage.removeItem(key);
    } catch (_) {
      // The promotional modal is optional when browser storage is unavailable.
    }
  };

  const createLoginEventId = () => {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  };

  const isAuthenticated = async () => {
    try {
      const response = await fetch('/api/check-auth', {
        credentials: 'same-origin',
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) return false;
      const data = await response.json();
      return Boolean(data.isLoggedIn);
    } catch (_) {
      return false;
    }
  };

  const consumeLoginMarker = async () => {
    const url = new URL(window.location.href);
    const hasWelcomeMarker = url.searchParams.get('welcome') === '1';
    let authenticated = false;

    if (hasWelcomeMarker) {
      url.searchParams.delete('welcome');
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);

      authenticated = await isAuthenticated();
      if (!authenticated) {
        removeSession(pendingKey);
        return false;
      }

      const loginEventId = createLoginEventId();
      if (!writeSession(pendingKey, loginEventId)) {
        return true;
      }
    }

    const pendingEventId = readSession(pendingKey);
    if (!pendingEventId || pendingEventId === readSession(shownKey)) {
      removeSession(pendingKey);
      return false;
    }

    const stillAuthenticated = authenticated || await isAuthenticated();
    if (!stillAuthenticated) {
      removeSession(pendingKey);
      return false;
    }

    writeSession(shownKey, pendingEventId);
    removeSession(pendingKey);
    return true;
  };

  const setRandomMovieImage = (image) => {
    const lock = Math.floor(Math.random() * 1_000_000);
    image.alt = 'Khung cảnh điện ảnh đang thịnh hành';
    image.onerror = () => {
      image.onerror = null;
      image.src = remoteFallbackImage;
    };
    image.src = `https://loremflickr.com/1200/600/movie,cinema?lock=${lock}`;
  };

  const initialisePromo = async () => {
    const modal = document.getElementById('welcomePromo');
    if (!modal) return;

    const shouldOpen = await consumeLoginMarker();
    if (!shouldOpen) return;

    const dialog = modal.querySelector('.welcome-promo__dialog');
    const closeControls = modal.querySelectorAll('[data-welcome-close]');
    const image = modal.querySelector('[data-welcome-image]');
    let opener = null;
    let closeTimer = null;

    const close = () => {
      if (modal.hidden) return;
      modal.classList.remove('is-visible');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('welcome-promo-open');
      window.clearTimeout(closeTimer);
      closeTimer = window.setTimeout(() => {
        modal.hidden = true;
        opener?.focus();
      }, 220);
    };

    const open = () => {
      opener = document.activeElement;
      if (image) setRandomMovieImage(image);
      modal.hidden = false;
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('welcome-promo-open');
      window.requestAnimationFrame(() => {
        modal.classList.add('is-visible');
        dialog?.focus();
      });
    };

    closeControls.forEach((control) => control.addEventListener('click', close));
    modal.addEventListener('click', (event) => {
      if (event.target === modal) close();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !modal.hidden) close();
    });

    open();
  };

  document.addEventListener('DOMContentLoaded', () => {
    initialisePromo();
  });
})();
