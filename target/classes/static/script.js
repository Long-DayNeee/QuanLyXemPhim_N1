// const TICKET_PRICE = 200000;
// const movieId = new URLSearchParams(window.location.search).get('movieId') || '';
// let selectedDate = '';
// let selectedShowtimeId = null;
// let selectedSeats = [];
//
//
// let currentMovie = null;
// async function openBookingModal(movieId) {
//   if (!movieId) return;
//   currentMovie = movieId;
//   // 1) Hiện popup
//   document.getElementById('bookingModal').style.display = 'flex';
//   // 2) Load tab ngày/giờ/ghế
//   // loadDateTabs(movieId);
//   // loadShowtimes(movieId);
//   const shows = await fetch(`/api/showtimes?movieId=${movieId}`).then(r => r.json());
//   // 3) Khởi tạo các tab ngày
//   initDateTabs(shows, movieId);  // gọi đúng hàm initDateTabs :contentReference[oaicite:0]{index=0}L9-L17
//   // 4) Load giờ chiếu của ngày đầu tiên
//   await loadShowtimes(movieId, shows[0].date);
// }
// document.addEventListener('DOMContentLoaded', async () => {
//   const params = new URLSearchParams(window.location.search);
//   const movieId = params.get('movieId');
//   const btn = document.getElementById('bookOnlineBtn');
//   if (btn) {
//     btn.addEventListener('click', () => openBookingModal(movieId));
//   }
// });
// const closeBtn = document.getElementById('bookingClose');
// if (closeBtn) {
//   closeBtn.addEventListener('click', () => {
//     document.getElementById('bookingModal').style.display = 'none';
//   });
// }
//
// function initDateTabs(showtimes = [], movieId) {
//   if (!showtimes.length) {
//     document.querySelector('.date-tabs').innerHTML = '<li>Chưa có lịch</li>';
//     return;
//   }
//   const tabsEl = document.querySelector('.date-tabs');
//   const raw = showtimes.map(s => {
//     // const dt = typeof s === 'string' ? s : (s.NgayChieu || s.dt || s.ThoiGianBatDau || '');
//     const dt = typeof s === 'string' ? s : (s.date || s.startTime || s.NgayChieu || s.dt || s.ThoiGianBatDau || '');
//     return dt.substr(0, 10);
//   });
//
//   // const dates = [...new Set(showtimes.map(s => s.substr(0, 10)))];
//   const dates = [...new Set(raw)];
//   tabsEl.innerHTML = dates.map((d, i) =>
//       `<li data-date="${d}"${i === 0 ? ' class="active"' : ''}>${d.split('-').reverse().join('/')}</li>`
//
//   ).join('');
//   selectedDate = dates[0];
//   document.getElementById('booking-date').innerText = dates[0].split('-').reverse().join('/');
//   document.getElementById('form-date').value = selectedDate;
//   tabsEl.querySelectorAll('li').forEach(li =>
//       li.addEventListener('click', () => {
//         document.querySelector('.date-tabs .active').classList.remove('active');
//         li.classList.add('active');
//         document.getElementById('booking-date').innerText = li.textContent;
//         document.getElementById('form-date').value = li.dataset.date;
//         loadShowtimes(movieId, li.dataset.date);
//       })
//   );
// }
//
// async function loadShowtimes(movieId, date) {
//   console.log('▶ Enter loadShowtimes:', { movieId, date });
//   const cont = document.getElementById('showtimes-container');
//   console.log('▶ showtimes-container:', cont);
//   // 1) Bảo vệ nếu không có movieId
//   if (!movieId) {
//     console.warn('loadShowtimes: thiếu movieId');
//     return;
//   }
//   // 2) Lấy date mặc định từ tab active nếu chưa truyền
//   if (!date) {
//     // const tab = document.querySelector('.date-tabs li.active');
//     // date = tab?.dataset.date;
//     date = document.querySelector('.date-tabs li.active')?.dataset.date;
//     if (!date) {
//       console.warn('loadShowtimes: thiếu date');
//       return;
//     }
//   }
//
//   try {
//     const res = await fetch(`/api/showtimes?movieId=${movieId}&date=${date}`);
//     if (!res.ok) throw new Error('API showtimes lỗi ' + res.status);
//     const shows = await res.json();
//     console.log('▶ shows[0] =', shows[0]);
//     if (!shows.length) throw new Error('Lỗi! Chưa có suất nào cho ngày này');
//
//     const cont = document.getElementById('showtimes-container');
//     console.log('showtimes-container:', cont);
//
//     cont.innerHTML = shows.map(st => {
//       const raw = st.time || '';              // ← dùng đúng khóa giờ
//       const hhmm = (raw.match(/\d{2}:\d{2}/) || ['–:–'])[0];
//       return `<button type="button" class="showtime-btn" data-id="${st.ShowTimeID}" data-time="${hhmm}"> ${hhmm}</button>`;
//     }).join('');
//
//     // cont.innerHTML = shows.map(st => {
//     //   // 1) Lấy chuỗi giờ gốc
//     //   let iso = st.startTime || st.ThoiGianBatDau || '';
//
//     //   // 2) Rút ra HH:mm (khớp 00-59:00-59)
//     //   const m = iso.match(/\d{2}:\d{2}/);          // "08:00:00.000" → ["08:00"]
//     //   const hour = m ? m[0] : '–:–';
//
//     //   return `<button type="button"
//     //               class="showtime-btn"
//     //               data-id="${st.ShowTimeID}"
//     //               data-time="${hour}">
//     //         ${hour}
//     //       </button>`;
//     // }).join('');
//
//     //     cont.innerHTML = shows.map(st => {
//     //       let iso = st.startTime || st.ThoiGianBatDau || '';
//     //       if (iso && !/[T\-]/.test(iso) && /^\d{2}:\d{2}(:\d{2})?$/.test(iso)) {
//     //   // API trả chỉ giờ → ghép thêm ngày đã chọn
//     //   iso = `${date}T${iso}`;
//     // } else if (iso.includes(' ')) {
//     //   iso = iso.replace(' ', 'T');
//     // }
//     //       // if (iso && iso.includes(' ')) iso = iso.replace(' ', 'T');
//     //       const d = new Date(iso);
//     //       // const hour = new Date(iso).toLocaleTimeString('vi-VN', {
//     //       const hour = isNaN(d) ? '–:–' : d.toLocaleTimeString('vi-VN', {
//     //         hour: '2-digit',
//     //         minute: '2-digit',
//     //         hour12: false          // 24 giờ: 07:30, 22:15…
//     //       });
//
//     //       return `<button type="button" class="showtime-btn" data-id="${st.ShowTimeID}"> ${hour} </button>`;
//     //     }).join('');
//
//     // cont.innerHTML = shows.map(s =>
//     //   `<button type="button" class="showtime-btn" data-id="${s.ShowTimeID}">
//     //      ${new Date(s.ThoiGianBatDau)
//     //     .toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
//     //    </button>`
//     // ).join('');
//
//     // document.querySelectorAll('.showtime-btn').forEach(btn => {
//     //   btn.addEventListener('click', () => {
//     //     // highlight
//     //     document.querySelectorAll('.showtime-btn.active')
//     //       .forEach(b => b.classList.remove('active'));
//     //     btn.classList.add('active');
//     //     // lưu lại ID và push vào form
//     //     selectedShowtimeId = btn.dataset.id;
//     //     document.getElementById('form-showtime-id').value = selectedShowtimeId;
//     //   });
//     // });
//
//     initShowtimeButtons();
//     // cont.firstElementChild?.click();
//     document.querySelector('#showtimes-container .showtime-btn')?.click();
//   } catch (err) {
//     console.error('loadShowtimes error:', err);
//     alert('Không tải được suất chiếu, vui lòng thử lại sau.');
//   }
// }
//
// // function initShowtimeButtons() {
// //   document.querySelectorAll('.showtime-btn').forEach(btn => {
// //     btn.addEventListener('click', () => {
// //       document.querySelectorAll('.showtime-btn').forEach(b => b.classList.remove('selected'));
// //       document.getElementById('form-date').value = document.querySelector('.date-tabs li.active').dataset.date;
// //       btn.classList.add('selected');
// //       document.getElementById('showtime_id').value = btn.dataset.id;
// //       // document.getElementById('booking-time').innerText = btn.textContent;
// //       document.getElementById('booking-time').textContent = btn.textContent.trim();
// //       loadSeatMap(btn.dataset.id);
// //     });
// //   });
// // }
//
// function initShowtimeButtons() {
//   document.querySelectorAll('.showtime-btn').forEach(btn => {
//     btn.addEventListener('click', () => {
//       // 1) In log để kiểm tra sự kiện có chạy không
//       console.log('▶ Chọn giờ: ', btn.textContent.trim());
//       // 2) Cập nhật text xuống thẻ <span id="booking-time">
//       const timeEl = document.getElementById('booking-time');
//       console.log('   → trước:', timeEl.textContent);
//       timeEl.textContent = btn.textContent.trim();
//       console.log('   → sau:', timeEl.textContent);
//       // 3) Highlight nút vừa chọn
//       document.querySelectorAll('.showtime-btn').forEach(b => b.classList.remove('selected'));
//       btn.classList.add('selected');
//       // 4) Lưu showtime_id và load sơ đồ ghế
//       document.getElementById('showtime_id').value = btn.dataset.id;
//       loadSeatMap(btn.dataset.id);
//     });
//   });
// }
//
// // function loadSeatMap(id) {
// //   fetch(`/api/get_booked_seats?showtime_id=${id}`)
// //     .then(r => r.json())
// //     .then(booked => {
// //       const map = document.getElementById('seat-map');
// //       map.innerHTML = '';
// //       const total = 50, perRow = 10;
// //       for (let r = 1; r <= Math.ceil(total / perRow); r++) {
// //         const row = document.createElement('div');
// //         row.className = 'seat-row';
// //         for (let c = 1; c <= perRow; c++) {
// //           const num = (r - 1) * perRow + c;
// //           const btn = document.createElement('button');
// //           btn.textContent = num;
// //           if (booked.includes(num)) btn.disabled = true, btn.className = 'seat free'; // btn.className = 'booked';
// //           else btn.className = 'free', btn.addEventListener('click', () => toggleSeat(btn, num));
// //           row.appendChild(btn);
// //         }
// //         map.appendChild(row);
// //       }
// //       updateTotal();
// //     });
// // }
//
// function toggleSeat(btn, num) {
//   btn.classList.toggle('selected');
//   updateSelectedSeats();
//   selectedSeats = Array.from(
//       document.querySelectorAll('#seat-map .selected')
//   ).map(el => el.dataset.seatId);
//   document.querySelector('input[name="seats"]').value = selectedSeats.join(',');
//   const total = selectedSeats.length * TICKET_PRICE;
//   document.getElementById('total_price').innerText = total.toLocaleString();
// }
//
// // function updateSelectedSeats() {
// //   const sels = [...document.querySelectorAll('#seat-map .selected')].map(b => b.textContent);
// //   document.getElementById('ghe_ngoi').value = sels.join(',');
// //   document.getElementById('so_luong').value = sels.length || 1;
// //   updateTotal();
// //   updateSelectedSeats();
// // }
//
// // function updateTotal() {
// //   const price = 200000;
// //   const qty = +document.getElementById('so_luong').value;
// //   document.getElementById('total_price').textContent = (qty * price).toLocaleString();
// // }
//
// function updateTotal() {
//   const qty = +document.getElementById('so_luong').value;
//   // Lấy giá thật của phim (API trả về window.currentMovie.GiaVe)
//   const price = Number(window.currentMovie?.GiaVe) || TICKET_PRICE;
//   document.getElementById('total_price').textContent = (qty * price).toLocaleString('vi-VN') + ' đ';
// }
//
// document.addEventListener("DOMContentLoaded", async () => {
//
//
//   // A. Chống BFCache (Khi bấm nút Back trên trình duyệt, ép trang phải tải lại từ Server)
//   window.addEventListener("pageshow", function (event) {
//     if (event.persisted || (typeof performance !== "undefined" && performance.navigation.type === 2)) {
//       window.location.reload();
//     }
//   });
//
// // B. Tự động kiểm tra trạng thái Đăng nhập để render nút Đăng Nhập / Đăng Xuất phù hợp
//   async function checkAuthStatus() {
//     const navAuth = document.querySelector(".nav-auth");
//     if (!navAuth) return;
//
//     try {
//       // Gọi API kiểm tra session phía Server (Cần đảm bảo backend có endpoint check auth)
//       const res = await fetch('/api/check-auth');
//       if (res.ok) {
//         const data = await res.json();
//         if (data.isLoggedIn) {
//           const name = data.fullName || data.username || 'Tài khoản';
//           const initial = name.trim().charAt(0).toUpperCase();
//           const isAdmin = String(data.role || '').toUpperCase() === 'ADMIN';
//           navAuth.innerHTML = `<button type="button" class="profile-trigger" id="profileTrigger"><span class="profile-avatar"></span><span class="profile-name"></span></button>${isAdmin ? '<a href="/Admin/QuanLyPhim.html" class="btn-admin-pill"><i class="fas fa-lock"></i> Quản lý</a>' : ''}`;
//           navAuth.querySelector('.profile-avatar').textContent = initial;
//           navAuth.querySelector('.profile-name').textContent = name;
//           document.getElementById('profileTrigger').addEventListener('click', openProfileModal);
//         } else {
//           renderGuestAuth(navAuth);
//         }
//       } else {
//         renderGuestAuth(navAuth);
//       }
//     } catch (e) {
//       // Mặc định hiện nút Đăng nhập nếu không gọi được API
//       renderGuestAuth(navAuth);
//     }
//   }
//
// // Gọi hàm kiểm tra ngay khi load trang
//   checkAuthStatus();
//
//   function renderGuestAuth(navAuth) {
//     navAuth.innerHTML = `<a href="/Login/login.html" class="btn-login-pill">Đăng nhập</a><a href="/Login/register.html" class="btn-history-pill">Đăng ký</a>`;
//   }
//
//   async function openProfileModal() {
//     let modal = document.getElementById('profileModal');
//     if (!modal) {
//       modal = document.createElement('div'); modal.id = 'profileModal'; modal.className = 'profile-modal';
//       modal.innerHTML = `
//       <div class="profile-panel">
//
//           <button class="profile-close" type="button">×</button>
//
//           <div class="profile-header">
//               <h2>Hồ sơ tài khoản</h2>
//               <p>Mật khẩu được bảo vệ và không hiển thị.</p>
//           </div>
//
//           <div class="profile-content">
//
//               <section class="profile-info">
//
//                   <h3>Thông tin tài khoản</h3>
//
//                   <form id="profileForm">
//
//                       <label>
//                           Tên đăng nhập
//                           <input id="profileUsername" readonly>
//                       </label>
//
//                       <label>
//                           Họ và tên
//                           <input
//                               id="profileFullName"
//                               required
//                               maxlength="100"
//                           >
//                       </label>
//
//                       <label>
//                           Email liên kết
//                           <input
//                               id="profileEmail"
//                               type="email"
//                               required
//                               maxlength="100"
//                           >
//                       </label>
//
//                       <label id="profilePhoneRow">
//                           Số điện thoại
//                           <input
//                               id="profilePhone"
//                               pattern="^$|^0\\d{9}$"
//                               maxlength="10"
//                           >
//                       </label>
//
//                       <button
//                           type="submit"
//                           class="profile-save"
//                       >
//                           Lưu hồ sơ
//                       </button>
//
//                   </form>
//
//               </section>
//
//
//               <section class="profile-security">
//
//                   <h3>Đổi mật khẩu</h3>
//
//                   <form id="passwordForm">
//
//                       <input
//                           id="currentPassword"
//                           type="password"
//                           placeholder="Mật khẩu hiện tại"
//                           required
//                       >
//
//                       <input
//                           id="newPassword"
//                           type="password"
//                           placeholder="Mật khẩu mới"
//                           minlength="8"
//                           maxlength="72"
//                           required
//                       >
//
//                       <input
//                           id="confirmPassword"
//                           type="password"
//                           placeholder="Xác nhận mật khẩu mới"
//                           required
//                       >
//
//                       <button
//                           type="submit"
//                           class="profile-save"
//                       >
//                           Đổi mật khẩu
//                       </button>
//
//                   </form>
//
//
//                   <a
//                       class="btn-history-pill profile-history"
//                       href="/History/LichSuDatVeNguoiDung.html"
//                   >
//                       Lịch sử đặt vé
//                   </a>
//
//                   <a
//                       href="/logout"
//                       class="btn-login-pill profile-logout"
//                   >
//                       Đăng xuất
//                   </a>
//
//               </section>
//
//           </div>
//
//           <div id="profileStatus"></div>
//
//       </div>`;
//       document.body.appendChild(modal); modal.querySelector('.profile-close').onclick = () => modal.remove();
//       modal.querySelector('#profileForm').onsubmit = saveProfile; modal.querySelector('#passwordForm').onsubmit = changePassword;
//     }
//     modal.style.display = 'flex';
//     const status = modal.querySelector('#profileStatus'); status.textContent = 'Đang tải hồ sơ…';
//     const response = await fetch('/api/profile');
//     if (!response.ok) { status.textContent = response.status === 401 ? 'Vui lòng đăng nhập.' : 'Không thể tải hồ sơ.'; return; }
//     const profile = await response.json();
//     modal.querySelector('#profileUsername').value = profile.username || '';
//     modal.querySelector('#profileFullName').value = profile.fullName || '';
//     modal.querySelector('#profileEmail').value = profile.email || '';
//     modal.querySelector('#profilePhone').value = profile.phone || '';
//     modal.querySelector('#profilePhoneRow').style.display = profile.accountType === 'ADMIN' ? 'none' : '';
//     modal.querySelector('.profile-history').style.display = profile.accountType === 'ADMIN' ? 'none' : '';
//     status.textContent = 'Mật khẩu được bảo vệ và không hiển thị.';
//   }
//
//   async function saveProfile(event) {
//     event.preventDefault(); const form = event.currentTarget; const modal = form.closest('.profile-modal');
//     const body = { fullName: modal.querySelector('#profileFullName').value, email: modal.querySelector('#profileEmail').value, phone: modal.querySelector('#profilePhone').value };
//     const response = await fetch('/api/profile', { method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify(body) });
//     modal.querySelector('#profileStatus').textContent = response.ok ? 'Đã cập nhật hồ sơ.' : (response.status === 401 ? 'Phiên đăng nhập đã hết.' : 'Cập nhật thất bại.');
//   }
//
//   async function changePassword(event) {
//     event.preventDefault(); const form = event.currentTarget; const modal = form.closest('.profile-modal');
//     const currentPassword = modal.querySelector('#currentPassword').value, newPassword = modal.querySelector('#newPassword').value, confirmNewPassword = modal.querySelector('#confirmPassword').value;
//     const response = await fetch('/api/profile/password', { method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify({currentPassword,newPassword,confirmNewPassword}) });
//     modal.querySelector('#profileStatus').textContent = response.ok ? 'Đã đổi mật khẩu.' : (response.status === 401 ? 'Mật khẩu hiện tại không đúng.' : 'Không thể đổi mật khẩu.');
//     if (response.ok) form.reset();
//   }
//   // Dark Mode Toggle
//   function initTheme() {
//     // Kiểm tra xem người dùng đã chọn theme chưa
//     const savedTheme = localStorage.getItem("theme");
//
//     // Nếu đã chọn, áp dụng theme đó
//     if (savedTheme) {
//       document.documentElement.setAttribute("data-theme", savedTheme);
//       if (savedTheme === "dark") {
//         document.getElementById("theme-toggle").checked = true;
//       }
//     } else {
//       // Nếu chưa chọn, kiểm tra preference của hệ thống
//       const prefersDarkScheme = window.matchMedia(
//           "(prefers-color-scheme: dark)"
//       );
//       if (prefersDarkScheme.matches) {
//         document.documentElement.setAttribute("data-theme", "dark");
//         document.getElementById("theme-toggle").checked = true;
//         localStorage.setItem("theme", "dark");
//       }
//     }
//   }
//
//   // Thêm event listener cho toggle
//   const themeToggle = document.getElementById("theme-toggle");
//   if (themeToggle) {
//     themeToggle.addEventListener("change", function () {
//       if (this.checked) {
//         document.documentElement.setAttribute("data-theme", "dark");
//         localStorage.setItem("theme", "dark");
//       } else {
//         document.documentElement.setAttribute("data-theme", "light");
//         localStorage.setItem("theme", "light");
//       }
//     });
//   }
//
//   // selectedDate = li.dataset.date;
//   // document.getElementById('booking-date').innerText = li.textContent;
//   // document.getElementById('form-date').value = selectedDate;
//
//   // Khởi tạo theme khi trang được load
//   if (document.getElementById("theme-toggle")) {
//     initTheme();
//   }
//   // Mobile Menu Toggle
//   const mobileMenuBtn = document.querySelector(".mobile-menu-btn");
//   const menu = document.querySelector(".menu");
//
//   if (mobileMenuBtn) {
//     mobileMenuBtn.addEventListener("click", function () {
//       this.classList.toggle("active");
//       menu.classList.toggle("active");
//     });
//   }
//
//   // Testimonial Slider
//   const testimonialSlider = document.querySelector(".testimonial-slider");
//   const testimonialDots = document.querySelector(".testimonial-dots");
//
//   function escapeHtml(value) {
//     const element = document.createElement("div");
//     element.textContent = value == null ? "" : String(value);
//     return element.innerHTML;
//   }
//
//   function truncateText(text, maxLength = 220) {
//   const value = String(text || "").trim();
//
//   if (value.length <= maxLength) {
//     return value;
//   }
//
//   return value.substring(0, maxLength).trimEnd() + "...";
//   }
//
//   if (testimonialSlider && testimonialDots) {
//     try {
//       const response = await fetch("/api/movies/top-revenue");
//       if (!response.ok) throw new Error(`API top-revenue lỗi ${response.status}`);
//       const movies = await response.json();
//       testimonialSlider.innerHTML = movies.map((movie, index) => {
//       const poster = movie.PosterUrl || movie.posterUrl || "/PRO230/470wx700h-mira.jpg";
//       const title = movie.TieuDe || movie.title || `Top ${index + 1}`;
//       const description = truncateText(movie.MieuTa || movie.description || "", 220);
//
//       return `
//         <div class="testimonial-slide${index === 0 ? " active" : ""}">
//           <div class="testimonial-content">
//
//             <div class="testimonial-image">
//               <img
//                 src="${escapeHtml(poster)}"
//                 alt="${escapeHtml(title)}"
//                 loading="lazy"
//                 onerror="this.onerror=null; this.src='/PRO230/470wx700h-mira.jpg';"
//               >
//             </div>
//
//             <p class="testimonial-text">
//               ${escapeHtml(description)}
//             </p>
//
//             <div class="testimonial-author">
//               <h4>${escapeHtml(title)}</h4>
//             </div>
//
//           </div>
//         </div>
//       `;
//     }).join("");
//       testimonialDots.innerHTML = movies.map((_, index) =>
//         `<span class="dot${index === 0 ? " active" : ""}" data-index="${index}"></span>`
//       ).join("");
//     } catch (error) {
//       console.error("Không tải được TOP ĐÁNH GIÁ:", error);
//     }
//   }
//
//   const testimonialSlides = document.querySelectorAll(".testimonial-slide");
//   const dots = document.querySelectorAll(".testimonial-dots .dot");
//   const prevBtn = document.querySelector(".prev-btn");
//   const nextBtn = document.querySelector(".next-btn");
//   let currentSlide = 0;
//
//   function showSlide(n) {
//     if (!testimonialSlides.length) return;
//     testimonialSlides.forEach((slide) => slide.classList.remove("active"));
//     dots.forEach((dot) => dot.classList.remove("active"));
//
//     currentSlide = (n + testimonialSlides.length) % testimonialSlides.length;
//
//     testimonialSlides[currentSlide].classList.add("active");
//     if (dots[currentSlide]) dots[currentSlide].classList.add("active");
//   }
//
//   if (prevBtn && nextBtn) {
//     prevBtn.addEventListener("click", () => showSlide(currentSlide - 1));
//     nextBtn.addEventListener("click", () => showSlide(currentSlide + 1));
//   }
//
//   dots.forEach((dot, index) => {
//     dot.addEventListener("click", () => showSlide(index));
//   });
//
//   // Auto slide testimonials
//   let testimonialInterval;
//
//   function startTestimonialInterval() {
//     testimonialInterval = setInterval(() => {
//       showSlide(currentSlide + 1);
//     }, 4000);
//   }
//
//   if (testimonialSlides.length > 0) {
//     startTestimonialInterval();
//
//     // Pause interval on hover
//     if (testimonialSlider) {
//       testimonialSlider.addEventListener("mouseenter", () => {
//         clearInterval(testimonialInterval);
//       });
//
//       testimonialSlider.addEventListener("mouseleave", () => {
//         startTestimonialInterval();
//       });
//     }
//   }
//
//   // FAQ Accordion
//   const faqItems = document.querySelectorAll(".faq-item");
//
//   faqItems.forEach((item) => {
//     const question = item.querySelector(".faq-question");
//
//     question.addEventListener("click", () => {
//       const isActive = item.classList.contains("active");
//
//       // Close all items
//       faqItems.forEach((faqItem) => {
//         faqItem.classList.remove("active");
//         const toggle = faqItem.querySelector(".faq-toggle i");
//         toggle.className = "fas fa-plus";
//       });
//
//       // Open clicked item if it wasn't active
//       if (!isActive) {
//         item.classList.add("active");
//         const toggle = item.querySelector(".faq-toggle i");
//         toggle.className = "fas fa-minus";
//       }
//     });
//   });
//
//   // Products Page
//   const productsContainer = document.getElementById("productsContainer");
//   const filterBtns = document.querySelectorAll(".filter-btn");
//
//   const products = [];
//   // Product data
//   // const products = [
//   //   {
//   //     id: 1,
//   //     name: "28 NĂM SAU: HẬU TẬN THẾ",
//   //     price: "200.000đ",
//   //     image: "PRO230/Phim/28 Năm Sau Hậu Tận Thế/28NamSauHauTanThe.jpg",
//   //     category: ["DangChieu"],
//   //     description: "Độ tuổi: 18+",
//   //     intro: `Cơn ác mộng chưa kết thúc. Virus trở lại, kéo theo bóng tối bao trùm nước Anh. Một hành trình sinh tử: cậu bé tìm kiếm bác sĩ để cứu mẹ mình, băng qua vùng đất chết chóc đầy xác sống tiến hóa và những kẻ nguy hiểm ẩn sau gương mặt tử tế. Liệu niềm hy vọng cuối cùng có đủ để cứu họ khỏi vực thẳm tuyệt vọng?`,
//   //     features: [
//   //       "Đạo diễn: Danny Boyle",
//   //       "Diễn viên: Aaron Taylor-Johnson, Ralph Fiennes, Jodie Comer, Cillian Murphy",
//   //       "Thể loại: Hồi hộp, Kinh Dị",
//   //       "Khởi chiếu: 20/06/2025",
//   //       "Thời lượng: 114 phút",
//   //       "Ngôn ngữ: Tiếng Anh - Phụ đề Tiếng Việt"
//   //     ],
//   //     meta: {
//   //     },
//   //     nutrition: [
//   //       { videoSrc: "PRO230/Phim/28 Năm Sau Hậu Tận Thế/videoplayback.mp4" },
//   //     ]
//   //   },
//   //   {
//   //     id: 2,
//   //     name: "BÍ KÍP LUYỆN RỒNG",
//   //     price: "200.000đ",
//   //     image: "PRO230/Phim/Bí Kíp Luyện Rồng/BiKipLuyenRong.jpg",
//   //     category: ["DangChieu"],
//   //     description: "Độ tuổi: 16+",
//   //     intro: `Câu chuyện về một chàng trai trẻ với ước mơ trở thành thợ săn rồng, nhưng định mệnh lại đưa đẩy anh đến tình bạn bất ngờ với một chú rồng.`,
//   //     features: [
//   //       "Đạo diễn: Dean DeBlois",
//   //       "Diễn viên: Mason Thames, Nico Parker, Gerard Butler",
//   //       "Thể loại: Hài, Hành Động, Phiêu Lưu, Thần thoại",
//   //       "Khởi chiếu: 13/06/2025",
//   //       "Thời lượng: 126 phút",
//   //       "Ngôn ngữ: Tiếng Anh - Phụ đề Tiếng Việt"
//   //     ],
//   //     meta: {
//   //     },
//   //     nutrition: [
//   //       { videoSrc: "PRO230/Phim/Bí Kíp Luyện Rồng/videoplayback.mp4" },
//   //     ]
//   //   },
//   //   {
//   //     id: 3,
//   //     name: "BỘ 5 SIÊU ĐẲNG CẤP",
//   //     price: "200.000đ",
//   //     image: "PRO230/Phim/BỘ 5 SIÊU ĐẲNG CẤP/Bo5SieuDangCap.jpg",
//   //     category: ["DangChieu"],
//   //     description: "Độ tuổi: 16+",
//   //     intro: `Siêu Hài, Siêu Lòng, Siêu Hài Lòng HI.FIVE – bộ phim bom tấn siêu anh hùng châu Á, pha trộn hành động mãn nhãn và tiếng cười bùng nổ. Năm người bình thường bỗng dưng "trúng số" — bất ngờ sở hữu siêu năng lực bá đạo sau một ca ghép tạng... kỳ quặc! Bị đời đẩy đưa trở thành siêu anh hùng bất đắc dĩ, họ vừa "gánh team" cứu thế giới, phải học cách dùng năng lực đúng lúc để không phá banh mọi thứ xung quanh. Khi định mệnh ép bạn lên level – bạn có dám bung skill tới bến?`,
//   //     features: [
//   //       "Đạo Diễn: Kang Hyung Cheol",
//   //       "Diễn Viên: Yoo Ah In, Ahn Jae Hong, Park Jin Young, Ra Mi Ran",
//   //       "Thể Loại: Hài, Hành Động, Thần thoại",
//   //       "Khởi Chiếu: 13/06/2025",
//   //       "Thời Lượng: 119 phút",
//   //       "Ngôn Ngữ: Tiếng Hàn – Phụ đề Tiếng Việt và Lồng Tiếng"
//   //     ],
//   //     meta: {
//   //     },
//   //     nutrition: [
//   //       { videoSrc: "PRO230/Phim/BỘ 5 SIÊU ĐẲNG CẤP/videolayback.mp4" },
//   //     ]
//   //   },
//   //   {
//   //     id: 4,
//   //     name: "Bóng ma cõi mạng",
//   //     price: "200.000đ",
//   //     image: "PRO230/Phim/Bóng ma cõi mạng/Bongmacoimang.jpg",
//   //     category: ["DangChieu"],
//   //     description: "Độ tuổi: 16+",
//   //     intro: `Trong nỗ lực cứu vãn kênh Youtube tâm huyết, Jyujuring quyết định tổ chức livestream ngay tại một ngôi nhà hoang bí ẩn, nơi mà chưa ai từng dám đặt chân đến. Giây phút cánh cửa mở ra cũng là lúc trò "câu view" hóa thành cơn ác mộng tồi tệ nhất cho những kẻ phạm phải điều cấm kỵ.`,
//   //     features: [
//   //       "Đạo Diễn:   Vince Kim",
//   //       "Diễn Viên: Oh Ha-nee; Go I-gyoung; Joseph Kim",
//   //       "Thể Loại: Kinh Dị",
//   //       "Khởi Chiếu: 20/06/2025",
//   //       "Thời Lượng: 91 phút",
//   //       "Ngôn Ngữ: Tiếng Hàn - Phụ đề tiếng Việt"
//   //     ],
//   //     meta: {
//   //     },
//   //     nutrition: [
//   //       { videoSrc: "PRO230/Phim/Bóng ma cõi mạng/videolayback.mp4" },
//   //     ]
//   //   },
//   //   {
//   //     id: 5,
//   //     name: "DƯỚI ĐÁY HỒ",
//   //     price: "200.000đ",
//   //     image: "PRO230/Phim/Dưới Đáy Hồ/DuoiDayHo.png",
//   //     category: ["DangChieu"],
//   //     description: "Độ tuổi: 18+",
//   //     intro: `Tú liên tục rơi vào vòng xoáy kỳ lạ khi những người cô quen biết dường như đã trở thành một người khác. Tình cờ một thế giới bí ẩn nằm sâu dưới đáy hồ mở ra, nơi bản sao tà ác của con người được hình thành và nuôi dưỡng bởi chấp niệm chưa được hóa giải của chính họ. Bản sao của Tú nổi dậy, khát khao điên cuồng để thay thế cô. Tú sẽ làm gì để chiến thắng bản sao của mình?`,
//   //     features: [
//   //       "Đạo Diễn:  Trần Hữu Tấn",
//   //       "Diễn Viên: Karen Nguyễn, Kay Trần, Thanh Duy, Nguyên Thảo, Lâm Hoàng Oanh, Mạc Trung Kiên, Nguyễn Hữu Tiến,...",
//   //       "Thể Loại: Kinh Dị",
//   //       "Khởi Chiếu: 06/06/2025",
//   //       "Thời Lượng: 98 phút",
//   //       "Ngôn Ngữ: Tiếng Việt - Phụ đề Tiếng Anh"
//   //     ],
//   //     meta: {
//   //     },
//   //     nutrition: [
//   //       { videoSrc: "PRO230/Phim/DƯỚI ĐÁY HỒ/videolayback.mp4" },
//   //     ]
//   //   },
//   //   {
//   //     id: 6,
//   //     name: "NOBITA VÀ CUỘC PHIÊU LƯU VÀO THẾ GIỚI TRONG TRANH",
//   //     price: "200.000đ",
//   //     image: "PRO230/Phim/Doraemon Nobita Và Cuộc Phiêu Lưu Vào Thế Giới Trong Tranh/Doraemon.jpg",
//   //     category: ["KhongGioiHan", "DangChieu"],
//   //     description: "Độ tuổi: Mọi lứa tuổi",
//   //     intro: "Thông qua món bảo bối mới của Doraemon, cả nhóm bạn bước thế giới trong một bức tranh nổi tiếng và bắt gặp cô bạn bí ẩn tên Claire. Với lời mời của Claire, cả nhóm cùng đến thăm vương quốc Artoria, nơi ẩn giấu một viên ngọc quý mang tên Artoria Blue đang ngủ yên. Trên hành trình tìm kiếm viên ngọc, nhóm bạn Doraemon phát hiện một truyền thuyết về sự hủy diệt của thế giới, mà truyền thuyết đó dường như đang sống dậy! Liệu cả nhóm có thể phá hủy lời nguyền này và bảo vệ cả thế giới?",
//   //     features: ["Đạo Diễn: Yukiyo Teramoto",
//   //       "Diễn Viên: Wasabi Mizuta, Megumi Ôhara, Yumi Kakazu, Subaru Kimura, Tomokazu Seki,...",
//   //       "Thể Loại: Hoạt Hình, Phiêu Lưu",
//   //       "Khởi Chiếu: 23/05/2025",
//   //       "Thời Lượng: 105 phút",
//   //       "Ngôn Ngữ:  Tiếng Nhật – phụ đề Tiếng Việt; Lồng tiếng"
//   //     ],
//   //     meta: {
//   //     },
//   //     nutrition: [
//   //       { videoSrc: "PRO230/Phim/NOBITA VÀ CUỘC PHIÊU LƯU VÀO THẾ GIỚI TRONG TRANH/videolayback.mp4" },
//   //     ]
//   //   },
//
//
//   //   {
//   //     id: 7,
//   //     name: "ELIO - CẬU BÉ ĐẾN TỪ TRÁI ĐẤT",
//   //     price: "200.000đ",
//   //     image: "PRO230/Phim/Elio Cậu Bé Đến Từ Trái Đất/Elio.png",
//   //     category: ["DangChieu", "KhongGioiHan"],
//   //     description: "Độ tuổi: Mọi lứa tuổi",
//   //     intro: "Điều gì sẽ xảy ra nếu chính thứ bạn đang tìm kiếm lại tìm đến bạn trước? Trong cuộc phiêu lưu dở khóc dở cười trên màn ảnh rộng của Pixar, Elio – cậu bé mê mẩn người ngoài hành tinh – bất ngờ bị cuốn vào Liên Hiệp Thiên Hà, một vũ trụ liên hành tinh đầy kỳ diệu, nơi quy tụ các loài sinh vật thông minh khắp thiên hà. Trớ trêu thay, Elio lại bị hiểu nhầm là người đứng đầu Trái Đất. Giờ đây, cậu phải vượt qua những rắc rối mang quy mô vũ trụ, kết nối với những người bạn không ngờ tới, và tìm cách biến giấc mơ lớn nhất đời mình thành hiện thực.",
//   //     features: [
//   //       "Đạo Diễn: Adrian Molina, Madeline Sharafian, Domee Shi",
//   //       "Diễn Viên: Yonas Kibreab, Zoe Saldaña, Brad Garrett",
//   //       "Thể Loại: Hoạt Hình, Phiêu Lưu",
//   //       "Khởi Chiếu: 27/06/2025",
//   //       "Thời Lượng: 97 phút",
//   //       "Ngôn Ngữ:  Tiếng Anh với phụ đề tiếng Việt; Lồng tiếng Việt"
//   //     ],
//   //     meta: {
//   //     },
//   //     nutrition: [
//   //       { videoSrc: "PRO230/Phim/ELIO - CẬU BÉ ĐẾN TỪ TRÁI ĐẤT/videolayback.mp4" },
//   //     ]
//   //   },
//
//
//   //   {
//   //     id: 8,
//   //     name: "MA KHÔNG ĐẦU",
//   //     price: "200.000đ",
//   //     image: "PRO230/Phim/Ma không đầu/MaKhongDau.jpg",
//   //     category: ["DangChieu"],
//   //     description: "Độ tuổi: 18+",
//   //     intro: "Hai nhân viên nhà xác Tiến và Thành bất ngờ bị cuốn vào câu chuyện tìm đầu cho ma. Cả hai bất đắc dĩ phải đi phá án, điều tra, đối đầu với nhiều hiện tượng lạ xảy ra xung quanh. Người thường đối diện với cái job quá là thách thức của Ma Không Đầu, liệu họ có chạy kịp KPI tìm lại cái đầu bị mất? Chưa dừng lại ở đó, chính từ câu chuyện của Ma Không Đầu rợn người này lại dẫn đến một bí mật kinh khủng khác, khiến người xem đôi môi chia ly mà cặp chân mày thì skinship…",
//   //     features: [
//   //       "Đạo Diễn:  Bùi Văn Hải",
//   //       "Diễn Viên: Tiến Luật; Ngô Kiến Huy; NSND Hồng Vân; NSƯT Hữu Châu; NSƯT Đại Nghĩa, Thanh Hương, Hoàng Mèo, Nghệ sĩ Phi Phụng, Phan Vũ.",
//   //       "Thể Loại: Hài, Kinh Dị",
//   //       "Khởi Chiếu: 27/06/2025",
//   //       "Thời Lượng: 115 phút",
//   //       "Ngôn Ngữ: Tiếng Việt - Phụ đề Tiếng Anh"
//   //     ],
//   //     meta: {
//   //     },
//   //     nutrition: [
//   //       { videoSrc: "PRO230/Phim/ELIO - MA KHÔNG ĐẦU/videolayback.mp4" },
//   //     ]
//   //   },
//
//
//   //   {
//   //     id: 9,
//   //     name: "ÚT LAN: OÁN LINH GIỮ CỦA",
//   //     price: "200.000đ",
//   //     image: "PRO230/Phim/ÚT LAN/UTLAN.jpg",
//   //     category: ["DangChieu"],
//   //     description: "Độ tuổi: 18+",
//   //     intro: "Sau sự ra đi của cha, Lan (Phương Thanh) về một vùng quê và ở đợ cho nhà ông Danh (Mạc Văn Khoa) - một người đàn ông góa vợ, không con cái. Ngay sau khi bước chân vào căn nhà, Lan phải đối mặt với hàng loạt hiện tượng kỳ dị và những cái chết bí ẩn liên tục xảy ra. Cùng với Sơn (Quốc Trường) - một nhà văn chuyên viết truyện kinh dị, Lan bắt đầu lật mở những bí mật kinh hoàng, khám phá lịch sử đen tối của căn nhà.",
//   //     features: [
//   //       "Đạo Diễn:  Trần Trọng Dần",
//   //       "Diễn Viên: Quốc Trường, Mạc Văn Khoa,...",
//   //       "Thể Loại: Kinh Dị",
//   //       "Khởi Chiếu:  20/06/2025",
//   //       "Thời Lượng: 111 phút",
//   //       "Ngôn Ngữ: Tiếng Việt và phụ đề tiếng Anh"
//   //     ],
//   //     meta: {
//   //     },
//   //     nutrition: [
//   //       { videoSrc: "PRO230/Phim/ÚT LAN/videolayback.mp4" },
//   //     ]
//   //   },
//
//   //   {
//   //     id: 10,
//   //     name: "QUỶ RẠCH MẶT",
//   //     price: "200.000đ",
//   //     image: "PRO230/Phim/QUỶ RẠCH MẶT/QUYRACHMAT.jpg",
//   //     category: ["DangChieu"],
//   //     description: "Độ tuổi: 16+",
//   //     intro: "May quyết định chuyển về căn nhà ngoại ô cùng với bạn trai, Gun. Ở đây, May bất ngờ nhận được tin dữ, mẹ kế của cô, bà Po đã qua đời, bị nghi là sát hại. May dang tay cưu mang người em gái, Noon, thế nhưng nào ngờ cô ã dẫn quỷ về nhà. Liên tục trải qua những cú sốc, May hầu như không còn tin vào chính mình khi thực thể tà ác đang muốn nuốt chửng cô và gia đình. Liệu cái kết nào sẽ giành cho những bi kịch đẫm máu tiếp theo?",
//   //     features: ["Đạo Diễn:  Sueb Boonsong Nakphoo",
//   //       "Diễn Viên: Kwan Usamanee Vaithayanon, Topz Nathanon Narathanyawirun, Tong Archariya Sritha, Yasaka Chaisorn",
//   //       "Thể Loại: Kinh Dị",
//   //       "Khởi Chiếu:  13/06/2025",
//   //       "Thời Lượng: 89phút",
//   //       "Ngôn Ngữ: Tiếng Thái - Phụ đề tiếng Việt"
//   //     ],
//   //     meta: {
//   //     },
//   //     nutrition: [
//   //       { videoSrc: "PRO230/Phim/QUỶ RẠCH MẶT/videolayback.mp4" },
//   //     ]
//   //   },
//
//   //   {
//   //     id: 11,
//   //     name: "TRON: ARES",
//   //     price: "Sắp chiếu",
//   //     image: "PRO230/Phim/TRON ARES/tron_ares.jpg",
//   //     category: ["SapChieu"],
//   //     description: "Độ tuổi: Mọi lứa tuổi",
//   //     intro: " ",
//   //     features: [
//   //       "Đạo Diễn:  Joachim Rønning",
//   //       "Diễn Viên: Gillian Anderson, Jeff Bridges, Jared Leto",
//   //       "Thể Loại: Hành Động, Khoa Học Viễn Tưởng, Phiêu Lưu",
//   //       "Khởi Chiếu:  10/10/2025",
//   //       "Thời Lượng: None",
//   //       "Ngôn Ngữ: Tiếng Anh - Phụ đề Tiếng Việt"
//   //     ],
//   //     meta: {
//   //     },
//   //     nutrition: [
//   //       { videoSrc: "PRO230/Phim/TRON ARES/TRON： ARES trailer -  DKKC： tháng 10.2025.mp4" },
//   //     ]
//   //   },
//
//   //   {
//   //     id: 12,
//   //     name: "PHI VỤ ĐỘNG TRỜI 2",
//   //     price: "200.000đ",
//   //     image: "PRO230/Phim/Phi Vụ Động Trời 2/PhiVuDongTroi2.jpg",
//   //     category: ["DangChieu"],
//   //     description: "Độ tuổi: Mọi lứa tuổi",
//   //     intro: "ZOOTOPIA 2 trở lại sau 9 năm Đu OTP Nick & Judy",
//   //     features: [
//   //       "Đạo Diễn:  Jared Bush, Byron Howard",
//   //       "Diễn Viên: Jason Bateman, Quinta Brunson, Fortune Feimster",
//   //       "Thể Loại: Gia đình, Hành Động, Phiêu Lưu, Thần thoại",
//   //       "Khởi Chiếu:  28/11/2025",
//   //       "Thời Lượng: None",
//   //       "Ngôn Ngữ: None"
//   //     ],
//   //     meta: {
//   //     },
//   //     nutrition: [
//   //       { videoSrc: "PRO230/Phim/Phi Vụ Động Trời 2/PHI VỤ ĐỘNG TRỜI 2 (ZOOTOPIA 2) - Dự kiến khởi chiếu 28.11.2025.mp4" },
//   //     ]
//   //   },
//
//   //   {
//   //     id: 13,
//   //     name: "MƯỢN RƯỢU ĐẨY KÈO",
//   //     price: "200.000đ",
//   //     image: "PRO230/Phim/Mượn Rượu Đẩy Kèo/Muon_Ruou_Day_Keo.jpg",
//   //     category: ["DangChieu"],
//   //     description: "Độ tuổi: 18+",
//   //     intro: " ",
//   //     features: [
//   //       "Đạo Diễn:  Choi Yoon-jin",
//   //       "Diễn Viên: Yoo Hai-jin, Lee Je-hoon, Son Hyun-joo, Choi Young-jun, Byron Mann",
//   //       "Thể Loại: Kịch tính, Tâm Lý",
//   //       "Khởi Chiếu:  27/06/2025",
//   //       "Thời Lượng: 104 phút",
//   //       "Ngôn Ngữ: Tiếng Hàn - Phụ đề tiếng Việt, lồng tiếng Việt"
//   //     ],
//   //     meta: {
//   //     },
//   //     nutrition: [
//   //       { videoSrc: "PRO230/Phim/Mượn Rượu Đẩy Kèo/videoplayback.mp4" },
//   //     ]
//   //   },
//
//   //   {
//   //     id: 14,
//   //     name: "HALABALA: RỪNG MA TẾ XÁC",
//   //     price: "200.000đ",
//   //     image: "PRO230/Phim/Halabala Rừng Ma Tế Xác/Halabala.jpg",
//   //     category: ["DangChieu"],
//   //     description: "Độ tuổi: 18+",
//   //     intro: "Thanh tra Dan – kẻ mang biệt danh rùng rợn “Dan Trăm Xác” – là một cảnh sát liều mạng, nổi tiếng với quá khứ đẫm máu và những phi vụ bất chấp luật lệ. Sau một sai lầm kinh hoàng trong lúc thực hiện nhiệm vụ, Dan bị giáng chức và chuyển công tác về vùng hẻo lánh. Với nổ lực để có cơ hội trở lại Bangkok – anh cần bắt được Tup Ta Fai: tên trùm tội phạm loạn trí vừa trốn khỏi ngục, hiện đang ẩn náu trong khu rừng cấm Halabala. Thế nhưng, Halabala không phải một khu rừng bình thường. Nơi đây bị nguyền rủa bởi truyền thuyết quỷ Bataya và Batow – tộc người ăn thịt từng sống trong rừng sâu và đang nuôi dưỡng con quỷ Bataya bằng hận thù và xác người. Trong cuộc truy đuổi đẫm máu giữa rừng thiêng, Dan không chỉ phải đối đầu với Ta Fai, mà còn bị ám ảnh bởi những tiếng gọi ma quái, những ám ảnh dị dạng và nỗi sợ sâu kín nhất của chính anh. Khi vợ anh – Vi – đang mang thai sắp sinh và lạc giữa rừng, Dan buộc phải chọn: công lý… hay sự an toàn của gia đình mình? Halabala không chỉ là cuộc săn đuổi, mà là hành trình trượt dài vào vực thẳm của tâm trí – nơi ranh giới giữa con người và quỷ dữ trở nên mờ dần...",
//   //     features: [
//   //       "Đạo Diễn:  Eakasit Thairaat",
//   //       "Diễn Viên: Chantavit Dhanasevi, Nuttanicha Dungwattanawanich, Anon Saisangchan, Yasaka Chaisorn",
//   //       "Thể Loại: Kinh dị",
//   //       "Khởi Chiếu:  27/06/2025",
//   //       "Thời Lượng: 90 phút",
//   //       "Ngôn Ngữ: Tiếng Thái - Phụ đề Tiếng Việt và Tiếng Anh"
//   //     ],
//   //     meta: {
//   //     },
//   //     nutrition: [
//   //       { videoSrc: "PRO230/Phim/Halabala Rừng Ma Tế Xác/videoplayback.mp4" },
//   //     ]
//   //   },
//   // ];
//
//
//   // Display products
//   // function displayProducts(items) {
//   //   if (!productsContainer) return;
//
//   //   productsContainer.innerHTML = "";
//
//   //   items.forEach((product) => {
//   //     const productElement = document.createElement("div");
//   //     productElement.classList.add("product-card");
//   //     productElement.setAttribute("data-aos", "fade-up");
//   //     productElement.setAttribute("data-category", product.category.join(" "));
//
//   //     productElement.innerHTML = `
//   //               <div class="product-image">
//   //                   <img src="${product.image}" alt="${product.name}">
//   //               </div>
//   //               <div class="product-info">
//   //                   <h3>${product.name}</h3>
//   //                   <p class="price">${product.price}</p>
//   //                   <p class="description">${product.description}</p>
//   //                   <a href="/ChiTietSanPham.html?movieId=${product.id}" class="btn-secondary">Xem Chi Tiết</a>
//   //               </div>
//   //           `;
//
//   //     productsContainer.appendChild(productElement);
//   //   });
//
//   //   observeVisibleCards();
//   // }
//
//   function displayProducts(items) {
//     const productsContainer = document.getElementById("productsContainer") || document.getElementById("homeProductsGrid");
//     if (!productsContainer) return;
//
//     productsContainer.innerHTML = "";
//
//     items.forEach((product) => {
//       const productElement = document.createElement("div");
//       productElement.classList.add("product-card");
//       productElement.setAttribute("data-aos", "fade-up");
//       productElement.setAttribute("data-category", product.category.join(" "));
//
//       productElement.innerHTML = `
//                 <div class="product-image">
//                     <img src="${product.image}" alt="${product.name}">
//                 </div>
//                 <div class="product-info">
//                     <h3>${product.name}</h3>
//                     <p class="price">${product.price}</p>
//                     <p class="description">${product.description}</p>
//                     <a href="/ChiTietSanPham.html?movieId=${product.id}" class="btn-secondary">Xem Chi Tiết</a>
//                 </div>
//             `;
//
//       productsContainer.appendChild(productElement);
//     });
//
//     observeVisibleCards();
//   }
//
//   async function fetchMovies() {
//     try {
//       const res = await fetch('/api/movies');
//       const list = await res.json();
//
//       const today = new Date();
//       today.setHours(0, 0, 0, 0);
//
//       products.length = 0;
//       list.forEach(m => {
//         const cats = [];
//         if (m.NgayChieu) {
//           // const premiere = new Date(m.NgayChieu);
//           const [dd, mm, yyyy] = m.NgayChieu.split('/');
//           const premiere = new Date(`${yyyy}-${mm}-${dd}`);
//           premiere.setHours(0, 0, 0, 0);
//
//           cats.push(premiere <= today ? 'DangChieu' : 'SapChieu');
//         } else {
//           cats.push('SapChieu');  // hoặc không push gì
//         }
//         if (parseInt(m.DoTuoi, 10) === 0) cats.push('KhongGioiHan');
//
//         products.push({
//           id: m.MovieID,
//           name: m.TieuDe,
//           price: (+m.GiaVe).toLocaleString('vi-VN') + 'đ',
//           image: m.PosterUrl || '/api/placeholder?width=300',
//           description: '<b>Độ tuổi:</b> ' + (m.DoTuoi || '—'),
//           trailerID: m.TrailerID || m.Trailer_ID || m.trailerID || '',
//           features: [
//             `Đạo diễn: ${m.DaoDien}`,
//             `Diễn viên: ${m.DienVien}`,
//             `Thể loại: ${m.TheLoai}`,
//             `Thời lượng: ${m.ThoiLuong} phút`,
//             `Ngôn ngữ: ${m.NgonNgu}`
//           ],
//           category: cats
//         });
//       });
//     } catch (e) {
//       console.error('fetchMovies lỗi:', e);
//     }
//   }
//
//   await fetchMovies();
//   // Search and filter products
//   let activeCategory = "all";
//   let activeGenre = "all";
//   let searchTerm = "";
//
//   function applyMovieFilters() {
//     const query = searchTerm.trim().toLocaleLowerCase("vi");
//     const filtered = products.filter(product => {
//       const categories = Array.isArray(product.category) ? product.category : [product.category];
//       const genreFeature = (product.features || []).find(feature => feature.includes(":") && feature.toLocaleLowerCase("vi").includes("loại")) || "";
//       return (activeCategory === "all" || categories.includes(activeCategory))
//           && (activeGenre === "all" || genreFeature.toLocaleLowerCase("vi").includes(activeGenre.toLocaleLowerCase("vi")))
//           && (!query || String(product.name || "").toLocaleLowerCase("vi").includes(query));
//     });
//     displayProducts(filtered);
//   }
//
//   const searchMovieInput = document.getElementById("searchMovieInput");
//   const genreSelect = document.getElementById("genreSelect");
//   if (searchMovieInput) {
//     searchMovieInput.addEventListener("input", event => {
//       searchTerm = event.target.value;
//       applyMovieFilters();
//     });
//   }
//   if (genreSelect) {
//     const genres = new Set();
//     products.forEach(product => {
//       const feature = (product.features || []).find(item => item.includes(":") && item.toLocaleLowerCase("vi").includes("loại"));
//       if (feature) feature.substring(feature.indexOf(":") + 1).split(",").forEach(value => { if (value.trim()) genres.add(value.trim()); });
//     });
//     [...genres].sort((a, b) => a.localeCompare(b, "vi")).forEach(genre => {
//       const option = document.createElement("option");
//       option.value = genre;
//       option.textContent = genre;
//       genreSelect.appendChild(option);
//     });
//     genreSelect.addEventListener("change", event => {
//       activeGenre = event.target.value;
//       applyMovieFilters();
//     });
//   }
//   applyMovieFilters();
//   if (filterBtns.length > 0) {
//     filterBtns.forEach((btn) => {
//       btn.addEventListener("click", () => {
//         filterBtns.forEach((b) => b.classList.remove("active"));
//         btn.classList.add("active");
//
//         const filter = btn.getAttribute("data-filter");
//
//         activeCategory = filter;
//         applyMovieFilters();
//         if (false) {
//           displayProducts(products);
//         } else if (false) {
//
//           const filtered = products         // ← 1) phải dùng mảng gốc
//               .filter(p => {
//                 const cats = Array.isArray(p.category) ? p.category : [p.category];
//                 return cats.includes(filter);  // currentFilter lấy từ UI
//               });
//           displayProducts(filtered);
//         }
//       });
//     });
//
//   }
//
//   // Product Detail Page
//   const productDetail = document.getElementById("productDetail");
//   const productDescription = document.getElementById("productDescription");
//   const productNutrition = document.getElementById("productNutrition");
//   const relatedProducts = document.getElementById("relatedMoviesGrid");
//
//   if (productDetail && productDescription && productNutrition && relatedProducts) {
//     /* 1. Lấy ID từ URL */
//     const params = new URLSearchParams(window.location.search);
//     const productId = Number(params.get("movieId") || params.get("id"));
//     /* 2. Tìm sản phẩm */
//     currentMovie = products.find(p => p.id === productId);
//     const product = currentMovie;
//
//     if (!product) {
//         /* --- Không tìm thấy --- */
//         productDetail.innerHTML = `
//             <div class="product-not-found">
//                 <h2>Không tìm thấy Video</h2>
//                 <p>Phim bạn đang tìm không tồn tại hoặc đã bị xoá.</p>
//                 <a href="/ChiTietSanPham.html" class="btn">Quay lại</a>
//             </div>`;
//
//         productDescription.style.display = "none";
//         productNutrition.style.display = "none";
//         document.querySelector(".related-products").style.display = "none";
//         return;
//     }
//
//     /* 3. Title & breadcrumb */
//     document.title = `${currentMovie.name} - EVL`;
//     const productName = document.getElementById("productName");
//     if (productName) productName.textContent = currentMovie.name;
//
//     /* 4. Render phần chi tiết */
//     productDetail.innerHTML = `
//     <div class="product-detail-image">
//       <img src="${currentMovie.image}" alt="${currentMovie.name}">
//     </div>
//     <div class="product-detail-info">
//       <h1>${currentMovie.name}</h1>
//       <p class="product-detail-price">${currentMovie.price}</p>
//
//       <div class="product-detail-desc">
//         <p>${currentMovie.description}</p>
//         <ul>${(currentMovie.features || []).filter(f => !!f).map(f => `<li>${f}</li>`).join('')}</ul>
//       </div>
//
//       <div class="product-detail-meta">
//         ${Object.entries(currentMovie.meta || {}).map(([k, v]) => `
//             <div class="meta-item">
//               <span class="meta-label">${k}:</span>
//               <span>${v}</span>
//             </div>`
//     ).join("")}
//       </div>
//
//       <div class="contact-buttons">
//         <a href="tel:0911404053" class="btn-phone">
//           <i class="fas fa-phone-alt"></i> Liên hệ: 0911404053
//         </a>
//
//         <a href="https://zalo.me/0911404053" class="btn-zalo" target="_blank">
//           <i class="fas fa-comment"></i> Zalo
//         </a>
//
//         <button id="bookOnlineBtn" class="btn-pay">Đặt vé</button>
//       </div>
//     </div>
//   `;
//     attachBookingEvents();
//
//     /* 6. Trailer video */
//       const trailerUrl = (product.trailerID || product.TrailerID || product.trailerUrl || "").trim();
//       const youtubeEmbedUrl = getYouTubeEmbedUrl(trailerUrl);
//
//       if (youtubeEmbedUrl) {
//           productNutrition.innerHTML = `
//               <h2>Trailer</h2>
//               <div class="video-container">
//                   <iframe width="100%" height="480" src="${youtubeEmbedUrl}"
//                       title="Trailer" frameborder="0"
//                       allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
//                       allowfullscreen></iframe>
//               </div>
//           `;
//       } else if (trailerUrl !== "") {
//           productNutrition.innerHTML = `
//               <h2>Trailer</h2>
//               <div class="video-container">
//                   <video controls playsinline preload="metadata" width="100%" height="auto">
//                       <source src="${trailerUrl}" type="video/mp4">
//                       Trình duyệt của bạn không hỗ trợ video.
//                   </video>
//               </div>
//           `;
//       } else {
//           productNutrition.innerHTML = `
//               <h2>Trailer</h2>
//               <p class="no-trailer">Trailer hiện chưa khả dụng.</p>
//           `;
//       }
//
//     /* 7. Sản phẩm liên quan (theo thể loại - lấy từ backend) */
//     loadRelatedMovies(currentMovie.id);
//   }
// });
//
// /* Nhận diện link YouTube (watch?v=, youtu.be/, /embed/, /shorts/) và trả về
//    URL dạng nhúng (embed). Trả về null nếu không phải link YouTube (vd: file .mp4 trực tiếp). */
// function getYouTubeEmbedUrl(url) {
//   if (!url) return null;
//   const patterns = [
//     /(?:youtube\.com\/watch\?v=)([\w-]{11})/,
//     /(?:youtu\.be\/)([\w-]{11})/,
//     /(?:youtube\.com\/embed\/)([\w-]{11})/,
//     /(?:youtube\.com\/shorts\/)([\w-]{11})/
//   ];
//   for (const pattern of patterns) {
//     const match = url.match(pattern);
//     if (match) return `https://www.youtube.com/embed/${match[1]}`;
//   }
//   return null;
// }
//
// /* Tải & render danh sách phim liên quan (cùng thể loại) từ API backend */
// async function loadRelatedMovies(movieId) {
//   const relatedProducts = document.getElementById("relatedMoviesGrid");
//   if (!relatedProducts || !movieId) return;
//
//   try {
//     const res = await fetch(`/api/movies/${movieId}/related`);
//     if (!res.ok) throw new Error("Related API lỗi " + res.status);
//     const related = await res.json();
//     console.log("Phim liên quan:", related);
//
//     relatedProducts.innerHTML = "";
//
//     if (!Array.isArray(related) || related.length === 0) {
//       relatedProducts.innerHTML = `<p class="related-loading">Không có phim liên quan.</p>`;
//       return;
//     }
//
//     related.forEach(rp => {
//       const id = rp.MovieID ?? rp.movieId;
//       const name = rp.TieuDe ?? rp.title ?? "";
//       const price = rp.GiaVe != null ? Number(rp.GiaVe).toLocaleString("vi-VN") + "đ" : "";
//       const image = rp.PosterUrl || rp.posterUrl || "/api/placeholder?width=300";
//
//       const card = document.createElement("div");
//       card.classList.add("product-card");
//       card.innerHTML = `
//       <div class="product-image">
//         <img src="${image}" alt="${name}">
//       </div>
//       <div class="product-info">
//         <h3>${name}</h3>
//         <p class="price">${price}</p>
//         <a href="/ChiTietSanPham.html?movieId=${id}" class="btn-secondary">Xem Chi Tiết</a>
//       </div>`;
//       relatedProducts.appendChild(card);
//     });
//
//     // Các card vừa thêm vào cần được observer "bắt" thì mới được gắn
//     // class "visible" (CSS mặc định opacity:0), nếu không chúng sẽ
//     // tồn tại trong DOM nhưng luôn vô hình.
//     observeVisibleCards();
//   } catch (e) {
//     console.error("loadRelatedMovies lỗi:", e);
//     relatedProducts.innerHTML = `<p class="related-loading">Không tải được phim liên quan.</p>`;
//   }
// }
//
//
// //thong tin san pham noi bat
// document.addEventListener('DOMContentLoaded', function () {
//   const options = { threshold: 0.1 };
//   const callback = (entries, observer) => {
//     entries.forEach(entry => {
//       if (entry.isIntersecting) {
//         entry.target.classList.add('animate');
//         observer.unobserve(entry.target);
//       }
//     });
//   };
//   const observer = new IntersectionObserver(callback, options);
//   const textEl = document.querySelector('.SanPhamNoiBat-text');
//   if (textEl) observer.observe(textEl);
//
//   const imgEl = document.querySelector('.SanPhamNoiBat-image');
//   if (imgEl) observer.observe(imgEl);
// });
//
// // fade hien thi san pham
// let cardObserver = null;
//
// function initCardObserver() {
//   if (cardObserver) return cardObserver;     // đã tạo thì dùng lại
//   cardObserver = new IntersectionObserver((entries, obs) => {
//     entries.forEach(entry => {
//       if (entry.isIntersecting) {
//         // Tính thứ tự card trong DOM
//         const idx = [...document.querySelectorAll('.product-card')].indexOf(entry.target);
//         entry.target.style.transitionDelay = `${idx * 0.05}s`;
//         entry.target.classList.add('visible');
//         obs.unobserve(entry.target);         // bỏ quan sát
//       }
//     });
//   }, { threshold: 0.05 });
//   return cardObserver;
// }
//
// /* =========  OBSERVER CHO CÁC CARD MỚI ========= */
// function observeVisibleCards() {
//   const obs = initCardObserver();
//   document.querySelectorAll('.product-card').forEach(card => {
//     if (!card.classList.contains('visible')) obs.observe(card);
//   });
// }
//
// /* ========= HOME PAGE ========= */
// document.addEventListener('DOMContentLoaded', () => {
//   // Nếu trang hiện tại có featured-products (home) thì run ngay
//   if (document.querySelector('.featured-products')) {
//     observeVisibleCards();
//   }
// });
//
//
// /*Trang quản lý*/
// const adminBtn = document.getElementById('adminBtn');
// const adminModal = document.getElementById('adminModal');
// if (adminBtn && adminModal) {
//   const closeAdmin = document.querySelector('.close-admin');
//   const exitBtn = document.getElementById('adminExitBtn');
//   const loginBtn = document.getElementById('adminLoginBtn');
//   const codeInput = document.getElementById('adminCodeInput');
//
//   // Mở modal khi click nút Quản lý
//   adminBtn.addEventListener('click', () => {
//     adminModal.classList.add('show');
//     codeInput.value = '';
//   });
//
//   // Đóng modal
//   closeAdmin.addEventListener('click', () => adminModal.style.display = 'none');
//   exitBtn.addEventListener('click', () => adminModal.style.display = 'none');
//   window.addEventListener('click', e => {
//     if (e.target === adminModal) adminModal.style.display = 'none';
//   });
//
//   // Xử lý Đăng nhập
//   loginBtn.addEventListener('click', () => {
//     const code = codeInput.value.trim();
//     if (!code) {
//       return alert('Thông tin mã quản lý không được để trống!');
//     }
//     if (code !== 'EVL123') {  // thay 'ADMIN123' bằng mã thật của bạn
//       return alert('Mã của bạn không hợp lệ');
//     }
//     // thành công → điều hướng
//     window.location.href = '/Admin/QuanLyPhim.html';
//   });
// }
//
// //Kết nối dữ liệu
// // document.addEventListener('DOMContentLoaded', () => {
// //   const bookBtn = document.getElementById('bookOnlineBtn');
// //   if (!bookBtn) return;
// //   const modal = document.getElementById('bookingModal');
// //   const closeBtn = document.getElementById('bookingClose');
// //   const qtyInput = document.getElementById('so_luong');
// //   qtyInput.value = 0;
//
// //   function pickFeature(label) {
// //     const line = (currentMovie.features || []).find(f => f.toLowerCase().startsWith(label.toLowerCase()));
// //     return line ? line.split(':').slice(1).join(':').trim() : '—';
// //   }
//
// //   // 1) Khi click "Đặt vé" → load showtimes rồi show modal
// //   bookBtn.addEventListener('click', async () => {
// //     const movieId = new URLSearchParams(window.location.search).get('movieId');
// //     const allShows = await fetch(`/api/showtimes?movieId=${movieId}`).then(r => r.json());
// //     const shows = Array.isArray(allShows) ? allShows : Array.isArray(allShows.data) ? allShows.data : Object.values(allShows || {});
// //     initDateTabs(shows, movieId);
// //     if (!movieId) return alert('Không tìm thấy movieId');
// //     await loadShowtimes(movieId);
// //     modal.style.display = 'flex';
// //     const { Thể_loại = '—', Ngôn_ngữ = '—' } = currentMovie.features || {};
// //     document.getElementById('booking-form').style.display = 'block';
// //     document.getElementById('qrContainer').style.display = 'none';
// //     document.getElementById('modalPoster').src = currentMovie.image;
// //     document.getElementById('modalTitle').textContent = currentMovie.name;
// //     document.getElementById('modalGenre').textContent = pickFeature('Thể Loại');
// //     document.getElementById('modalLang').textContent = pickFeature('Ngôn Ngữ');
// //     modal.style.display = 'flex';
// //   });
//
// //   // 2) Đóng modal
// //   closeBtn.addEventListener('click', () => {
// //     modal.style.display = 'none';
// //   });
//
// //   // 3) Xác nhận thanh toán → gọi API book.php
// //   const payBtn = document.getElementById('confirmBooking');
// //   payBtn.addEventListener('click', () => {
// //     // Chỉ requestSubmit khi thật sự click nút trong modal
// //     document.getElementById('booking-form').requestSubmit();
// //   });
// //   if (!payBtn) console.error('Không tìm thấy nút confirmBooking');
//
// //   // Hàm tạo QR: dùng QRCode.js (include thư viện vào <head>)
// //   function generateQRCode(text) {
// //     const container = document.getElementById('qrContainer');
// //     container.innerHTML = '';
// //     new QRCode(container, {
// //       text: text,
// //       width: 200,
// //       height: 200
// //     });
// //   }
// // });
//
// // document.getElementById('booking-form').addEventListener('submit', async e => {
// //   e.preventDefault();  // chặn reload
//
// //   const showtimeId = document.getElementById('showtime_id').value;
// //   const seats = document.getElementById('ghe_ngoi').value;
// //   const qty = Number(document.getElementById('so_luong').value);
//
// //   if (!seats) {
// //     return alert('Bạn chưa chọn ghế');
// //   }
//
// //   try {
// //     const res = await fetch('api/book.php', {
// //       method: 'POST',
// //       headers: { 'Content-Type': 'application/json' },
// //       body: JSON.stringify({ showtime_id: showtimeId, seats, qty })
// //     });
// //     const data = await res.json();
// //     if (!res.ok) throw new Error(data.error || 'Đặt vé thất bại');
//
// //     // ẩn form, show QR
// //     document.getElementById('booking-form').style.display = 'none';
// //     const qrWrap = document.getElementById('qrContainer');
// //     qrWrap.style.display = 'flex';
// //     qrWrap.innerHTML = '';
// //     new QRCode(qrWrap, {
// //       text: JSON.stringify({
// //         bookingId: data.bookingId,
// //         seats,
// //         qty
// //       }),
// //       width: 200,
// //       height: 200
// //     });
//
// //   } catch (err) {
// //     alert(err.message);
// //   }
//
// const form = document.getElementById('booking-form');
// if (form) {
//   // document.getElementById('booking-form').addEventListener('submit', async e => {
//   form.addEventListener('submit', async e => {
//     e.preventDefault();
//     // 1) Lấy dữ liệu
//     const showtimeId = document.getElementById('showtime_id').value;
//     const seatStr = document.getElementById('ghe_ngoi').value.trim();
//     const customer = document.getElementById('customer').value.trim();
//     const email = document.getElementById('email').value.trim();
//     const phone = document.getElementById('phone').value.trim();
//     if (!seatStr) {
//       alert('Vui lòng chọn ghế');
//       return;
//     }
//     const seats = seatStr.split(',');
//     if (!customer) {
//       alert('Vui lòng nhập họ và tên');
//       return;
//     }
//     if (!phone) {
//       alert('Vui lòng nhập số điện thoại'); return;
//     }
//     // if (!email) {
//     //   alert('Vui lòng nhập email');
//     //   return;
//     // }
//     // (tuỳ chọn) kiểm tra format email
//     const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     if (email && !emailPattern.test(email)) {
//       alert('Email không hợp lệ');
//       return;
//     }
//
//     const phonePattern = /^0\d{9}$/;
//     if (!phonePattern.test(phone)) {
//       alert('Số điện thoại không hợp lệ'); return;
//     }
//
//     // 2) Gửi JSON đúng key mà BookingController đọc (showtimeId, seats, customer, phone, email)
//     try {
//       const res = await fetch('/api/bookings', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ showtimeId: Number(showtimeId), seats, customer, phone, email })
//       });
//
//       let data;
//       try {
//         data = await res.json();
//       } catch {
//         return alert('Lỗi dữ liệu từ server, thử lại sau.');
//       }
//
//       if (!res.ok || !data.ok) {
//         if (data.conflictSeats) {
//           return alert('Đặt vé thất bại: ' + data.conflictSeats.join(', ') + ' vừa bị người khác đặt trước.');
//         }
//         return alert('Đặt vé thất bại: ' + (data.error || 'Không rõ lỗi'));
//       }
//
//       // thành công
//       sessionStorage.setItem('email', email);
//       sessionStorage.setItem('justBooked', '1');
//       sessionStorage.setItem('phone', phone);
//       alert('Đặt vé thành công! Mã Booking = ' + data.bookingId);
//       window.open(`/HoaDon.html?bookingId=${data.bookingId}`, '_blank');
//       document.getElementById('booking-form').reset();
//       window.location.href = '/History/LichSuDatVeNguoiDung.html';
//
//     } catch (err) {
//       console.error('Lỗi mạng hoặc khác:', err);
//       alert('Có lỗi xảy ra, vui lòng thử lại.');
//     }
//   });
// }
//
// /* ===== 1) Khi đã chọn giờ chiếu ===== */
// async function loadSeatMap(showtimeId) {
//   // 1. Lấy mảng ghế đã bán dạng ["A1","A2",...]
//   const booked = await fetch(`/api/bookings?showtimeId=${showtimeId}`).then(r => r.json());
//
//   // 2. Cấu hình sơ đồ (ví dụ 8 hàng x 12 cột)
//   const rows = 'ABCDEFGH'.split('');
//   const cols = 9;
//   const seatMapEl = document.getElementById('seat-map');
//   seatMapEl.style.display = 'grid';
//   seatMapEl.style.gridTemplateColumns = `repeat(${cols}, 32px)`;
//   seatMapEl.innerHTML = '';             // clear cũ
//
//   rows.forEach(r => {
//     for (let c = 1; c <= cols; c++) {
//       const id = `${r}${c}`;
//       const btn = document.createElement('div');
//       btn.textContent = c;
//       btn.dataset.seatId = id;
//       btn.className = 'seat ' + (booked.includes(id) ? 'booked' : 'free');
//       // --- thêm sự kiện chọn ghế ---
//       btn.addEventListener('click', () => {
//         if (btn.classList.contains('booked')) return;      // không chọn ghế đã bán
//         btn.classList.toggle('selected');                   // bật/tắt chọn
//         // cập nhật input #ghe_ngoi
//         const selected = Array.from(
//             document.querySelectorAll('.seat.selected')
//         ).map(x => x.dataset.seatId);
//         // document.getElementById('selectedSeats').value = selected.join(',');
//         document.getElementById('ghe_ngoi').value = selected.join(',');
//         updateSelectedSeats();
//       });
//       seatMapEl.appendChild(btn);
//     }
//   });
//
// }
//
// /* ===== 2) Click chọn ===== */
// // document.getElementById('seat-map').addEventListener('click', e => {
// //   const seat = e.target.closest('.seat');
// //   if (!seat || seat.classList.contains('booked')) return;
//
// //   seat.classList.toggle('selected');
// //   updateSelectedSeats();
// // });
//
// function updateSelectedSeats() {
//   const sels = Array.from(document.querySelectorAll('#seat-map .selected')).map(s => s.dataset.seatId);
//   document.getElementById('ghe_ngoi').value = sels.join(',');
//   document.getElementById('so_luong').value = sels.length;
//   const price = Number(window.currentMovie?.GiaVe) || TICKET_PRICE;
//   const total = sels.length * price;
//   document.getElementById('total_price').textContent = total.toLocaleString('vi-VN') + ' đ';
// }
//
// async function loadMovieDetails(movieId) {
//   const res = await fetch(`/api/movies?movieId=${movieId}`);
//   if (!res.ok) throw new Error('Movies API lỗi ' + res.status);
//   const movie = await res.json();
//   window.currentMovie = movie;
//
//   // Gán mô tả
//   document.getElementById('productDescription').innerText = movie.MieuTa;
//
//   // Gán trailer & poster
//   const vid = document.getElementById('trailer');
//   if (vid) {
//     vid.src = movie.TrailerID || '/api/placeholder?width=1200&height=800';
//     // vid.poster = movie.PosterUrl || '/api/placeholder?width=1200&height=800';
//   }
// }
//
// // document.addEventListener('DOMContentLoaded', () => {
// //   if (!document.getElementById('trailer')) return;  // chỉ chạy trên trang detail
// //   const movieId = new URLSearchParams(location.search).get('movieId');
// //   loadMovieDetails(movieId);
// // });
//
// function attachBookingEvents() {
//   const bookBtn = document.getElementById('bookOnlineBtn');
//   if (!bookBtn) return;
//
//   const modal = document.getElementById('bookingModal');
//   const closeBtn = document.getElementById('bookingClose');
//   const qtyInput = document.getElementById('so_luong');
//
//   if (qtyInput) {
//     qtyInput.value = 0;
//   }
//
//   // Hàm tách dòng đặc tính
//   function pickFeature(label) {
//     const line = (currentMovie.features || []).find(f =>
//         f.toLowerCase().startsWith(label.toLowerCase()));
//     return line ? line.split(':').slice(1).join(':').trim() : '—';
//   }
//
//   // 1) Khi click "Đặt vé"
//   bookBtn.addEventListener('click', async () => {
//     const movieId = new URLSearchParams(location.search).get('movieId');
//     if (!movieId) return alert('Không tìm thấy movieId');
//
//     // Lấy tất cả suất chiếu
//     const shows = await fetch(`/api/showtimes?movieId=${movieId}`)
//         .then(r => r.json());
//
//     if (typeof initDateTabs === 'function') initDateTabs(shows, movieId);
//     if (typeof loadShowtimes === 'function') await loadShowtimes(movieId);
//
//     // Đổ thông tin phim vào modal (nếu modal tồn tại)
//     const modalPoster = document.getElementById('modalPoster');
//     const modalTitle = document.getElementById('modalTitle');
//     const poster = currentMovie.PosterUrl || currentMovie.image || '/api/placeholder';
//     const title = currentMovie.TieuDe || currentMovie.name || '';
//
//     if (modalPoster) modalPoster.src = poster;
//     if (modalTitle) modalTitle.textContent = title;
//
//     const modalGenre = document.getElementById('modalGenre');
//     if (modalGenre) modalGenre.textContent = pickFeature('Thể Loại');
//
//     const modalLang = document.getElementById('modalLang');
//     if (modalLang) modalLang.textContent = pickFeature('Ngôn Ngữ');
//
//     // Hiển thị modal
//     if (modal) modal.style.display = 'flex';
//     const bookingForm = document.getElementById('booking-form');
//     if (bookingForm) bookingForm.style.display = 'block';
//     const qrContainer = document.getElementById('qrContainer');
//     if (qrContainer) qrContainer.style.display = 'none';
//   });
//
//   // 2) Đóng modal (Kiểm tra tồn tại trước khi gán sự kiện)
//   if (closeBtn && modal) {
//     closeBtn.addEventListener('click', () => modal.style.display = 'none');
//   }
//
//   // 3) Xác nhận thanh toán (Kiểm tra tồn tại trước khi gán sự kiện)
//   const confirmBookingBtn = document.getElementById('confirmBooking');
//   if (confirmBookingBtn) {
//     confirmBookingBtn.addEventListener('click', () => {
//       const bookingForm = document.getElementById('booking-form');
//       if (bookingForm) bookingForm.requestSubmit();
//     });
//   }
// }
//
// document.addEventListener('DOMContentLoaded', () => {
//   const movieId = new URLSearchParams(location.search).get('movieId');
//   if (movieId) loadMovieDetails(movieId);
// });


