(function () {
  const movieId = new URLSearchParams(location.search).get('movieId');
  const el = (id) => document.getElementById(id);
  const fmt = (n) => n.toLocaleString('vi-VN') + 'đ';

  if (!movieId) {
    document.querySelector('.content').innerHTML =
        '<p class="booking-message">Thiếu movieId. <a href="/Home/Phim.html">Quay lại chọn phim</a></p>';
    return;
  }

  function showToast(msg, type) {
    const t = el('toast');
    t.textContent = msg;
    t.className = 'toast show ' + (type || '');
    setTimeout(() => (t.className = 'toast'), 2800);
  }

  const dateOf = (s) => (s.ThoiGianBatDau || '').substring(0, 10);
  const timeOf = (s) => {
    const m = String(s.ThoiGianBatDau || '').match(/T(\d{2}:\d{2})/);
    return m ? m[1] : '--:--';
  };

  let movie = null;
  let allShows = [];
  let dates = [];
  let selectedDateIdx = 0;
  let selectedShowtime = null;

  async function load() {
    try {
      movie = await fetch(`/api/movies?movieId=${movieId}`).then((r) => r.json());
    } catch (e) {
      showToast('Không tải được thông tin phim.', 'err');
      return;
    }

    try {
      allShows = await fetch(`/api/showtimes?movieId=${movieId}`).then((r) => r.json());
    } catch (e) {
      allShows = [];
      showToast('Không tải được lịch chiếu.', 'err');
    }

    const today = new Date();
    const todayStr =
      `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    dates = [...new Set(allShows.map(dateOf))]
      .filter(Boolean)
      .filter(date => date >= todayStr)
      .sort();

    renderMovie();
    renderDates();
    renderShowtimesForSelectedDate();
    renderConfirm();
  }

  function renderMovie() {
    el('backdropImg').src = movie.PosterUrl || '';
    el('backdropImg').alt = movie.TieuDe || '';
    el('posterImg').src = movie.PosterUrl || '';
    el('posterImg').alt = movie.TieuDe || '';

    const genres = String(movie.TheLoai || '').split(',').map((g) => g.trim()).filter(Boolean);
    el('badges').innerHTML = genres.map((g) => `<span class="badge">${g}</span>`).join('')
        + (movie.AgeRate != null ? `<span class="badge red">${movie.AgeRate}+</span>` : '');
    el('movieTitle').textContent = movie.TieuDe || '';
    el('duration').textContent = movie.ThoiLuong ? `${movie.ThoiLuong} phút` : '—';
    el('synopsis').textContent = movie.MieuTa || '';
    document.title = `${movie.TieuDe || ''} · Chọn Suất Chiếu`;
  }

  function fmtDateLabel(d) {
  const [y, m, dd] = d.split('-');
  const dt = new Date(Number(y), Number(m) - 1, Number(dd));

  const today = new Date();
  const todayStr =
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  const days = ['CN', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

    if (d === todayStr) {
      return `Hôm nay, ${dd}/${m}`;
    }

    return `${days[dt.getDay()]}, ${dd}/${m}`;
  }

  function renderDates() {
    const row = el('dateRow');
    if (dates.length === 0) {
      row.innerHTML = '';
      el('showtimeGrid').innerHTML = '<p class="booking-message booking-message--compact">Phim này chưa có suất chiếu nào. Vui lòng quay lại sau.</p>';
      return;
    }
    row.innerHTML = '';
    dates.forEach((d, i) => {
      const btn = document.createElement('button');
      btn.className = 'date-btn' + (selectedDateIdx === i ? ' active' : '');
      btn.textContent = fmtDateLabel(d);
      btn.onclick = () => {
        selectedDateIdx = i;
        selectedShowtime = null;
        renderDates();
        renderShowtimesForSelectedDate();
        renderConfirm();
      };
      row.appendChild(btn);
    });
  }

  function renderShowtimesForSelectedDate() {
    if (dates.length === 0) return;
    const targetDate = dates[selectedDateIdx];
    const showsOfDate = allShows.filter((s) => dateOf(s) === targetDate);

    const grid = el('showtimeGrid');
    grid.innerHTML = '';
    if (!showsOfDate.length) {
      grid.innerHTML = '<p class="booking-message booking-message--compact">Không có suất chiếu ngày này.</p>';
      return;
    }
    showsOfDate
        .sort((a, b) => timeOf(a).localeCompare(timeOf(b)))
        .forEach((s) => {
          const hhmm = timeOf(s);
          const sel = selectedShowtime && selectedShowtime.ShowTimeID === s.ShowTimeID;
          const card = document.createElement('button');
          card.className = 'showtime-card' + (sel ? ' active' : '');
          card.innerHTML = `<div class="st-time">${hhmm}</div>
          <div class="st-price">${fmt(Number(movie.GiaVe) || 0)}</div>`;
          card.onclick = () => { selectedShowtime = { ...s, time: hhmm }; renderShowtimesForSelectedDate(); renderConfirm(); };
          grid.appendChild(card);
        });
  }

  function renderConfirm() {
    const btn = el('confirmBtn');
    if (selectedShowtime) {
      btn.className = 'confirm-btn ready';
      btn.textContent = `Chọn Ghế — ${fmt(Number(movie.GiaVe) || 0)}/vé`;
    } else {
      btn.className = 'confirm-btn';
      btn.textContent = 'Vui Lòng Chọn Suất Chiếu';
    }
  }

  el('confirmBtn').onclick = () => {
    if (!selectedShowtime) return;
    const url = `/DatVe/ChonGhe.html?movieId=${movieId}&showtimeId=${selectedShowtime.ShowTimeID}`
        + `&time=${encodeURIComponent(selectedShowtime.time)}&date=${encodeURIComponent(dates[selectedDateIdx])}`;
    window.location.href = url;
  };

  load();
})();
