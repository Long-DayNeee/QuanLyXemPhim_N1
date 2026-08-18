(function () {
  const params = new URLSearchParams(window.location.search);
  const movieId = params.get('movieId');
  const showtimeId = Number(params.get('showtimeId'));
  const time = params.get('time') || '--:--';
  const date = params.get('date') || '';
  const seats = (params.get('seats') || '').split(',').map((seat) => seat.trim()).filter(Boolean);
  const form = document.getElementById('payForm');
  const customerInput = document.getElementById('customer');
  const phoneInput = document.getElementById('phone');
  const emailInput = document.getElementById('email');
  const termsCheck = document.getElementById('termsCheck');
  const payBtn = document.getElementById('payBtn');
  const paymentQrFrame = document.getElementById('paymentQrFrame');
  const paymentQrCode = document.getElementById('paymentQrCode');
  const paymentCountdown = document.getElementById('paymentCountdown');
  const paymentStatus = document.getElementById('paymentStatus');
  const paymentMethodInputs = [...document.querySelectorAll('input[name="paymentMethod"]')];
  let isSubmitting = false;
  let isBookingContextValid = false;
  let isPaymentExpired = false;
  let paymentAuthorized = false;
  let bookingCompleted = false;
  let secondsRemaining = 5 * 60;
  let countdownInterval = null;
  const VIETNAM_PHONE_PATTERN = /^0\d{9}$/;
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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

  function formatDateVN(dateValue) {
    if (!dateValue) return '—';
    const [y, m, d] = dateValue.split('-');
    if (!y || !m || !d) return dateValue;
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

  function setPaymentStatus(message, type = '') {
    paymentStatus.textContent = message;
    paymentStatus.className = `payment-status${type ? ` is-${type}` : ''}`;
  }

  function setFieldError(input, errorId, message = '') {
    const errorElement = document.getElementById(errorId);
    input.classList.toggle('is-invalid', Boolean(message));
    input.setAttribute('aria-invalid', String(Boolean(message)));
    errorElement.textContent = message;
  }

  function validateBuyerDetails() {
    const customer = customerInput.value.trim();
    const phone = phoneInput.value.trim();
    const email = emailInput.value.trim();
    let isValid = true;

    setFieldError(customerInput, 'customerError');
    setFieldError(phoneInput, 'phoneError');
    setFieldError(emailInput, 'emailError');

    if (!customer) {
      setFieldError(customerInput, 'customerError', 'Vui lòng nhập họ và tên.');
      isValid = false;
    }

    if (!VIETNAM_PHONE_PATTERN.test(phone)) {
      setFieldError(phoneInput, 'phoneError', 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0.');
      isValid = false;
    }

    if (email && !EMAIL_PATTERN.test(email)) {
      setFieldError(emailInput, 'emailError', 'Vui lòng nhập địa chỉ email hợp lệ.');
      isValid = false;
    }

    return isValid;
  }

  function getSelectedPaymentMethod() {
    return paymentMethodInputs.find((input) => input.checked)?.value || '';
  }

  function updateSelectedPaymentMethod() {
    paymentMethodInputs.forEach((input) => {
      input.closest('.payment-method').classList.toggle('is-selected', input.checked);
    });
  }

  function updatePayBtn() {
    const unavailable = isSubmitting || !isBookingContextValid || isPaymentExpired;
    payBtn.disabled = unavailable;
    paymentQrFrame.classList.toggle('is-disabled', unavailable);
    paymentQrCode.setAttribute('aria-disabled', String(unavailable));
  }

  function renderCountdown() {
    const minutes = Math.floor(secondsRemaining / 60);
    const seconds = secondsRemaining % 60;
    paymentCountdown.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    paymentCountdown.dateTime = `PT${secondsRemaining}S`;
  }

  function stopPaymentCountdown() {
    if (countdownInterval !== null) {
      clearInterval(countdownInterval);
      countdownInterval = null;
    }
  }

  function expirePayment() {
    isPaymentExpired = true;
    paymentAuthorized = false;
    stopPaymentCountdown();
    paymentCountdown.closest('.payment-countdown').classList.add('is-expired');
    setPaymentStatus('Đơn hàng đã hết hạn thanh toán', 'error');
    updatePayBtn();
  }

  function startPaymentCountdown() {
    if (countdownInterval !== null || isPaymentExpired) return;
    renderCountdown();
    countdownInterval = window.setInterval(() => {
      secondsRemaining -= 1;
      if (secondsRemaining <= 0) {
        secondsRemaining = 0;
        renderCountdown();
        expirePayment();
        return;
      }
      renderCountdown();
    }, 1000);
  }

  function validatePaymentTransaction() {
    if (isPaymentExpired) {
      setPaymentStatus('Đơn hàng đã hết hạn thanh toán', 'error');
      alert('Đơn hàng đã hết hạn thanh toán');
      return false;
    }
    if (isSubmitting || !isBookingContextValid) {
      setPaymentStatus('Thông tin đặt vé chưa sẵn sàng. Vui lòng thử lại sau.', 'error');
      return false;
    }
    if (!validateBuyerDetails()) {
      setPaymentStatus('Vui lòng điền đầy đủ thông tin liên hệ trước khi thanh toán.', 'error');
      return false;
    }
    if (!termsCheck.checked) {
      setPaymentStatus('Vui lòng đồng ý điều khoản đặt vé trước khi thanh toán.', 'error');
      alert('Vui lòng đồng ý điều khoản đặt vé trước khi thanh toán.');
      return false;
    }
    if (!getSelectedPaymentMethod()) {
      setPaymentStatus('Vui lòng chọn một phương thức thanh toán.', 'error');
      alert('Vui lòng chọn một phương thức thanh toán.');
      return false;
    }
    return true;
  }

  window.processPaymentTransaction = function processPaymentTransaction() {
    if (!validatePaymentTransaction()) return;

    paymentAuthorized = true;
    stopPaymentCountdown();
    const method = getSelectedPaymentMethod();
    setPaymentStatus(`Giao dịch qua ${method} đã được xác nhận. Đang tạo vé và mở hóa đơn…`, 'success');
    alert(`Giao dịch qua ${method} đã được xác nhận. Hệ thống sẽ mở hóa đơn của bạn.`);
    form.requestSubmit();
  };

  window.cancelPaymentTransaction = function cancelPaymentTransaction() {
    stopPaymentCountdown();
    const seatSelectionParams = new URLSearchParams({
      movieId: movieId || '',
      showtimeId: String(showtimeId),
      time,
      date
    });
    window.location.assign(`/DatVe/ChonGhe.html?${seatSelectionParams.toString()}`);
  };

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

  [
    [customerInput, 'customerError'],
    [phoneInput, 'phoneError'],
    [emailInput, 'emailError']
  ].forEach(([input, errorId]) => {
    input.addEventListener('input', () => setFieldError(input, errorId));
    input.addEventListener('blur', validateBuyerDetails);
  });

  paymentMethodInputs.forEach((input) => {
    input.addEventListener('change', () => {
      updateSelectedPaymentMethod();
      setPaymentStatus('Quét mã QR để tiếp tục giao dịch.');
    });
  });

  paymentQrCode.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      window.processPaymentTransaction();
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!paymentAuthorized || isPaymentExpired) {
      paymentAuthorized = false;
      setPaymentStatus(
        isPaymentExpired ? 'Đơn hàng đã hết hạn thanh toán' : 'Vui lòng quét mã QR để xác nhận thanh toán trước.',
        'error'
      );
      updatePayBtn();
      return;
    }
    if (isSubmitting || !isBookingContextValid || !validateBuyerDetails() || !termsCheck.checked) {
      paymentAuthorized = false;
      startPaymentCountdown();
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
        setPaymentStatus('Không thể tạo vé. Bạn có thể thử quét QR lại trước khi hết thời gian.', 'error');
        alert(`Đặt vé thất bại${conflict}. ${data.error || 'Vui lòng thử lại.'}`);
        return;
      }

      sessionStorage.setItem('email', email);
      sessionStorage.setItem('phone', phone);
      sessionStorage.setItem('justBooked', '1');
      bookingCompleted = true;
      const receiptUrl = `/HoaDon.html?bookingId=${encodeURIComponent(data.bookingId)}`;
      if (receiptWindow) receiptWindow.location.replace(receiptUrl);
      window.location.assign('/History/LichSuDatVeNguoiDung.html');
    } catch (error) {
      console.error('Payment submission failed', error);
      if (receiptWindow) receiptWindow.close();
      setPaymentStatus('Có lỗi kết nối. Bạn có thể thử quét QR lại trước khi hết thời gian.', 'error');
      alert('Có lỗi kết nối xảy ra, vui lòng thử lại.');
    } finally {
      isSubmitting = false;
      paymentAuthorized = false;
      payBtn.textContent = 'Hủy thanh toán';
      if (!bookingCompleted && !isPaymentExpired) startPaymentCountdown();
      updatePayBtn();
    }
  });

  updateSelectedPaymentMethod();
  updatePayBtn();
  startPaymentCountdown();
  loadInfo();
})();