const TICKET_PRICE = 200000;
const movieId = new URLSearchParams(window.location.search).get('movieId') || '';
let selectedDate = '';
let selectedShowtimeId = null;
let selectedSeats = [];


let currentMovie = null;
async function openBookingModal(movieId) {
  if (!movieId) return;
  currentMovie = movieId;
  // 1) Hiện popup
  document.getElementById('bookingModal').style.display = 'flex';
  // 2) Load tab ngày/giờ/ghế
  // loadDateTabs(movieId);
  // loadShowtimes(movieId);
  const shows = await fetch(`/api/showtimes?movieId=${movieId}`).then(r => r.json());
  // 3) Khởi tạo các tab ngày
  initDateTabs(shows, movieId);  // gọi đúng hàm initDateTabs :contentReference[oaicite:0]{index=0}L9-L17
  // 4) Load giờ chiếu của ngày đầu tiên
  await loadShowtimes(movieId, shows[0].date);
}
document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const movieId = params.get('movieId');
  const btn = document.getElementById('bookOnlineBtn');
  if (btn) {
    btn.addEventListener('click', () => openBookingModal(movieId));
  }
});
const closeBtn = document.getElementById('bookingClose');
if (closeBtn) {
  closeBtn.addEventListener('click', () => {
    document.getElementById('bookingModal').style.display = 'none';
  });
}

