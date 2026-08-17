(function () {
  const params = new URLSearchParams(window.location.search);
  const movieId = params.get('movieId');
  const showtimeId = Number(params.get('showtimeId'));
  const time = params.get('time') || '--:--';
  const date = params.get('date') || '';
  const seats = (params.get('seats') || '').split(',').map((seat) => seat.trim()).filter(Boolean);
  const form = document.getElementById('payForm');
  const termsCheck = document.getElementById('termsCheck');
  const payBtn = document.getElementById('payBtn');
  let isSubmitting = false;
  let isBookingContextValid = false;

  if (!Number.isInteger(showtimeId) || showtimeId <= 0 || seats.length === 0) {
    document.querySelector('.flow-page').innerHTML =
      '<p class="booking-message">Thiếu thông tin đặt vé. <a href="/Home/Phim.html">Quay lại chọn phim</a></p>';
    return;
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>'"]/g, (character) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    }[character]));
  }

  function formatDateVN(dateStr) {
    if (!dateStr) return '—';
    const [y, m, d] = dateStr.split('-');
    if (!y || !m || !d) return dateStr;
    const dt = new Date(Number(y), Number(m) - 1, Number(d));
    const days = ['chủ nhật', 'thứ hai', 'thứ ba', 'thứ tư', 'thứ năm', 'thứ sáu', 'thứ bảy'];
    return `${d}/${m}/${y} (${days[dt.getDay()]})`;
  }

  async function fetchJson(url) {
    const response = await fetch(url, { headers: { Accept: 'application/json' } });
    const text = await response.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : {};
    } catch (_) {
      data = { error: 'Máy chủ trả về dữ liệu không hợp lệ' };
    }
    return { response, data };
  }

  function updatePayBtn() {
    payBtn.disabled = isSubmitting || !isBookingContextValid || !(form.checkValidity() && termsCheck.checked);
  }

  async function loadInfo() {
    let movie = {};
    let seatmap = {};
    try {
      const requests = [fetchJson(`/api/seatmap/${encodeURIComponent(showtimeId)}?count=0`)];
      if (movieId) requests.push(fetchJson(`/api/movies?movieId=${encodeURIComponent(movieId)}`));
      const [seatmapResult, movieResult] = await Promise.all(requests);

      if (!seatmapResult.response.ok || !seatmapResult.data || seatmapResult.data.error) {
        throw new Error(seatmapResult.data?.error || 'Không tìm thấy suất chiếu');
      }
      seatmap = seatmapResult.data;
      if (movieResult?.response.ok && movieResult.data && !movieResult.data.error) {
        movie = movieResult.data;
      }
      isBookingContextValid = true;
    } catch (error) {
      console.error('Unable to load payment context', error);
      document.getElementById('bookingInfoPanel').innerHTML =
        '<p class="booking-message booking-message--compact booking-message--error">Không thể xác thực suất chiếu. Vui lòng quay lại chọn ghế.</p>';
      updatePayBtn();
      return;
    }

    const price = Number(seatmap.price) || 0;
    const total = price * seats.length;
    const durationMin = Number(movie.ThoiLuong) || 120;
    const [hh, mm] = time.split(':').map(Number);
    let endLabel = '--:--';
    if (!Number.isNaN(hh) && !Number.isNaN(mm)) {
      const endDate = new Date(2000, 0, 1, hh, mm + durationMin);
      endLabel = `${String(endDate.getHours()).padStart(2, '0')}:${String(endDate.getMinutes()).padStart(2, '0')}`;
    }

    document.getElementById('bookingInfoPanel').innerHTML = `
      <div class="info-row"><span>Phim</span><b>${escapeHtml(movie.TieuDe || '—')}</b></div>
      <div class="info-row"><span>Phòng chiếu</span><b>Phòng ${escapeHtml(seatmap.roomId ?? '—')}</b></div>
      <div class="info-row"><span>Số lượng</span><b>Người lớn - ${seats.length}</b></div>
      <div class="info-row"><span>Ghế ngồi</span><b>${escapeHtml(seats.join(', '))}</b></div>
      <div class="info-row"><span>Ngày chiếu</span><b>${escapeHtml(formatDateVN(date))}</b></div>
      <div class="info-row"><span>Lịch chiếu phim</span><b>${escapeHtml(time)} ~ ${endLabel}</b></div>
      <div class="info-row"><span>Rạp chiếu</span><b>EVL Cinemas — Số 31 LK20B Khu đô thị Văn Phú, phường Phú La, quận Hà Đông</b></div>
      <div class="info-row"><span>Tổng tiền</span><b class="booking-total">${total.toLocaleString('vi-VN')}đ</b></div>
    `;
    updatePayBtn();
  }

  document.getElementById('termsLink').addEventListener('click', (event) => {
    event.preventDefault();
    const box = document.getElementById('termsBox');
    box.style.display = box.style.display === 'none' ? 'block' : 'none';
  });

  form.querySelectorAll('input').forEach((input) => {
    input.addEventListener('input', updatePayBtn);
    input.addEventListener('change', updatePayBtn);
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (isSubmitting || !isBookingContextValid || !form.checkValidity() || !termsCheck.checked) {
      updatePayBtn();
      return;
    }

    const customer = document.getElementById('customer').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim();
    const receiptWindow = window.open('', '_blank');

    isSubmitting = true;
    payBtn.textContent = 'Đang xử lý…';
    updatePayBtn();

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ showtimeId, seats, customer, phone, email })
      });
      const text = await response.text();
      let data = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch (_) {
        data = { error: 'Máy chủ trả về dữ liệu không hợp lệ' };
      }

      if (!response.ok || !data.ok || !Number.isInteger(Number(data.bookingId))) {
        if (receiptWindow) receiptWindow.close();
        const conflict = Array.isArray(data.conflictSeats) ? `: ${data.conflictSeats.join(', ')}` : '';
        alert(`Đặt vé thất bại${conflict}. ${data.error || 'Vui lòng thử lại.'}`);
        return;
      }

      sessionStorage.setItem('email', email);
      sessionStorage.setItem('phone', phone);
      sessionStorage.setItem('justBooked', '1');
      const receiptUrl = `/HoaDon.html?bookingId=${encodeURIComponent(data.bookingId)}`;
      if (receiptWindow) receiptWindow.location.replace(receiptUrl);
      window.location.assign('/History/LichSuDatVeNguoiDung.html');
    } catch (error) {
      console.error('Payment submission failed', error);
      if (receiptWindow) receiptWindow.close();
      alert('Có lỗi kết nối xảy ra, vui lòng thử lại.');
    } finally {
      isSubmitting = false;
      payBtn.textContent = 'Xác Nhận & Đặt Vé';
      updatePayBtn();
    }
  });

  loadInfo();
})();