function initDateTabs(showtimes = [], movieId) {
  if (!showtimes.length) {
    document.querySelector('.date-tabs').innerHTML = '<li>Chưa có lịch</li>';
    return;
  }
  const tabsEl = document.querySelector('.date-tabs');
  const raw = showtimes.map(s => {
    // const dt = typeof s === 'string' ? s : (s.NgayChieu || s.dt || s.ThoiGianBatDau || '');
    const dt = typeof s === 'string' ? s : (s.date || s.startTime || s.NgayChieu || s.dt || s.ThoiGianBatDau || '');
    return dt.substr(0, 10);
  });

  // const dates = [...new Set(showtimes.map(s => s.substr(0, 10)))];
  const dates = [...new Set(raw)];
  tabsEl.innerHTML = dates.map((d, i) =>
      `<li data-date="${d}"${i === 0 ? ' class="active"' : ''}>${d.split('-').reverse().join('/')}</li>`

  ).join('');
  selectedDate = dates[0];
  document.getElementById('booking-date').innerText = dates[0].split('-').reverse().join('/');
  document.getElementById('form-date').value = selectedDate;
  tabsEl.querySelectorAll('li').forEach(li =>
      li.addEventListener('click', () => {
        document.querySelector('.date-tabs .active').classList.remove('active');
        li.classList.add('active');
        document.getElementById('booking-date').innerText = li.textContent;
        document.getElementById('form-date').value = li.dataset.date;
        loadShowtimes(movieId, li.dataset.date);
      })
  );
}

async function loadShowtimes(movieId, date) {
  console.log('▶ Enter loadShowtimes:', { movieId, date });
  const cont = document.getElementById('showtimes-container');
  console.log('▶ showtimes-container:', cont);
  // 1) Bảo vệ nếu không có movieId
  if (!movieId) {
    console.warn('loadShowtimes: thiếu movieId');
    return;
  }
  // 2) Lấy date mặc định từ tab active nếu chưa truyền
  if (!date) {
    // const tab = document.querySelector('.date-tabs li.active');
    // date = tab?.dataset.date;
    date = document.querySelector('.date-tabs li.active')?.dataset.date;
    if (!date) {
      console.warn('loadShowtimes: thiếu date');
      return;
    }
  }

  try {
    const res = await fetch(`/api/showtimes?movieId=${movieId}&date=${date}`);
    if (!res.ok) throw new Error('API showtimes lỗi ' + res.status);
    const shows = await res.json();
    console.log('▶ shows[0] =', shows[0]);
    if (!shows.length) throw new Error('Lỗi! Chưa có suất nào cho ngày này');

    const cont = document.getElementById('showtimes-container');
    console.log('showtimes-container:', cont);

    cont.innerHTML = shows.map(st => {
      const raw = st.time || '';              // ← dùng đúng khóa giờ
      const hhmm = (raw.match(/\d{2}:\d{2}/) || ['–:–'])[0];
      return `<button type="button" class="showtime-btn" data-id="${st.ShowTimeID}" data-time="${hhmm}"> ${hhmm}</button>`;
    }).join('');

    // cont.innerHTML = shows.map(st => {
    //   // 1) Lấy chuỗi giờ gốc
    //   let iso = st.startTime || st.ThoiGianBatDau || '';

    //   // 2) Rút ra HH:mm (khớp 00-59:00-59)
    //   const m = iso.match(/\d{2}:\d{2}/);          // "08:00:00.000" → ["08:00"]
    //   const hour = m ? m[0] : '–:–';

    //   return `<button type="button"
    //               class="showtime-btn"
    //               data-id="${st.ShowTimeID}"
    //               data-time="${hour}">
    //         ${hour}
    //       </button>`;
    // }).join('');

    //     cont.innerHTML = shows.map(st => {
    //       let iso = st.startTime || st.ThoiGianBatDau || '';
    //       if (iso && !/[T\-]/.test(iso) && /^\d{2}:\d{2}(:\d{2})?$/.test(iso)) {
    //   // API trả chỉ giờ → ghép thêm ngày đã chọn
    //   iso = `${date}T${iso}`;
    // } else if (iso.includes(' ')) {
    //   iso = iso.replace(' ', 'T');
    // }
    //       // if (iso && iso.includes(' ')) iso = iso.replace(' ', 'T');
    //       const d = new Date(iso);
    //       // const hour = new Date(iso).toLocaleTimeString('vi-VN', {
    //       const hour = isNaN(d) ? '–:–' : d.toLocaleTimeString('vi-VN', {
    //         hour: '2-digit',
    //         minute: '2-digit',
    //         hour12: false          // 24 giờ: 07:30, 22:15…
    //       });

    //       return `<button type="button" class="showtime-btn" data-id="${st.ShowTimeID}"> ${hour} </button>`;
    //     }).join('');

    // cont.innerHTML = shows.map(s =>
    //   `<button type="button" class="showtime-btn" data-id="${s.ShowTimeID}">
    //      ${new Date(s.ThoiGianBatDau)
    //     .toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
    //    </button>`
    // ).join('');

    // document.querySelectorAll('.showtime-btn').forEach(btn => {
    //   btn.addEventListener('click', () => {
    //     // highlight
    //     document.querySelectorAll('.showtime-btn.active')
    //       .forEach(b => b.classList.remove('active'));
    //     btn.classList.add('active');
    //     // lưu lại ID và push vào form
    //     selectedShowtimeId = btn.dataset.id;
    //     document.getElementById('form-showtime-id').value = selectedShowtimeId;
    //   });
    // });

    initShowtimeButtons();
    // cont.firstElementChild?.click();
    document.querySelector('#showtimes-container .showtime-btn')?.click();
  } catch (err) {
    console.error('loadShowtimes error:', err);
    alert('Không tải được suất chiếu, vui lòng thử lại sau.');
  }
}

// function initShowtimeButtons() {
//   document.querySelectorAll('.showtime-btn').forEach(btn => {
//     btn.addEventListener('click', () => {
//       document.querySelectorAll('.showtime-btn').forEach(b => b.classList.remove('selected'));
//       document.getElementById('form-date').value = document.querySelector('.date-tabs li.active').dataset.date;
//       btn.classList.add('selected');
//       document.getElementById('showtime_id').value = btn.dataset.id;
//       // document.getElementById('booking-time').innerText = btn.textContent;
//       document.getElementById('booking-time').textContent = btn.textContent.trim();
//       loadSeatMap(btn.dataset.id);
//     });
//   });
// }

function initShowtimeButtons() {
  document.querySelectorAll('.showtime-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      // 1) In log để kiểm tra sự kiện có chạy không
      console.log('▶ Chọn giờ: ', btn.textContent.trim());
      // 2) Cập nhật text xuống thẻ <span id="booking-time">
      const timeEl = document.getElementById('booking-time');
      console.log('   → trước:', timeEl.textContent);
      timeEl.textContent = btn.textContent.trim();
      console.log('   → sau:', timeEl.textContent);
      // 3) Highlight nút vừa chọn
      document.querySelectorAll('.showtime-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      // 4) Lưu showtime_id và load sơ đồ ghế
      document.getElementById('showtime_id').value = btn.dataset.id;
      loadSeatMap(btn.dataset.id);
    });
  });
}

// function loadSeatMap(id) {
//   fetch(`/api/get_booked_seats?showtime_id=${id}`)
//     .then(r => r.json())
//     .then(booked => {
//       const map = document.getElementById('seat-map');
//       map.innerHTML = '';
//       const total = 50, perRow = 10;
//       for (let r = 1; r <= Math.ceil(total / perRow); r++) {
//         const row = document.createElement('div');
//         row.className = 'seat-row';
//         for (let c = 1; c <= perRow; c++) {
//           const num = (r - 1) * perRow + c;
//           const btn = document.createElement('button');
//           btn.textContent = num;
//           if (booked.includes(num)) btn.disabled = true, btn.className = 'seat free'; // btn.className = 'booked';
//           else btn.className = 'free', btn.addEventListener('click', () => toggleSeat(btn, num));
//           row.appendChild(btn);
//         }
//         map.appendChild(row);
//       }
//       updateTotal();
//     });
// }

function toggleSeat(btn, num) {
  btn.classList.toggle('selected');
  updateSelectedSeats();
  selectedSeats = Array.from(
      document.querySelectorAll('#seat-map .selected')
  ).map(el => el.dataset.seatId);
  document.querySelector('input[name="seats"]').value = selectedSeats.join(',');
  const total = selectedSeats.length * TICKET_PRICE;
  document.getElementById('total_price').innerText = total.toLocaleString();
}

// function updateSelectedSeats() {
//   const sels = [...document.querySelectorAll('#seat-map .selected')].map(b => b.textContent);
//   document.getElementById('ghe_ngoi').value = sels.join(',');
//   document.getElementById('so_luong').value = sels.length || 1;
//   updateTotal();
//   updateSelectedSeats();
// }

// function updateTotal() {
//   const price = 200000;
//   const qty = +document.getElementById('so_luong').value;
//   document.getElementById('total_price').textContent = (qty * price).toLocaleString();
// }

function updateTotal() {
  const qty = +document.getElementById('so_luong').value;
  // Lấy giá thật của phim (API trả về window.currentMovie.GiaVe)
  const price = Number(window.currentMovie?.GiaVe) || TICKET_PRICE;
  document.getElementById('total_price').textContent = (qty * price).toLocaleString('vi-VN') + ' đ';
}

document.addEventListener("DOMContentLoaded", async () => {


  // A. Chống BFCache (Khi bấm nút Back trên trình duyệt, ép trang phải tải lại từ Server)
  window.addEventListener("pageshow", function (event) {
    if (event.persisted || (typeof performance !== "undefined" && performance.navigation.type === 2)) {
      window.location.reload();
    }
  });

// B. Tự động kiểm tra trạng thái Đăng nhập để render nút Đăng Nhập / Đăng Xuất phù hợp
  async function checkAuthStatus() {
    const navAuth = document.querySelector(".nav-auth");
    if (!navAuth) return;

    try {
      // Gọi API kiểm tra session phía Server (Cần đảm bảo backend có endpoint check auth)
      const res = await fetch('/api/check-auth');
      if (res.ok) {
        const data = await res.json();
        if (data.isLoggedIn) {
          const name = data.fullName || data.username || 'Tài khoản';
          const initial = name.trim().charAt(0).toUpperCase();
          const isAdmin = String(data.role || '').toUpperCase() === 'ADMIN';
          navAuth.innerHTML = `<button type="button" class="profile-trigger" id="profileTrigger"><span class="profile-avatar"></span><span class="profile-name"></span></button>${isAdmin ? '<a href="/Admin/QuanLyPhim.html" class="btn-admin-pill"><i class="fas fa-lock"></i> Quản lý</a>' : ''}`;
          navAuth.querySelector('.profile-avatar').textContent = initial;
          navAuth.querySelector('.profile-name').textContent = name;
          document.getElementById('profileTrigger').addEventListener('click', openProfileModal);
        } else {
          renderGuestAuth(navAuth);
        }
      } else {
        renderGuestAuth(navAuth);
      }
    } catch (e) {
      // Mặc định hiện nút Đăng nhập nếu không gọi được API
      renderGuestAuth(navAuth);
    }
  }

// Gọi hàm kiểm tra ngay khi load trang
  checkAuthStatus();

  function renderGuestAuth(navAuth) {
    navAuth.innerHTML = `<a href="/Login/login.html" class="btn-login-pill">Đăng nhập</a><a href="/Login/register.html" class="btn-history-pill">Đăng ký</a>`;
  }

  async function openProfileModal() {
    let modal = document.getElementById('profileModal');
    if (!modal) {
      modal = document.createElement('div'); modal.id = 'profileModal'; modal.className = 'profile-modal';
      modal.innerHTML = `
      <div class="profile-panel">

          <button class="profile-close" type="button">×</button>

          <div class="profile-header">
              <h2>Hồ sơ tài khoản</h2>
              <p>Mật khẩu được bảo vệ và không hiển thị.</p>
          </div>

          <div class="profile-content">

              <section class="profile-info">

                  <h3>Thông tin tài khoản</h3>

                  <form id="profileForm">

                      <label>
                          Tên đăng nhập
                          <input id="profileUsername" readonly>
                      </label>

                      <label>
                          Họ và tên
                          <input
                              id="profileFullName"
                              required
                              maxlength="100"
                          >
                      </label>

                      <label>
                          Email liên kết
                          <input
                              id="profileEmail"
                              type="email"
                              required
                              maxlength="100"
                          >
                      </label>

                      <label id="profilePhoneRow">
                          Số điện thoại
                          <input
                              id="profilePhone"
                              pattern="^$|^0\\d{9}$"
                              maxlength="10"
                          >
                      </label>

                      <button
                          type="submit"
                          class="profile-save"
                      >
                          Lưu hồ sơ
                      </button>

                  </form>

              </section>


              <section class="profile-security">

                  <h3>Đổi mật khẩu</h3>

                  <form id="passwordForm">

                      <input
                          id="currentPassword"
                          type="password"
                          placeholder="Mật khẩu hiện tại"
                          required
                      >

                      <input
                          id="newPassword"
                          type="password"
                          placeholder="Mật khẩu mới"
                          minlength="8"
                          maxlength="72"
                          required
                      >

                      <input
                          id="confirmPassword"
                          type="password"
                          placeholder="Xác nhận mật khẩu mới"
                          required
                      >

                      <button
                          type="submit"
                          class="profile-save"
                      >
                          Đổi mật khẩu
                      </button>

                  </form>


                  <a
                      class="btn-history-pill profile-history"
                      href="/History/LichSuDatVeNguoiDung.html"
                  >
                      Lịch sử đặt vé
                  </a>

                  <a
                      href="/logout"
                      class="btn-login-pill profile-logout"
                  >
                      Đăng xuất
                  </a>

              </section>

          </div>

          <div id="profileStatus"></div>

      </div>`;
      document.body.appendChild(modal); modal.querySelector('.profile-close').onclick = () => modal.remove();
      modal.querySelector('#profileForm').onsubmit = saveProfile; modal.querySelector('#passwordForm').onsubmit = changePassword;
    }
    modal.style.display = 'flex';
    const status = modal.querySelector('#profileStatus'); status.textContent = 'Đang tải hồ sơ…';
    const response = await fetch('/api/profile');
    if (!response.ok) { status.textContent = response.status === 401 ? 'Vui lòng đăng nhập.' : 'Không thể tải hồ sơ.'; return; }
    const profile = await response.json();
    modal.querySelector('#profileUsername').value = profile.username || '';
    modal.querySelector('#profileFullName').value = profile.fullName || '';
    modal.querySelector('#profileEmail').value = profile.email || '';
    modal.querySelector('#profilePhone').value = profile.phone || '';
    modal.querySelector('#profilePhoneRow').style.display = profile.accountType === 'ADMIN' ? 'none' : '';
    modal.querySelector('.profile-history').style.display = profile.accountType === 'ADMIN' ? 'none' : '';
    status.textContent = 'Mật khẩu được bảo vệ và không hiển thị.';
  }

  async function saveProfile(event) {
    event.preventDefault(); const form = event.currentTarget; const modal = form.closest('.profile-modal');
    const body = { fullName: modal.querySelector('#profileFullName').value, email: modal.querySelector('#profileEmail').value, phone: modal.querySelector('#profilePhone').value };
    const response = await fetch('/api/profile', { method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify(body) });
    modal.querySelector('#profileStatus').textContent = response.ok ? 'Đã cập nhật hồ sơ.' : (response.status === 401 ? 'Phiên đăng nhập đã hết.' : 'Cập nhật thất bại.');
  }

  async function changePassword(event) {
    event.preventDefault(); const form = event.currentTarget; const modal = form.closest('.profile-modal');
    const currentPassword = modal.querySelector('#currentPassword').value, newPassword = modal.querySelector('#newPassword').value, confirmNewPassword = modal.querySelector('#confirmPassword').value;
    const response = await fetch('/api/profile/password', { method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify({currentPassword,newPassword,confirmNewPassword}) });
    modal.querySelector('#profileStatus').textContent = response.ok ? 'Đã đổi mật khẩu.' : (response.status === 401 ? 'Mật khẩu hiện tại không đúng.' : 'Không thể đổi mật khẩu.');
    if (response.ok) form.reset();
  }
  // Dark Mode Toggle
  function initTheme() {
    // Kiểm tra xem người dùng đã chọn theme chưa
    const savedTheme = localStorage.getItem("theme");

    // Nếu đã chọn, áp dụng theme đó
    if (savedTheme) {
      document.documentElement.setAttribute("data-theme", savedTheme);
      if (savedTheme === "dark") {
        document.getElementById("theme-toggle").checked = true;
      }
    } else {
      // Nếu chưa chọn, kiểm tra preference của hệ thống
      const prefersDarkScheme = window.matchMedia(
          "(prefers-color-scheme: dark)"
      );
      if (prefersDarkScheme.matches) {
        document.documentElement.setAttribute("data-theme", "dark");
        document.getElementById("theme-toggle").checked = true;
        localStorage.setItem("theme", "dark");
      }
    }
  }

  // Thêm event listener cho toggle
  const themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("change", function () {
      if (this.checked) {
        document.documentElement.setAttribute("data-theme", "dark");
        localStorage.setItem("theme", "dark");
      } else {
        document.documentElement.setAttribute("data-theme", "light");
        localStorage.setItem("theme", "light");
      }
    });
  }

  // selectedDate = li.dataset.date;
  // document.getElementById('booking-date').innerText = li.textContent;
  // document.getElementById('form-date').value = selectedDate;

  // Khởi tạo theme khi trang được load
  if (document.getElementById("theme-toggle")) {
    initTheme();
  }
  // Mobile Menu Toggle
  const mobileMenuBtn = document.querySelector(".mobile-menu-btn");
  const menu = document.querySelector(".menu");

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener("click", function () {
      this.classList.toggle("active");
      menu.classList.toggle("active");
    });
  }

  // Testimonial Slider
  const testimonialSlider = document.querySelector(".testimonial-slider");
  const testimonialDots = document.querySelector(".testimonial-dots");

  function escapeHtml(value) {
    const element = document.createElement("div");
    element.textContent = value == null ? "" : String(value);
    return element.innerHTML;
  }

  function truncateText(text, maxLength = 220) {
    const value = String(text || "").trim();

    if (value.length <= maxLength) {
      return value;
    }

    return value.substring(0, maxLength).trimEnd() + "...";
  }

  if (testimonialSlider && testimonialDots) {
    try {
      const response = await fetch("/api/movies/top-revenue");
      if (!response.ok) throw new Error(`API top-revenue lỗi ${response.status}`);
      const movies = await response.json();
      testimonialSlider.innerHTML = movies.map((movie, index) => {
        const poster = movie.PosterUrl || movie.posterUrl || "/PRO230/470wx700h-mira.jpg";
        const title = movie.TieuDe || movie.title || `Top ${index + 1}`;
        const description = truncateText(movie.MieuTa || movie.description || "", 220);

        return `
        <div class="testimonial-slide${index === 0 ? " active" : ""}">
          <div class="testimonial-content">

            <div class="testimonial-image">
              <img
                src="${escapeHtml(poster)}"
                alt="${escapeHtml(title)}"
                loading="lazy"
                onerror="this.onerror=null; this.src='/PRO230/470wx700h-mira.jpg';"
              >
            </div>

            <p class="testimonial-text">
              ${escapeHtml(description)}
            </p>

            <div class="testimonial-author">
              <h4>${escapeHtml(title)}</h4>
            </div>

          </div>
        </div>
      `;
      }).join("");
      testimonialDots.innerHTML = movies.map((_, index) =>
          `<span class="dot${index === 0 ? " active" : ""}" data-index="${index}"></span>`
      ).join("");
    } catch (error) {
      console.error("Không tải được TOP ĐÁNH GIÁ:", error);
    }
  }

  const testimonialSlides = document.querySelectorAll(".testimonial-slide");
  const dots = document.querySelectorAll(".testimonial-dots .dot");
  const prevBtn = document.querySelector(".prev-btn");
  const nextBtn = document.querySelector(".next-btn");
  let currentSlide = 0;

  function showSlide(n) {
    if (!testimonialSlides.length) return;
    testimonialSlides.forEach((slide) => slide.classList.remove("active"));
    dots.forEach((dot) => dot.classList.remove("active"));

    currentSlide = (n + testimonialSlides.length) % testimonialSlides.length;

    testimonialSlides[currentSlide].classList.add("active");
    if (dots[currentSlide]) dots[currentSlide].classList.add("active");
  }

  if (prevBtn && nextBtn) {
    prevBtn.addEventListener("click", () => showSlide(currentSlide - 1));
    nextBtn.addEventListener("click", () => showSlide(currentSlide + 1));
  }

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => showSlide(index));
  });

  // Auto slide testimonials
  let testimonialInterval;

  function startTestimonialInterval() {
    testimonialInterval = setInterval(() => {
      showSlide(currentSlide + 1);
    }, 4000);
  }

  if (testimonialSlides.length > 0) {
    startTestimonialInterval();

    // Pause interval on hover
    if (testimonialSlider) {
      testimonialSlider.addEventListener("mouseenter", () => {
        clearInterval(testimonialInterval);
      });

      testimonialSlider.addEventListener("mouseleave", () => {
        startTestimonialInterval();
      });
    }
  }

  // FAQ Accordion
  const faqItems = document.querySelectorAll(".faq-item");

  faqItems.forEach((item) => {
    const question = item.querySelector(".faq-question");

    question.addEventListener("click", () => {
      const isActive = item.classList.contains("active");

      // Close all items
      faqItems.forEach((faqItem) => {
        faqItem.classList.remove("active");
        const toggle = faqItem.querySelector(".faq-toggle i");
        toggle.className = "fas fa-plus";
      });

      // Open clicked item if it wasn't active
      if (!isActive) {
        item.classList.add("active");
        const toggle = item.querySelector(".faq-toggle i");
        toggle.className = "fas fa-minus";
      }
    });
  });

  // Products Page
  const productsContainer = document.getElementById("productsContainer");
  const filterBtns = document.querySelectorAll(".filter-btn");

  const products = [];
  // Product data
  // const products = [
  //   {
  //     id: 1,
  //     name: "28 NĂM SAU: HẬU TẬN THẾ",
  //     price: "200.000đ",
  //     image: "PRO230/Phim/28 Năm Sau Hậu Tận Thế/28NamSauHauTanThe.jpg",
  //     category: ["DangChieu"],
  //     description: "Độ tuổi: 18+",
  //     intro: `Cơn ác mộng chưa kết thúc. Virus trở lại, kéo theo bóng tối bao trùm nước Anh. Một hành trình sinh tử: cậu bé tìm kiếm bác sĩ để cứu mẹ mình, băng qua vùng đất chết chóc đầy xác sống tiến hóa và những kẻ nguy hiểm ẩn sau gương mặt tử tế. Liệu niềm hy vọng cuối cùng có đủ để cứu họ khỏi vực thẳm tuyệt vọng?`,
  //     features: [
  //       "Đạo diễn: Danny Boyle",
  //       "Diễn viên: Aaron Taylor-Johnson, Ralph Fiennes, Jodie Comer, Cillian Murphy",
  //       "Thể loại: Hồi hộp, Kinh Dị",
  //       "Khởi chiếu: 20/06/2025",
  //       "Thời lượng: 114 phút",
  //       "Ngôn ngữ: Tiếng Anh - Phụ đề Tiếng Việt"
  //     ],
  //     meta: {
  //     },
  //     nutrition: [
  //       { videoSrc: "PRO230/Phim/28 Năm Sau Hậu Tận Thế/videoplayback.mp4" },
  //     ]
  //   },
  //   {
  //     id: 2,
  //     name: "BÍ KÍP LUYỆN RỒNG",
  //     price: "200.000đ",
  //     image: "PRO230/Phim/Bí Kíp Luyện Rồng/BiKipLuyenRong.jpg",
  //     category: ["DangChieu"],
  //     description: "Độ tuổi: 16+",
  //     intro: `Câu chuyện về một chàng trai trẻ với ước mơ trở thành thợ săn rồng, nhưng định mệnh lại đưa đẩy anh đến tình bạn bất ngờ với một chú rồng.`,
  //     features: [
  //       "Đạo diễn: Dean DeBlois",
  //       "Diễn viên: Mason Thames, Nico Parker, Gerard Butler",
  //       "Thể loại: Hài, Hành Động, Phiêu Lưu, Thần thoại",
  //       "Khởi chiếu: 13/06/2025",
  //       "Thời lượng: 126 phút",
  //       "Ngôn ngữ: Tiếng Anh - Phụ đề Tiếng Việt"
  //     ],
  //     meta: {
  //     },
  //     nutrition: [
  //       { videoSrc: "PRO230/Phim/Bí Kíp Luyện Rồng/videoplayback.mp4" },
  //     ]
  //   },
  //   {
  //     id: 3,
  //     name: "BỘ 5 SIÊU ĐẲNG CẤP",
  //     price: "200.000đ",
  //     image: "PRO230/Phim/BỘ 5 SIÊU ĐẲNG CẤP/Bo5SieuDangCap.jpg",
  //     category: ["DangChieu"],
  //     description: "Độ tuổi: 16+",
  //     intro: `Siêu Hài, Siêu Lòng, Siêu Hài Lòng HI.FIVE – bộ phim bom tấn siêu anh hùng châu Á, pha trộn hành động mãn nhãn và tiếng cười bùng nổ. Năm người bình thường bỗng dưng "trúng số" — bất ngờ sở hữu siêu năng lực bá đạo sau một ca ghép tạng... kỳ quặc! Bị đời đẩy đưa trở thành siêu anh hùng bất đắc dĩ, họ vừa "gánh team" cứu thế giới, phải học cách dùng năng lực đúng lúc để không phá banh mọi thứ xung quanh. Khi định mệnh ép bạn lên level – bạn có dám bung skill tới bến?`,
  //     features: [
  //       "Đạo Diễn: Kang Hyung Cheol",
  //       "Diễn Viên: Yoo Ah In, Ahn Jae Hong, Park Jin Young, Ra Mi Ran",
  //       "Thể Loại: Hài, Hành Động, Thần thoại",
  //       "Khởi Chiếu: 13/06/2025",
  //       "Thời Lượng: 119 phút",
  //       "Ngôn Ngữ: Tiếng Hàn – Phụ đề Tiếng Việt và Lồng Tiếng"
  //     ],
  //     meta: {
  //     },
  //     nutrition: [
  //       { videoSrc: "PRO230/Phim/BỘ 5 SIÊU ĐẲNG CẤP/videolayback.mp4" },
  //     ]
  //   },
  //   {
  //     id: 4,
  //     name: "Bóng ma cõi mạng",
  //     price: "200.000đ",
  //     image: "PRO230/Phim/Bóng ma cõi mạng/Bongmacoimang.jpg",
  //     category: ["DangChieu"],
  //     description: "Độ tuổi: 16+",
  //     intro: `Trong nỗ lực cứu vãn kênh Youtube tâm huyết, Jyujuring quyết định tổ chức livestream ngay tại một ngôi nhà hoang bí ẩn, nơi mà chưa ai từng dám đặt chân đến. Giây phút cánh cửa mở ra cũng là lúc trò "câu view" hóa thành cơn ác mộng tồi tệ nhất cho những kẻ phạm phải điều cấm kỵ.`,
  //     features: [
  //       "Đạo Diễn:   Vince Kim",
  //       "Diễn Viên: Oh Ha-nee; Go I-gyoung; Joseph Kim",
  //       "Thể Loại: Kinh Dị",
  //       "Khởi Chiếu: 20/06/2025",
  //       "Thời Lượng: 91 phút",
  //       "Ngôn Ngữ: Tiếng Hàn - Phụ đề tiếng Việt"
  //     ],
  //     meta: {
  //     },
  //     nutrition: [
  //       { videoSrc: "PRO230/Phim/Bóng ma cõi mạng/videolayback.mp4" },
  //     ]
  //   },
  //   {
  //     id: 5,
  //     name: "DƯỚI ĐÁY HỒ",
  //     price: "200.000đ",
  //     image: "PRO230/Phim/Dưới Đáy Hồ/DuoiDayHo.png",
  //     category: ["DangChieu"],
  //     description: "Độ tuổi: 18+",
  //     intro: `Tú liên tục rơi vào vòng xoáy kỳ lạ khi những người cô quen biết dường như đã trở thành một người khác. Tình cờ một thế giới bí ẩn nằm sâu dưới đáy hồ mở ra, nơi bản sao tà ác của con người được hình thành và nuôi dưỡng bởi chấp niệm chưa được hóa giải của chính họ. Bản sao của Tú nổi dậy, khát khao điên cuồng để thay thế cô. Tú sẽ làm gì để chiến thắng bản sao của mình?`,
  //     features: [
  //       "Đạo Diễn:  Trần Hữu Tấn",
  //       "Diễn Viên: Karen Nguyễn, Kay Trần, Thanh Duy, Nguyên Thảo, Lâm Hoàng Oanh, Mạc Trung Kiên, Nguyễn Hữu Tiến,...",
  //       "Thể Loại: Kinh Dị",
  //       "Khởi Chiếu: 06/06/2025",
  //       "Thời Lượng: 98 phút",
  //       "Ngôn Ngữ: Tiếng Việt - Phụ đề Tiếng Anh"
  //     ],
  //     meta: {
  //     },
  //     nutrition: [
  //       { videoSrc: "PRO230/Phim/DƯỚI ĐÁY HỒ/videolayback.mp4" },
  //     ]
  //   },
  //   {
  //     id: 6,
  //     name: "NOBITA VÀ CUỘC PHIÊU LƯU VÀO THẾ GIỚI TRONG TRANH",
  //     price: "200.000đ",
  //     image: "PRO230/Phim/Doraemon Nobita Và Cuộc Phiêu Lưu Vào Thế Giới Trong Tranh/Doraemon.jpg",
  //     category: ["KhongGioiHan", "DangChieu"],
  //     description: "Độ tuổi: Mọi lứa tuổi",
  //     intro: "Thông qua món bảo bối mới của Doraemon, cả nhóm bạn bước thế giới trong một bức tranh nổi tiếng và bắt gặp cô bạn bí ẩn tên Claire. Với lời mời của Claire, cả nhóm cùng đến thăm vương quốc Artoria, nơi ẩn giấu một viên ngọc quý mang tên Artoria Blue đang ngủ yên. Trên hành trình tìm kiếm viên ngọc, nhóm bạn Doraemon phát hiện một truyền thuyết về sự hủy diệt của thế giới, mà truyền thuyết đó dường như đang sống dậy! Liệu cả nhóm có thể phá hủy lời nguyền này và bảo vệ cả thế giới?",
  //     features: ["Đạo Diễn: Yukiyo Teramoto",
  //       "Diễn Viên: Wasabi Mizuta, Megumi Ôhara, Yumi Kakazu, Subaru Kimura, Tomokazu Seki,...",
  //       "Thể Loại: Hoạt Hình, Phiêu Lưu",
  //       "Khởi Chiếu: 23/05/2025",
  //       "Thời Lượng: 105 phút",
  //       "Ngôn Ngữ:  Tiếng Nhật – phụ đề Tiếng Việt; Lồng tiếng"
  //     ],
  //     meta: {
  //     },
  //     nutrition: [
  //       { videoSrc: "PRO230/Phim/NOBITA VÀ CUỘC PHIÊU LƯU VÀO THẾ GIỚI TRONG TRANH/videolayback.mp4" },
  //     ]
  //   },


  //   {
  //     id: 7,
  //     name: "ELIO - CẬU BÉ ĐẾN TỪ TRÁI ĐẤT",
  //     price: "200.000đ",
  //     image: "PRO230/Phim/Elio Cậu Bé Đến Từ Trái Đất/Elio.png",
  //     category: ["DangChieu", "KhongGioiHan"],
  //     description: "Độ tuổi: Mọi lứa tuổi",
  //     intro: "Điều gì sẽ xảy ra nếu chính thứ bạn đang tìm kiếm lại tìm đến bạn trước? Trong cuộc phiêu lưu dở khóc dở cười trên màn ảnh rộng của Pixar, Elio – cậu bé mê mẩn người ngoài hành tinh – bất ngờ bị cuốn vào Liên Hiệp Thiên Hà, một vũ trụ liên hành tinh đầy kỳ diệu, nơi quy tụ các loài sinh vật thông minh khắp thiên hà. Trớ trêu thay, Elio lại bị hiểu nhầm là người đứng đầu Trái Đất. Giờ đây, cậu phải vượt qua những rắc rối mang quy mô vũ trụ, kết nối với những người bạn không ngờ tới, và tìm cách biến giấc mơ lớn nhất đời mình thành hiện thực.",
  //     features: [
  //       "Đạo Diễn: Adrian Molina, Madeline Sharafian, Domee Shi",
  //       "Diễn Viên: Yonas Kibreab, Zoe Saldaña, Brad Garrett",
  //       "Thể Loại: Hoạt Hình, Phiêu Lưu",
  //       "Khởi Chiếu: 27/06/2025",
  //       "Thời Lượng: 97 phút",
  //       "Ngôn Ngữ:  Tiếng Anh với phụ đề tiếng Việt; Lồng tiếng Việt"
  //     ],
  //     meta: {
  //     },
  //     nutrition: [
  //       { videoSrc: "PRO230/Phim/ELIO - CẬU BÉ ĐẾN TỪ TRÁI ĐẤT/videolayback.mp4" },
  //     ]
  //   },


  //   {
  //     id: 8,
  //     name: "MA KHÔNG ĐẦU",
  //     price: "200.000đ",
  //     image: "PRO230/Phim/Ma không đầu/MaKhongDau.jpg",
  //     category: ["DangChieu"],
  //     description: "Độ tuổi: 18+",
  //     intro: "Hai nhân viên nhà xác Tiến và Thành bất ngờ bị cuốn vào câu chuyện tìm đầu cho ma. Cả hai bất đắc dĩ phải đi phá án, điều tra, đối đầu với nhiều hiện tượng lạ xảy ra xung quanh. Người thường đối diện với cái job quá là thách thức của Ma Không Đầu, liệu họ có chạy kịp KPI tìm lại cái đầu bị mất? Chưa dừng lại ở đó, chính từ câu chuyện của Ma Không Đầu rợn người này lại dẫn đến một bí mật kinh khủng khác, khiến người xem đôi môi chia ly mà cặp chân mày thì skinship…",
  //     features: [
  //       "Đạo Diễn:  Bùi Văn Hải",
  //       "Diễn Viên: Tiến Luật; Ngô Kiến Huy; NSND Hồng Vân; NSƯT Hữu Châu; NSƯT Đại Nghĩa, Thanh Hương, Hoàng Mèo, Nghệ sĩ Phi Phụng, Phan Vũ.",
  //       "Thể Loại: Hài, Kinh Dị",
  //       "Khởi Chiếu: 27/06/2025",
  //       "Thời Lượng: 115 phút",
  //       "Ngôn Ngữ: Tiếng Việt - Phụ đề Tiếng Anh"
  //     ],
  //     meta: {
  //     },
  //     nutrition: [
  //       { videoSrc: "PRO230/Phim/ELIO - MA KHÔNG ĐẦU/videolayback.mp4" },
  //     ]
  //   },


  //   {
  //     id: 9,
  //     name: "ÚT LAN: OÁN LINH GIỮ CỦA",
  //     price: "200.000đ",
  //     image: "PRO230/Phim/ÚT LAN/UTLAN.jpg",
  //     category: ["DangChieu"],
  //     description: "Độ tuổi: 18+",
  //     intro: "Sau sự ra đi của cha, Lan (Phương Thanh) về một vùng quê và ở đợ cho nhà ông Danh (Mạc Văn Khoa) - một người đàn ông góa vợ, không con cái. Ngay sau khi bước chân vào căn nhà, Lan phải đối mặt với hàng loạt hiện tượng kỳ dị và những cái chết bí ẩn liên tục xảy ra. Cùng với Sơn (Quốc Trường) - một nhà văn chuyên viết truyện kinh dị, Lan bắt đầu lật mở những bí mật kinh hoàng, khám phá lịch sử đen tối của căn nhà.",
  //     features: [
  //       "Đạo Diễn:  Trần Trọng Dần",
  //       "Diễn Viên: Quốc Trường, Mạc Văn Khoa,...",
  //       "Thể Loại: Kinh Dị",
  //       "Khởi Chiếu:  20/06/2025",
  //       "Thời Lượng: 111 phút",
  //       "Ngôn Ngữ: Tiếng Việt và phụ đề tiếng Anh"
  //     ],
  //     meta: {
  //     },
  //     nutrition: [
  //       { videoSrc: "PRO230/Phim/ÚT LAN/videolayback.mp4" },
  //     ]
  //   },

  //   {
  //     id: 10,
  //     name: "QUỶ RẠCH MẶT",
  //     price: "200.000đ",
  //     image: "PRO230/Phim/QUỶ RẠCH MẶT/QUYRACHMAT.jpg",
  //     category: ["DangChieu"],
  //     description: "Độ tuổi: 16+",
  //     intro: "May quyết định chuyển về căn nhà ngoại ô cùng với bạn trai, Gun. Ở đây, May bất ngờ nhận được tin dữ, mẹ kế của cô, bà Po đã qua đời, bị nghi là sát hại. May dang tay cưu mang người em gái, Noon, thế nhưng nào ngờ cô ã dẫn quỷ về nhà. Liên tục trải qua những cú sốc, May hầu như không còn tin vào chính mình khi thực thể tà ác đang muốn nuốt chửng cô và gia đình. Liệu cái kết nào sẽ giành cho những bi kịch đẫm máu tiếp theo?",
  //     features: ["Đạo Diễn:  Sueb Boonsong Nakphoo",
  //       "Diễn Viên: Kwan Usamanee Vaithayanon, Topz Nathanon Narathanyawirun, Tong Archariya Sritha, Yasaka Chaisorn",
  //       "Thể Loại: Kinh Dị",
  //       "Khởi Chiếu:  13/06/2025",
  //       "Thời Lượng: 89phút",
  //       "Ngôn Ngữ: Tiếng Thái - Phụ đề tiếng Việt"
  //     ],
  //     meta: {
  //     },
  //     nutrition: [
  //       { videoSrc: "PRO230/Phim/QUỶ RẠCH MẶT/videolayback.mp4" },
  //     ]
  //   },

  //   {
  //     id: 11,
  //     name: "TRON: ARES",
  //     price: "Sắp chiếu",
  //     image: "PRO230/Phim/TRON ARES/tron_ares.jpg",
  //     category: ["SapChieu"],
  //     description: "Độ tuổi: Mọi lứa tuổi",
  //     intro: " ",
  //     features: [
  //       "Đạo Diễn:  Joachim Rønning",
  //       "Diễn Viên: Gillian Anderson, Jeff Bridges, Jared Leto",
  //       "Thể Loại: Hành Động, Khoa Học Viễn Tưởng, Phiêu Lưu",
  //       "Khởi Chiếu:  10/10/2025",
  //       "Thời Lượng: None",
  //       "Ngôn Ngữ: Tiếng Anh - Phụ đề Tiếng Việt"
  //     ],
  //     meta: {
  //     },
  //     nutrition: [
  //       { videoSrc: "PRO230/Phim/TRON ARES/TRON： ARES trailer -  DKKC： tháng 10.2025.mp4" },
  //     ]
  //   },

  //   {
  //     id: 12,
  //     name: "PHI VỤ ĐỘNG TRỜI 2",
  //     price: "200.000đ",
  //     image: "PRO230/Phim/Phi Vụ Động Trời 2/PhiVuDongTroi2.jpg",
  //     category: ["DangChieu"],
  //     description: "Độ tuổi: Mọi lứa tuổi",
  //     intro: "ZOOTOPIA 2 trở lại sau 9 năm Đu OTP Nick & Judy",
  //     features: [
  //       "Đạo Diễn:  Jared Bush, Byron Howard",
  //       "Diễn Viên: Jason Bateman, Quinta Brunson, Fortune Feimster",
  //       "Thể Loại: Gia đình, Hành Động, Phiêu Lưu, Thần thoại",
  //       "Khởi Chiếu:  28/11/2025",
  //       "Thời Lượng: None",
  //       "Ngôn Ngữ: None"
  //     ],
  //     meta: {
  //     },
  //     nutrition: [
  //       { videoSrc: "PRO230/Phim/Phi Vụ Động Trời 2/PHI VỤ ĐỘNG TRỜI 2 (ZOOTOPIA 2) - Dự kiến khởi chiếu 28.11.2025.mp4" },
  //     ]
  //   },

  //   {
  //     id: 13,
  //     name: "MƯỢN RƯỢU ĐẨY KÈO",
  //     price: "200.000đ",
  //     image: "PRO230/Phim/Mượn Rượu Đẩy Kèo/Muon_Ruou_Day_Keo.jpg",
  //     category: ["DangChieu"],
  //     description: "Độ tuổi: 18+",
  //     intro: " ",
  //     features: [
  //       "Đạo Diễn:  Choi Yoon-jin",
  //       "Diễn Viên: Yoo Hai-jin, Lee Je-hoon, Son Hyun-joo, Choi Young-jun, Byron Mann",
  //       "Thể Loại: Kịch tính, Tâm Lý",
  //       "Khởi Chiếu:  27/06/2025",
  //       "Thời Lượng: 104 phút",
  //       "Ngôn Ngữ: Tiếng Hàn - Phụ đề tiếng Việt, lồng tiếng Việt"
  //     ],
  //     meta: {
  //     },
  //     nutrition: [
  //       { videoSrc: "PRO230/Phim/Mượn Rượu Đẩy Kèo/videoplayback.mp4" },
  //     ]
  //   },

  //   {
  //     id: 14,
  //     name: "HALABALA: RỪNG MA TẾ XÁC",
  //     price: "200.000đ",
  //     image: "PRO230/Phim/Halabala Rừng Ma Tế Xác/Halabala.jpg",
  //     category: ["DangChieu"],
  //     description: "Độ tuổi: 18+",
  //     intro: "Thanh tra Dan – kẻ mang biệt danh rùng rợn “Dan Trăm Xác” – là một cảnh sát liều mạng, nổi tiếng với quá khứ đẫm máu và những phi vụ bất chấp luật lệ. Sau một sai lầm kinh hoàng trong lúc thực hiện nhiệm vụ, Dan bị giáng chức và chuyển công tác về vùng hẻo lánh. Với nổ lực để có cơ hội trở lại Bangkok – anh cần bắt được Tup Ta Fai: tên trùm tội phạm loạn trí vừa trốn khỏi ngục, hiện đang ẩn náu trong khu rừng cấm Halabala. Thế nhưng, Halabala không phải một khu rừng bình thường. Nơi đây bị nguyền rủa bởi truyền thuyết quỷ Bataya và Batow – tộc người ăn thịt từng sống trong rừng sâu và đang nuôi dưỡng con quỷ Bataya bằng hận thù và xác người. Trong cuộc truy đuổi đẫm máu giữa rừng thiêng, Dan không chỉ phải đối đầu với Ta Fai, mà còn bị ám ảnh bởi những tiếng gọi ma quái, những ám ảnh dị dạng và nỗi sợ sâu kín nhất của chính anh. Khi vợ anh – Vi – đang mang thai sắp sinh và lạc giữa rừng, Dan buộc phải chọn: công lý… hay sự an toàn của gia đình mình? Halabala không chỉ là cuộc săn đuổi, mà là hành trình trượt dài vào vực thẳm của tâm trí – nơi ranh giới giữa con người và quỷ dữ trở nên mờ dần...",
  //     features: [
  //       "Đạo Diễn:  Eakasit Thairaat",
  //       "Diễn Viên: Chantavit Dhanasevi, Nuttanicha Dungwattanawanich, Anon Saisangchan, Yasaka Chaisorn",
  //       "Thể Loại: Kinh dị",
  //       "Khởi Chiếu:  27/06/2025",
  //       "Thời Lượng: 90 phút",
  //       "Ngôn Ngữ: Tiếng Thái - Phụ đề Tiếng Việt và Tiếng Anh"
  //     ],
  //     meta: {
  //     },
  //     nutrition: [
  //       { videoSrc: "PRO230/Phim/Halabala Rừng Ma Tế Xác/videoplayback.mp4" },
  //     ]
  //   },
  // ];


  // Display products
  // function displayProducts(items) {
  //   if (!productsContainer) return;

  //   productsContainer.innerHTML = "";

  //   items.forEach((product) => {
  //     const productElement = document.createElement("div");
  //     productElement.classList.add("product-card");
  //     productElement.setAttribute("data-aos", "fade-up");
  //     productElement.setAttribute("data-category", product.category.join(" "));

  //     productElement.innerHTML = `
  //               <div class="product-image">
  //                   <img src="${product.image}" alt="${product.name}">
  //               </div>
  //               <div class="product-info">
  //                   <h3>${product.name}</h3>
  //                   <p class="price">${product.price}</p>
  //                   <p class="description">${product.description}</p>
  //                   <a href="/ChiTietSanPham.html?movieId=${product.id}" class="btn-secondary">Xem Chi Tiết</a>
  //               </div>
  //           `;

  //     productsContainer.appendChild(productElement);
  //   });

  //   observeVisibleCards();
  // }

  function displayProducts(items) {
    const productsContainer = document.getElementById("productsContainer") || document.getElementById("homeProductsGrid");
    if (!productsContainer) return;

    productsContainer.innerHTML = "";

    items.forEach((product) => {
      const productElement = document.createElement("div");
      productElement.classList.add("product-card");
      productElement.setAttribute("data-aos", "fade-up");
      productElement.setAttribute("data-category", product.category.join(" "));

      productElement.innerHTML = `
                <div class="product-image">
                    <img src="${product.image}" alt="${product.name}">
                </div>
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <p class="price">${product.price}</p>
                    <p class="description">${product.description}</p>
                    <a href="/ChiTietSanPham.html?movieId=${product.id}" class="btn-secondary">Xem Chi Tiết</a>
                </div>
            `;

      productsContainer.appendChild(productElement);
    });

    observeVisibleCards();
  }

  async function fetchMovies() {
    try {
      const res = await fetch('/api/movies');
      const list = await res.json();

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      products.length = 0;
      list.forEach(m => {
        const cats = [];
        if (m.NgayChieu) {
          // const premiere = new Date(m.NgayChieu);
          const [dd, mm, yyyy] = m.NgayChieu.split('/');
          const premiere = new Date(`${yyyy}-${mm}-${dd}`);
          premiere.setHours(0, 0, 0, 0);

          cats.push(premiere <= today ? 'DangChieu' : 'SapChieu');
        } else {
          cats.push('SapChieu');  // hoặc không push gì
        }
        if (parseInt(m.DoTuoi, 10) === 0) cats.push('KhongGioiHan');

        products.push({
          id: m.MovieID,
          name: m.TieuDe,
          price: (+m.GiaVe).toLocaleString('vi-VN') + 'đ',
          image: m.PosterUrl || '/api/placeholder?width=300',
          description: '<b>Độ tuổi:</b> ' + (m.DoTuoi || '—'),
          trailerID: m.TrailerID || m.Trailer_ID || m.trailerID || '',
          features: [
            `Đạo diễn: ${m.DaoDien}`,
            `Diễn viên: ${m.DienVien}`,
            `Thể loại: ${m.TheLoai}`,
            `Thời lượng: ${m.ThoiLuong} phút`,
            `Ngôn ngữ: ${m.NgonNgu}`
          ],
          category: cats
        });
      });
    } catch (e) {
      console.error('fetchMovies lỗi:', e);
    }
  }

  await fetchMovies();
  // Search and filter products
  let activeCategory = "all";
  let activeGenre = "all";
  let searchTerm = "";

  function applyMovieFilters() {
    const query = searchTerm.trim().toLocaleLowerCase("vi");
    const filtered = products.filter(product => {
      const categories = Array.isArray(product.category) ? product.category : [product.category];
      const genreFeature = (product.features || []).find(feature => feature.includes(":") && feature.toLocaleLowerCase("vi").includes("loại")) || "";
      return (activeCategory === "all" || categories.includes(activeCategory))
          && (activeGenre === "all" || genreFeature.toLocaleLowerCase("vi").includes(activeGenre.toLocaleLowerCase("vi")))
          && (!query || String(product.name || "").toLocaleLowerCase("vi").includes(query));
    });
    displayProducts(filtered);
  }

  const searchMovieInput = document.getElementById("searchMovieInput");
  const genreSelect = document.getElementById("genreSelect");
  if (searchMovieInput) {
    searchMovieInput.addEventListener("input", event => {
      searchTerm = event.target.value;
      applyMovieFilters();
    });
  }
  if (genreSelect) {
    const genres = new Set();
    products.forEach(product => {
      const feature = (product.features || []).find(item => item.includes(":") && item.toLocaleLowerCase("vi").includes("loại"));
      if (feature) feature.substring(feature.indexOf(":") + 1).split(",").forEach(value => { if (value.trim()) genres.add(value.trim()); });
    });
    [...genres].sort((a, b) => a.localeCompare(b, "vi")).forEach(genre => {
      const option = document.createElement("option");
      option.value = genre;
      option.textContent = genre;
      genreSelect.appendChild(option);
    });
    genreSelect.addEventListener("change", event => {
      activeGenre = event.target.value;
      applyMovieFilters();
    });
  }
  applyMovieFilters();
  if (filterBtns.length > 0) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        const filter = btn.getAttribute("data-filter");

        activeCategory = filter;
        applyMovieFilters();
        if (false) {
          displayProducts(products);
        } else if (false) {

          const filtered = products         // ← 1) phải dùng mảng gốc
              .filter(p => {
                const cats = Array.isArray(p.category) ? p.category : [p.category];
                return cats.includes(filter);  // currentFilter lấy từ UI
              });
          displayProducts(filtered);
        }
      });
    });

  }

  // Product Detail Page
  const productDetail = document.getElementById("productDetail");
  const productDescription = document.getElementById("productDescription");
  const productNutrition = document.getElementById("productNutrition");
  const relatedProducts = document.getElementById("relatedMoviesGrid");

  if (productDetail && productDescription && productNutrition && relatedProducts) {
    /* 1. Lấy ID từ URL */
    const params = new URLSearchParams(window.location.search);
    const productId = Number(params.get("movieId") || params.get("id"));
    /* 2. Tìm sản phẩm */
    currentMovie = products.find(p => p.id === productId);
    const product = currentMovie;

    if (!product) {
      /* --- Không tìm thấy --- */
      productDetail.innerHTML = `
            <div class="product-not-found">
                <h2>Không tìm thấy Video</h2>
                <p>Phim bạn đang tìm không tồn tại hoặc đã bị xoá.</p>
                <a href="/ChiTietSanPham.html" class="btn">Quay lại</a>
            </div>`;

      productDescription.style.display = "none";
      productNutrition.style.display = "none";
      document.querySelector(".related-products").style.display = "none";
      return;
    }

    /* 3. Title & breadcrumb */
    document.title = `${currentMovie.name} - EVL`;
    const productName = document.getElementById("productName");
    if (productName) productName.textContent = currentMovie.name;

    /* 4. Render phần chi tiết */
    productDetail.innerHTML = `
    <div class="product-detail-image">
      <img src="${currentMovie.image}" alt="${currentMovie.name}">
    </div>
    <div class="product-detail-info">
      <h1>${currentMovie.name}</h1>
      <p class="product-detail-price">${currentMovie.price}</p>

      <div class="product-detail-desc">
        <p>${currentMovie.description}</p>
        <ul>${(currentMovie.features || []).filter(f => !!f).map(f => `<li>${f}</li>`).join('')}</ul>
      </div>

      <div class="product-detail-meta">
        ${Object.entries(currentMovie.meta || {}).map(([k, v]) => `
            <div class="meta-item">
              <span class="meta-label">${k}:</span>
              <span>${v}</span>
            </div>`
    ).join("")}
      </div>

      <div class="contact-buttons">
        <a href="tel:0911404053" class="btn-phone">
          <i class="fas fa-phone-alt"></i> Liên hệ: 0911404053
        </a>

        <a href="https://zalo.me/0911404053" class="btn-zalo" target="_blank">
          <i class="fas fa-comment"></i> Zalo
        </a>

        <button id="bookOnlineBtn" class="btn-pay">Đặt vé</button>
      </div>
    </div>
  `;
    attachBookingEvents();

    /* 6. Trailer video */
    const trailerUrl = (product.trailerID || product.TrailerID || product.trailerUrl || "").trim();
    const youtubeEmbedUrl = getYouTubeEmbedUrl(trailerUrl);

    if (youtubeEmbedUrl) {
      productNutrition.innerHTML = `
              <h2>Trailer</h2>
              <div class="video-container">
                  <iframe width="100%" height="480" src="${youtubeEmbedUrl}"
                      title="Trailer" frameborder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowfullscreen></iframe>
              </div>
          `;
    } else if (trailerUrl !== "") {
      productNutrition.innerHTML = `
              <h2>Trailer</h2>
              <div class="video-container">
                  <video controls playsinline preload="metadata" width="100%" height="auto">
                      <source src="${trailerUrl}" type="video/mp4">
                      Trình duyệt của bạn không hỗ trợ video.
                  </video>
              </div>
          `;
    } else {
      productNutrition.innerHTML = `
              <h2>Trailer</h2>
              <p class="no-trailer">Trailer hiện chưa khả dụng.</p>
          `;
    }

    /* 7. Sản phẩm liên quan (theo thể loại - lấy từ backend) */
    loadRelatedMovies(currentMovie.id);
  }
});

/* Nhận diện link YouTube (watch?v=, youtu.be/, /embed/, /shorts/) và trả về
   URL dạng nhúng (embed). Trả về null nếu không phải link YouTube (vd: file .mp4 trực tiếp). */
function getYouTubeEmbedUrl(url) {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([\w-]{11})/,
    /(?:youtu\.be\/)([\w-]{11})/,
    /(?:youtube\.com\/embed\/)([\w-]{11})/,
    /(?:youtube\.com\/shorts\/)([\w-]{11})/
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return `https://www.youtube.com/embed/${match[1]}`;
  }
  return null;
}

/* Tải & render danh sách phim liên quan (cùng thể loại) từ API backend */
async function loadRelatedMovies(movieId) {
  const relatedProducts = document.getElementById("relatedMoviesGrid");
  if (!relatedProducts || !movieId) return;

  try {
    const res = await fetch(`/api/movies/${movieId}/related`);
    if (!res.ok) throw new Error("Related API lỗi " + res.status);
    const related = await res.json();
    console.log("Phim liên quan:", related);

    relatedProducts.innerHTML = "";

    if (!Array.isArray(related) || related.length === 0) {
      relatedProducts.innerHTML = `<p class="related-loading">Không có phim liên quan.</p>`;
      return;
    }

    related.forEach(rp => {
      const id = rp.MovieID ?? rp.movieId;
      const name = rp.TieuDe ?? rp.title ?? "";
      const image = rp.PosterUrl || rp.posterUrl || "/api/placeholder?width=300";
      const genre = String(rp.TheLoai ?? "").split(",")[0]?.trim() || "";
      const age = rp.DoTuoi ?? rp.ageRate;
      const ageLabel = age != null && Number(age) > 0 ? `T${age}` : "P";

      const card = document.createElement("a");
      card.href = `/ChiTietSanPham.html?movieId=${id}`;
      card.classList.add("related-card");
      card.innerHTML = `
      <div class="related-card-poster">
        <img src="${image}" alt="${name}">
        <span class="related-card-age">${ageLabel}</span>
      </div>
      <div class="related-card-info">
        <h3>${name}</h3>
        <p class="related-card-genre">${genre}</p>
      </div>`;
      relatedProducts.appendChild(card);
    });

    // Các card vừa thêm vào cần được observer "bắt" thì mới được gắn
    // class "visible" (CSS mặc định opacity:0), nếu không chúng sẽ
    // tồn tại trong DOM nhưng luôn vô hình.
    observeVisibleCards();
  } catch (e) {
    console.error("loadRelatedMovies lỗi:", e);
    relatedProducts.innerHTML = `<p class="related-loading">Không tải được phim liên quan.</p>`;
  }
}


//thong tin san pham noi bat
document.addEventListener('DOMContentLoaded', function () {
  const options = { threshold: 0.1 };
  const callback = (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate');
        observer.unobserve(entry.target);
      }
    });
  };
  const observer = new IntersectionObserver(callback, options);
  const textEl = document.querySelector('.SanPhamNoiBat-text');
  if (textEl) observer.observe(textEl);

  const imgEl = document.querySelector('.SanPhamNoiBat-image');
  if (imgEl) observer.observe(imgEl);
});

// fade hien thi san pham
let cardObserver = null;

function initCardObserver() {
  if (cardObserver) return cardObserver;     // đã tạo thì dùng lại
  cardObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Tính thứ tự card trong DOM
        const idx = [...document.querySelectorAll('.product-card')].indexOf(entry.target);
        entry.target.style.transitionDelay = `${idx * 0.05}s`;
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);         // bỏ quan sát
      }
    });
  }, { threshold: 0.05 });
  return cardObserver;
}

/* =========  OBSERVER CHO CÁC CARD MỚI ========= */
function observeVisibleCards() {
  const obs = initCardObserver();
  document.querySelectorAll('.product-card').forEach(card => {
    if (!card.classList.contains('visible')) obs.observe(card);
  });
}

/* ========= HOME PAGE ========= */
document.addEventListener('DOMContentLoaded', () => {
  // Nếu trang hiện tại có featured-products (home) thì run ngay
  if (document.querySelector('.featured-products')) {
    observeVisibleCards();
  }
});


/*Trang quản lý*/
const adminBtn = document.getElementById('adminBtn');
const adminModal = document.getElementById('adminModal');
if (adminBtn && adminModal) {
  const closeAdmin = document.querySelector('.close-admin');
  const exitBtn = document.getElementById('adminExitBtn');
  const loginBtn = document.getElementById('adminLoginBtn');
  const codeInput = document.getElementById('adminCodeInput');

  // Mở modal khi click nút Quản lý
  adminBtn.addEventListener('click', () => {
    adminModal.classList.add('show');
    codeInput.value = '';
  });

  // Đóng modal
  closeAdmin.addEventListener('click', () => adminModal.style.display = 'none');
  exitBtn.addEventListener('click', () => adminModal.style.display = 'none');
  window.addEventListener('click', e => {
    if (e.target === adminModal) adminModal.style.display = 'none';
  });

  // Xử lý Đăng nhập
  loginBtn.addEventListener('click', () => {
    const code = codeInput.value.trim();
    if (!code) {
      return alert('Thông tin mã quản lý không được để trống!');
    }
    if (code !== 'EVL123') {  // thay 'ADMIN123' bằng mã thật của bạn
      return alert('Mã của bạn không hợp lệ');
    }
    // thành công → điều hướng
    window.location.href = '/Admin/QuanLyPhim.html';
  });
}

//Kết nối dữ liệu
// document.addEventListener('DOMContentLoaded', () => {
//   const bookBtn = document.getElementById('bookOnlineBtn');
//   if (!bookBtn) return;
//   const modal = document.getElementById('bookingModal');
//   const closeBtn = document.getElementById('bookingClose');
//   const qtyInput = document.getElementById('so_luong');
//   qtyInput.value = 0;

//   function pickFeature(label) {
//     const line = (currentMovie.features || []).find(f => f.toLowerCase().startsWith(label.toLowerCase()));
//     return line ? line.split(':').slice(1).join(':').trim() : '—';
//   }

//   // 1) Khi click "Đặt vé" → load showtimes rồi show modal
//   bookBtn.addEventListener('click', async () => {
//     const movieId = new URLSearchParams(window.location.search).get('movieId');
//     const allShows = await fetch(`/api/showtimes?movieId=${movieId}`).then(r => r.json());
//     const shows = Array.isArray(allShows) ? allShows : Array.isArray(allShows.data) ? allShows.data : Object.values(allShows || {});
//     initDateTabs(shows, movieId);
//     if (!movieId) return alert('Không tìm thấy movieId');
//     await loadShowtimes(movieId);
//     modal.style.display = 'flex';
//     const { Thể_loại = '—', Ngôn_ngữ = '—' } = currentMovie.features || {};
//     document.getElementById('booking-form').style.display = 'block';
//     document.getElementById('qrContainer').style.display = 'none';
//     document.getElementById('modalPoster').src = currentMovie.image;
//     document.getElementById('modalTitle').textContent = currentMovie.name;
//     document.getElementById('modalGenre').textContent = pickFeature('Thể Loại');
//     document.getElementById('modalLang').textContent = pickFeature('Ngôn Ngữ');
//     modal.style.display = 'flex';
//   });

//   // 2) Đóng modal
//   closeBtn.addEventListener('click', () => {
//     modal.style.display = 'none';
//   });

//   // 3) Xác nhận thanh toán → gọi API book.php
//   const payBtn = document.getElementById('confirmBooking');
//   payBtn.addEventListener('click', () => {
//     // Chỉ requestSubmit khi thật sự click nút trong modal
//     document.getElementById('booking-form').requestSubmit();
//   });
//   if (!payBtn) console.error('Không tìm thấy nút confirmBooking');

//   // Hàm tạo QR: dùng QRCode.js (include thư viện vào <head>)
//   function generateQRCode(text) {
//     const container = document.getElementById('qrContainer');
//     container.innerHTML = '';
//     new QRCode(container, {
//       text: text,
//       width: 200,
//       height: 200
//     });
//   }
// });

// document.getElementById('booking-form').addEventListener('submit', async e => {
//   e.preventDefault();  // chặn reload

//   const showtimeId = document.getElementById('showtime_id').value;
//   const seats = document.getElementById('ghe_ngoi').value;
//   const qty = Number(document.getElementById('so_luong').value);

//   if (!seats) {
//     return alert('Bạn chưa chọn ghế');
//   }

//   try {
//     const res = await fetch('api/book.php', {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify({ showtime_id: showtimeId, seats, qty })
//     });
//     const data = await res.json();
//     if (!res.ok) throw new Error(data.error || 'Đặt vé thất bại');

//     // ẩn form, show QR
//     document.getElementById('booking-form').style.display = 'none';
//     const qrWrap = document.getElementById('qrContainer');
//     qrWrap.style.display = 'flex';
//     qrWrap.innerHTML = '';
//     new QRCode(qrWrap, {
//       text: JSON.stringify({
//         bookingId: data.bookingId,
//         seats,
//         qty
//       }),
//       width: 200,
//       height: 200
//     });

//   } catch (err) {
//     alert(err.message);
//   }

const form = document.getElementById('booking-form');
if (form) {
  // document.getElementById('booking-form').addEventListener('submit', async e => {
  form.addEventListener('submit', async e => {
    e.preventDefault();
    // 1) Lấy dữ liệu
    const showtimeId = document.getElementById('showtime_id').value;
    const seatStr = document.getElementById('ghe_ngoi').value.trim();
    const customer = document.getElementById('customer').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    if (!seatStr) {
      alert('Vui lòng chọn ghế');
      return;
    }
    const seats = seatStr.split(',');
    if (!customer) {
      alert('Vui lòng nhập họ và tên');
      return;
    }
    if (!phone) {
      alert('Vui lòng nhập số điện thoại'); return;
    }
    // if (!email) {
    //   alert('Vui lòng nhập email');
    //   return;
    // }
    // (tuỳ chọn) kiểm tra format email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email && !emailPattern.test(email)) {
      alert('Email không hợp lệ');
      return;
    }

    const phonePattern = /^0\d{9}$/;
    if (!phonePattern.test(phone)) {
      alert('Số điện thoại không hợp lệ'); return;
    }

    // 2) Gửi JSON đúng key mà BookingController đọc (showtimeId, seats, customer, phone, email)
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ showtimeId: Number(showtimeId), seats, customer, phone, email })
      });

      let data;
      try {
        data = await res.json();
      } catch {
        return alert('Lỗi dữ liệu từ server, thử lại sau.');
      }

      if (!res.ok || !data.ok) {
        if (data.conflictSeats) {
          return alert('Đặt vé thất bại: ' + data.conflictSeats.join(', ') + ' vừa bị người khác đặt trước.');
        }
        return alert('Đặt vé thất bại: ' + (data.error || 'Không rõ lỗi'));
      }

      // thành công
      sessionStorage.setItem('email', email);
      sessionStorage.setItem('justBooked', '1');
      sessionStorage.setItem('phone', phone);
      alert('Đặt vé thành công! Mã Booking = ' + data.bookingId);
      window.open(`/HoaDon.html?bookingId=${data.bookingId}`, '_blank');
      document.getElementById('booking-form').reset();
      window.location.href = '/History/LichSuDatVeNguoiDung.html';

    } catch (err) {
      console.error('Lỗi mạng hoặc khác:', err);
      alert('Có lỗi xảy ra, vui lòng thử lại.');
    }
  });
}

/* ===== 1) Khi đã chọn giờ chiếu ===== */
async function loadSeatMap(showtimeId) {
  // 1. Lấy mảng ghế đã bán dạng ["A1","A2",...]
  const booked = await fetch(`/api/bookings?showtimeId=${showtimeId}`).then(r => r.json());

  // 2. Cấu hình sơ đồ (ví dụ 8 hàng x 12 cột)
  const rows = 'ABCDEFGH'.split('');
  const cols = 9;
  const seatMapEl = document.getElementById('seat-map');
  seatMapEl.style.display = 'grid';
  seatMapEl.style.gridTemplateColumns = `repeat(${cols}, 32px)`;
  seatMapEl.innerHTML = '';             // clear cũ

  rows.forEach(r => {
    for (let c = 1; c <= cols; c++) {
      const id = `${r}${c}`;
      const btn = document.createElement('div');
      btn.textContent = c;
      btn.dataset.seatId = id;
      btn.className = 'seat ' + (booked.includes(id) ? 'booked' : 'free');
      // --- thêm sự kiện chọn ghế ---
      btn.addEventListener('click', () => {
        if (btn.classList.contains('booked')) return;      // không chọn ghế đã bán
        btn.classList.toggle('selected');                   // bật/tắt chọn
        // cập nhật input #ghe_ngoi
        const selected = Array.from(
            document.querySelectorAll('.seat.selected')
        ).map(x => x.dataset.seatId);
        // document.getElementById('selectedSeats').value = selected.join(',');
        document.getElementById('ghe_ngoi').value = selected.join(',');
        updateSelectedSeats();
      });
      seatMapEl.appendChild(btn);
    }
  });

}

/* ===== 2) Click chọn ===== */
// document.getElementById('seat-map').addEventListener('click', e => {
//   const seat = e.target.closest('.seat');
//   if (!seat || seat.classList.contains('booked')) return;

//   seat.classList.toggle('selected');
//   updateSelectedSeats();
// });

function updateSelectedSeats() {
  const sels = Array.from(document.querySelectorAll('#seat-map .selected')).map(s => s.dataset.seatId);
  document.getElementById('ghe_ngoi').value = sels.join(',');
  document.getElementById('so_luong').value = sels.length;
  const price = Number(window.currentMovie?.GiaVe) || TICKET_PRICE;
  const total = sels.length * price;
  document.getElementById('total_price').textContent = total.toLocaleString('vi-VN') + ' đ';
}

async function loadMovieDetails(movieId) {
  const res = await fetch(`/api/movies?movieId=${movieId}`);
  if (!res.ok) throw new Error('Movies API lỗi ' + res.status);
  const movie = await res.json();
  window.currentMovie = movie;

  // Gán mô tả
  document.getElementById('productDescription').innerText = movie.MieuTa;

  // Gán trailer & poster
  const vid = document.getElementById('trailer');
  if (vid) {
    vid.src = movie.TrailerID || '/api/placeholder?width=1200&height=800';
    // vid.poster = movie.PosterUrl || '/api/placeholder?width=1200&height=800';
  }
}

// document.addEventListener('DOMContentLoaded', () => {
//   if (!document.getElementById('trailer')) return;  // chỉ chạy trên trang detail
//   const movieId = new URLSearchParams(location.search).get('movieId');
//   loadMovieDetails(movieId);
// });

function attachBookingEvents() {
  const bookBtn = document.getElementById('bookOnlineBtn');
  if (!bookBtn) return;

  const modal = document.getElementById('bookingModal');
  const closeBtn = document.getElementById('bookingClose');
  const qtyInput = document.getElementById('so_luong');

  if (qtyInput) {
    qtyInput.value = 0;
  }

  // Hàm tách dòng đặc tính
  function pickFeature(label) {
    const line = (currentMovie.features || []).find(f =>
        f.toLowerCase().startsWith(label.toLowerCase()));
    return line ? line.split(':').slice(1).join(':').trim() : '—';
  }

  // 1) Khi click "Đặt vé"
  bookBtn.addEventListener('click', async () => {
    const movieId = new URLSearchParams(location.search).get('movieId');
    if (!movieId) return alert('Không tìm thấy movieId');

    // Lấy tất cả suất chiếu
    const shows = await fetch(`/api/showtimes?movieId=${movieId}`)
        .then(r => r.json());

    if (typeof initDateTabs === 'function') initDateTabs(shows, movieId);
    if (typeof loadShowtimes === 'function') await loadShowtimes(movieId);

    // Đổ thông tin phim vào modal (nếu modal tồn tại)
    const modalPoster = document.getElementById('modalPoster');
    const modalTitle = document.getElementById('modalTitle');
    const poster = currentMovie.PosterUrl || currentMovie.image || '/api/placeholder';
    const title = currentMovie.TieuDe || currentMovie.name || '';

    if (modalPoster) modalPoster.src = poster;
    if (modalTitle) modalTitle.textContent = title;

    const modalGenre = document.getElementById('modalGenre');
    if (modalGenre) modalGenre.textContent = pickFeature('Thể Loại');

    const modalLang = document.getElementById('modalLang');
    if (modalLang) modalLang.textContent = pickFeature('Ngôn Ngữ');

    // Hiển thị modal
    if (modal) modal.style.display = 'flex';
    const bookingForm = document.getElementById('booking-form');
    if (bookingForm) bookingForm.style.display = 'block';
    const qrContainer = document.getElementById('qrContainer');
    if (qrContainer) qrContainer.style.display = 'none';
  });

  // 2) Đóng modal (Kiểm tra tồn tại trước khi gán sự kiện)
  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => modal.style.display = 'none');
  }

  // 3) Xác nhận thanh toán (Kiểm tra tồn tại trước khi gán sự kiện)
  const confirmBookingBtn = document.getElementById('confirmBooking');
  if (confirmBookingBtn) {
    confirmBookingBtn.addEventListener('click', () => {
      const bookingForm = document.getElementById('booking-form');
      if (bookingForm) bookingForm.requestSubmit();
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const movieId = new URLSearchParams(location.search).get('movieId');
  if (movieId) loadMovieDetails(movieId);
});