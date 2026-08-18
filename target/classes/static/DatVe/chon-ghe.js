/* ============================================================
   Trang "Chọn Ghế" (page 2/3 luồng đặt vé).
   Toàn bộ sơ đồ ghế được dựng ĐỘNG từ dữ liệu thật trả về bởi
   /api/seatmap/{showtimeId} (bảng Seat trong DB: HangGhe, SoGhe).

   Sửa lỗi cũ: bản trước dùng cụm ghế cố định theo SỐ GHẾ
   (GROUPS = [[1,2],[3,4,5,6],[7,8,9,10],[11,12]]) áp cho MỌI
   phòng. Phòng nào có số ghế/hàng khác 12, hoặc SoGhe không rơi
   đúng vào các vị trí 1..12 đó, thì ghế bị BỎ QUA khi vẽ (mất
   ghế) hoặc bị gán nhầm cụm. Giờ cụm ghế được suy ra trực tiếp
   từ chính danh sách SoGhe thật của từng hàng -> luôn khớp DB,
   không phòng nào bị thiếu/sai ghế nữa.

   Cập nhật luật chọn ghế: cụm dùng để tính luật (không để ghế
   lẻ, cụm 2 ghế phải chọn trọn, ghép ghế liền nhau...) GIỜ LÀ
   ĐÚNG các khối hiển thị 2-4-4-2 (getVisualBlocks) -> lối đi vẽ
   trên màn hình là ranh giới thật, 2 ghế ở 2 bên lối đi không
   còn bị coi là "liền nhau" nữa. Đồng thời đặt đúng 2 vé thì bắt
   buộc phải chọn 2 ghế liền kề nhau, không được chọn 2 ghế rời
   rạc (xem handleSeatClick/placeBrush và renderBrushOptions).
   ============================================================ */

(function () {
  const params = new URLSearchParams(window.location.search);
  const movieId = params.get('movieId');
  const showtimeId = params.get('showtimeId');
  const time = params.get('time') || '--:--';
  const date = params.get('date') || '';
  const MAX_COUNT = 8;
  const VIP_ROWS = new Set(['D', 'E']);

  if (!movieId || !showtimeId) {
    document.querySelector('.flow-page').innerHTML =
      '<p style="padding:40px;text-align:center;color:#a8a8ba">Thiếu thông tin suất chiếu. <a href="/Home/Phim.html" style="color:#d4a44c">Quay lại chọn phim</a></p>';
    return;
  }

  let count = 2;
  let seatmap = null; // { roomId, price, rows: [{row, seats:[{seatId,soGhe,sold}]}] }
  let selectedSeats = new Set();
  let groupsByRow = new Map(); // row -> [[seat,...], [seat,...], ...] (= các khối hiển thị 2-4-4-2, lối đi là ranh giới cụm)
  const BRUSH_MAX = 4; // đã bỏ lựa chọn "5 ghế liền nhau"
  let brushSize = defaultBrushSizeFor(count); // "Chọn ghế liền nhau": số ghế sẽ tự chọn liền kề mỗi lần bấm vào 1 ô trống
  let vipBannerDismissed = false;
  let prevHasVip = false;

  const el = (id) => document.getElementById(id);
  const fmt = (n) => n.toLocaleString('vi-VN') + 'đ';
  const seatRow = (seatId) => seatId.match(/^[A-Za-z]+/)[0];

  function showToast(msg, type) {
    const t = el('toast');
    t.textContent = msg;
    t.className = 'toast show ' + (type || '');
    setTimeout(() => (t.className = 'toast'), 2800);
  }

  async function loadMovieBar() {
    const movie = await fetch(`/api/movies?movieId=${movieId}`).then((r) => r.json());
    el('movieBar').innerHTML = `
      <img src="${movie.PosterUrl || ''}" alt="${movie.TieuDe || ''}" />
      <div>
        <h3>${movie.TieuDe || ''}</h3>
        <p>${date ? date.split('-').reverse().join('/') : ''} · ${time}</p>
      </div>
    `;
  }

  /* Gom từng hàng thành các cụm ghế liền kề.
     TRƯỚC ĐÂY cụm được suy ra từ khoảng trống thật trong SoGhe (DB), còn
     lối đi 2-4-4-2 vẽ trên màn hình chỉ là hiển thị, không ảnh hưởng luật
     -> lỗi: 2 ghế ở hai bên lối đi (vd ghế cuối khối 2 và ghế đầu khối 4)
     vẫn bị coi là "liền nhau" nên có thể chọn xen kẽ qua lối đi.
     BÂY GIỜ: cụm = ĐÚNG các khối hiển thị (getVisualBlocks) - tức lối đi
     vẽ trên màn hình chính là ranh giới cụm thật. Nhờ vậy 2 ghế cách nhau
     bởi lối đi luôn nằm ở 2 cụm khác nhau -> không thể chọn liền/ghép cặp
     xuyên qua lối đi được nữa (áp dụng cho cả luật "không để ghế lẻ",
     "cụm 2 ghế phải chọn trọn" và tính năng "chọn ghế liền nhau"). Phải
     khớp tuyệt đối với buildVisualBlocks() ở BookingService.java. */
  function buildRowGroups(rowData) {
    const seats = [...rowData.seats].sort((a, b) => a.soGhe - b.soGhe);
    return getVisualBlocks(seats);
  }

  function indexSeatmap() {
    groupsByRow = new Map();
    if (!seatmap) return;
    seatmap.rows.forEach((rowData) => {
      groupsByRow.set(rowData.row, buildRowGroups(rowData));
    });
  }

  async function fetchSeatMap() {
    try {
      const res = await fetch(`/api/seatmap/${showtimeId}`);
      seatmap = await res.json();
    } catch (e) {
      showToast('Không tải được sơ đồ ghế, vui lòng thử lại.', 'err');
      return;
    }
    indexSeatmap();
    el('priceHint').textContent = `${fmt(Number(seatmap.price) || 0)}/vé · tối đa ${MAX_COUNT} người`;

    if (!seatmap.rows || seatmap.rows.length === 0) {
      // API trả về hợp lệ nhưng phòng chiếu này chưa có ghế nào trong DB
      // (bảng Seat không có dòng nào ứng với RoomID của suất chiếu) ->
      // báo rõ thay vì để trắng màn hình khó hiểu.
      el('seatmapInner').innerHTML =
        '<p style="padding:24px;text-align:center;color:#a8a8ba">'
        + 'Phòng chiếu này (RoomID ' + (seatmap.roomId ?? '?') + ') chưa có sơ đồ ghế trong hệ thống. '
        + 'Vui lòng liên hệ quản trị viên để thêm ghế cho phòng, hoặc chọn suất chiếu khác.</p>';
      el('ruleNote').textContent = '';
      el('confirmBtn').disabled = true;
      return;
    }

    renderAll();
  }

  function seatPrice() {
    return Number(seatmap?.price) || 0;
  }

  /* ─── Luật chọn ghế (đồng bộ với BookingService.java ở server, mô
     phỏng đúng cách các rạp thật CGV/Lotte áp dụng):
       1. Ghế ở 2 bên lối đi (ranh giới cụm hiển thị 2-4-4-2) KHÔNG được
          coi là liền nhau — mỗi cụm chỉ tính trong phạm vi 1 khối hiển
          thị, không xét xuyên qua lối đi.
       2. Cụm chỉ có 2 ghế (ghế đôi bị lối đi/tường kẹp 2 bên) phải chọn
          trọn cả 2, không được chọn lẻ 1 ghế.
       3. Không được để trống 1 ghế lẻ bị kẹp giữa 2 ghế "đã có chủ" ở cả
          2 bên trong cùng 1 cụm — "đã có chủ" = ghế bạn đang chọn HOẶC
          ghế đã có người mua (sold). Khoảng trống từ 2 ghế trở lên vẫn
          được để trống bình thường (nhóm khách sau vẫn đặt được).
       4. Đặt đúng 2 vé: bắt buộc 2 ghế phải liền kề nhau (cùng 1 cụm,
          2 vị trí sát nhau) — không được chọn 2 ghế rời rạc dù không
          tạo ra ghế lẻ nào (xem placeBrush/handleSeatClick).
     Không giới hạn chọn ghế ở nhiều hàng/nhiều vị trí khác nhau khi số
     vé khác 2 — rạp thật không cấm việc này (không có luật "đường
     thẳng/đường chéo"). ─── */
  function computeGaps() {
    const gapSeatIds = new Set();
    const invalidSeatIds = new Set();
    if (!seatmap) return { gapSeatIds, invalidSeatIds };

    groupsByRow.forEach((groups) => {
      groups.forEach((group) => {
        const selectedInGroup = group.filter((s) => selectedSeats.has(s.seatId));
        if (selectedInGroup.length === 0) return;

        if (group.length === 2 && selectedInGroup.length === 1) {
          invalidSeatIds.add(selectedInGroup[0].seatId);
          const partner = group.find((s) => s.seatId !== selectedInGroup[0].seatId);
          if (partner) gapSeatIds.add(partner.seatId);
          return;
        }

        group.forEach((seat, i) => {
          if (seat.sold || selectedSeats.has(seat.seatId)) return; // chỉ xét ghế còn trống

          const left = i > 0 ? group[i - 1] : null;
          const right = i < group.length - 1 ? group[i + 1] : null;
          const leftSelected = !!left && selectedSeats.has(left.seatId);
          const leftOccupied = !!left && (left.sold || leftSelected);
          const rightSelected = !!right && selectedSeats.has(right.seatId);
          const rightOccupied = !!right && (right.sold || rightSelected);

          if (leftOccupied && rightOccupied && (leftSelected || rightSelected)) {
            gapSeatIds.add(seat.seatId);
            if (leftSelected) invalidSeatIds.add(left.seatId);
            if (rightSelected) invalidSeatIds.add(right.seatId);
          }
        });
      });
    });
    return { gapSeatIds, invalidSeatIds };
  }

  function computeState() {
    const { gapSeatIds, invalidSeatIds } = computeGaps();
    return { gapSeatIds, invalidSeatIds, lockedSeatIds: computeLockedSeatIds() };
  }

  /* ─── Khoá ghế theo số người, mô phỏng đúng ảnh mẫu CGV thật:
       - Đi 1 người: khoá cả 2 cụm rìa (2 ghế ngoài cùng mỗi bên) VÀ khoá
         2 ghế ở giữa mỗi khối 4 ghế — chỉ chừa lại 2 ghế ngoài cùng của
         khối đó (vd khối [3,4,5,6] chỉ mở 3 và 6, khoá 4,5).
       - Đi 3 người: chỉ khoá 2 cụm rìa, khối giữa mở hết bình thường.
       - Đi 2 người hoặc từ 4 người trở lên: không khoá gì.
     Hàng nào <=6 ghế (không chia khối rìa riêng, xem getVisualBlocks)
     thì không áp dụng khoá. ─── */
  function computeLockedSeatIds() {
    const locked = new Set();
    if (!seatmap) return locked;
    seatmap.rows.forEach((rowData) => {
      const sortedSeats = [...rowData.seats].sort((a, b) => a.soGhe - b.soGhe);
      const blocks = getVisualBlocks(sortedSeats);
      if (blocks.length < 4) return; // hàng không chia khối rìa riêng (<=6 ghế)

      if (count === 1) {
        blocks[0].forEach((s) => locked.add(s.seatId));
        blocks[blocks.length - 1].forEach((s) => locked.add(s.seatId));
        for (let bi = 1; bi < blocks.length - 1; bi++) {
          const block = blocks[bi];
          for (let i = 1; i < block.length - 1; i++) locked.add(block[i].seatId);
        }
      } else if (count === 3) {
        blocks[0].forEach((s) => locked.add(s.seatId));
        blocks[blocks.length - 1].forEach((s) => locked.add(s.seatId));
      }
      // count === 2 hoặc count >= 4: không khoá gì
    });
    return locked;
  }

  function renderAll() {
    const state = computeState();
    renderSeatMap(state);
    renderProgress(state);
    renderRuleNote(state);
    renderBottomBar(state);
    renderVipBanner();
  }

  /* ─── "Chọn ghế liền nhau" (brush): người dùng chọn trước sẽ muốn mấy
     ghế liền kề, rồi bấm vào 1 ô trống bất kỳ — hệ thống tự chọn đúng số
     ghế đó liền nhau ngay tại vị trí bấm (ưu tiên kéo sang phải trong
     cùng cụm, không đủ chỗ thì kéo dần sang trái). Không đủ chỗ trống
     liền nhau ở vị trí đó thì báo lỗi.

     Cỡ nhóm được phép chọn phụ thuộc vào số vé (đi N người) — PHẢI khớp
     luật ở server (validateNoIsolatedSeat trong BookingService.java):
       - Đi 1 người: chỉ được chọn 1 ghế (giữ nguyên như cũ).
       - Đi 2 người: bắt buộc ghép đúng 1 nhóm 2 ghế liền nhau.
       - Đi 3 người: bắt buộc ghép đúng 1 nhóm 3 ghế liền nhau (không
         được ghép rời kiểu 1+2).
       - Từ 4 người trở lên: mỗi lượt bấm chỉ ghép được nhóm 2, 3 hoặc 4
         ghế liền nhau (không bao giờ chọn lẻ từng ghế 1 một); có thể
         ghép nhiều lượt/nhiều cụm ở các vị trí khác nhau miễn tổng vừa
         đủ số vé, nhưng không được để dư đúng 1 vé lẻ không ghép được
         nhóm nào (vd đi 5 người: chỉ ghép được 2 hoặc 3 mỗi lượt vì ghép
         4 sẽ dư 1; đi 8 người: ghép được 2, 3 hoặc 4 mỗi lượt).
     Đã bỏ hẳn lựa chọn ghép 5 ghế liền nhau trong 1 lượt bấm. ─── */
  function isBrushLocked(size, cnt) {
    if (size > cnt) return true;
    if (cnt === 1) return size !== 1; // đi 1 người: chỉ được size 1
    if (size === 1) return true; // từ 2 người trở lên: không chọn lẻ từng ghế 1
    const remainder = cnt - size;
    return remainder === 1; // ghép xong mà dư đúng 1 người lẻ thì không hợp lệ
  }

  function allowedBrushSizes(cnt) {
    const sizes = [];
    for (let size = 1; size <= BRUSH_MAX; size++) {
      if (!isBrushLocked(size, cnt)) sizes.push(size);
    }
    return sizes;
  }

  function joinSizesVi(sizes) {
    if (sizes.length === 0) return '';
    if (sizes.length === 1) return `${sizes[0]} ghế`;
    return sizes.slice(0, -1).join(', ') + ' hoặc ' + sizes[sizes.length - 1] + ' ghế';
  }

  function defaultBrushSizeFor(cnt) {
    const sizes = allowedBrushSizes(cnt);
    return sizes.length ? sizes[0] : Math.min(BRUSH_MAX, cnt);
  }

  function renderBrushOptions() {
    const wrap = el('brushOptions');
    wrap.innerHTML = '';
    for (let size = 1; size <= BRUSH_MAX; size++) {
      const locked = isBrushLocked(size, count);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'brush-opt' + (brushSize === size ? ' active' : '') + (locked ? ' locked' : '');
      btn.disabled = locked;
      btn.title = locked
        ? `Đi ${count} người: không thể ghép ${size} ghế liền nhau trong 1 lượt chọn`
        : `${size} ghế liền nhau`;
      for (let i = 0; i < size; i++) {
        const sq = document.createElement('span');
        sq.className = 'sq';
        btn.appendChild(sq);
      }
      if (!locked) btn.onclick = () => { brushSize = size; renderBrushOptions(); };
      wrap.appendChild(btn);
    }
  }

  function findGroupOf(seatId) {
    const row = seatRow(seatId);
    const groups = groupsByRow.get(row) || [];
    return groups.find((g) => g.some((s) => s.seatId === seatId));
  }

  function placeBrush(seatId) {
    const remaining = count - selectedSeats.size;
    if (remaining <= 0) {
      showToast(`Bạn đã chọn đủ ${count} ghế. Bỏ chọn bớt trước khi chọn ghế khác.`, 'err');
      return;
    }
    const size = Math.min(brushSize, remaining);
    if (count > 1 && remaining - size === 1) {
      showToast(`Ghép ${size} ghế lúc này sẽ dư đúng 1 vé lẻ không thể ghép nhóm, vui lòng chọn cỡ nhóm khác trước.`, 'err');
      return;
    }
    const lockedSeatIds = computeLockedSeatIds();
    const group = findGroupOf(seatId);
    if (!group) return;
    const clickIdx = group.findIndex((s) => s.seatId === seatId);

    const isFree = (s) => !s.sold && !selectedSeats.has(s.seatId) && !lockedSeatIds.has(s.seatId);
    let chosen = null;
    for (let offset = 0; offset < size && !chosen; offset++) {
      const start = clickIdx - offset;
      const end = start + size - 1;
      if (start < 0 || end > group.length - 1) continue;
      const run = group.slice(start, end + 1);
      if (run.every(isFree)) chosen = run;
    }

    if (!chosen) {
      showToast(`Không đủ ${size} ghế trống liền nhau tại vị trí này, thử vị trí khác.`, 'err');
      return;
    }
    chosen.forEach((s) => selectedSeats.add(s.seatId));
    renderAll();
  }

  /* Bỏ chọn 1 ghế đã chọn (đi >1 người): bỏ LUÔN CẢ NHÓM liền nhau đang
     chọn chứa ghế đó (không chỉ 1 ghế), tránh còn sót lại ghế lẻ rồi lượt
     ghép tiếp theo lại nối nó với 1 ghế không liền kề. */
  function removeSelectedRun(seatId) {
    const group = findGroupOf(seatId);
    if (!group) { selectedSeats.delete(seatId); return; }
    const idx = group.findIndex((s) => s.seatId === seatId);
    let start = idx;
    let end = idx;
    while (start > 0 && selectedSeats.has(group[start - 1].seatId)) start--;
    while (end < group.length - 1 && selectedSeats.has(group[end + 1].seatId)) end++;
    for (let i = start; i <= end; i++) selectedSeats.delete(group[i].seatId);
  }

  function handleSeatClick(seatId) {
    if (selectedSeats.has(seatId)) {
      if (count > 1) {
        removeSelectedRun(seatId);
      } else {
        selectedSeats.delete(seatId);
      }
      renderAll();
      return;
    }
    if (computeLockedSeatIds().has(seatId)) {
      showToast('Ghế này đang bị khoá với số người hiện tại, vui lòng chọn ghế khác.', 'err');
      return;
    }
    placeBrush(seatId);
  }

  function renderVipBanner() {
    const seatsSorted = [...selectedSeats];
    const hasVip = seatsSorted.some((id) => VIP_ROWS.has(seatRow(id)));
    if (hasVip && !prevHasVip) vipBannerDismissed = false; // vừa mới có ghế VIP -> hiện lại banner
    prevHasVip = hasVip;
    el('vipBanner').style.display = hasVip && !vipBannerDismissed ? 'flex' : 'none';
  }

  /* Chia MỘT HÀNG thành các khối hiển thị kiểu rạp thật: 2 ghế | 4 ghế | 4
     ghế | 2 ghế, có lối đi (khoảng trắng) giữa các khối — giống sơ đồ CGV/
     Lotte trong ảnh mẫu. `groupsByRow` (buildRowGroups) gọi lại ĐÚNG hàm
     này nên lối đi vẽ ở đây chính là ranh giới cụm dùng để tính luật chọn
     ghế (không để trống ghế lẻ, cụm 2 ghế, ghép liền nhau...) — đổi cách
     chia khối ở đây thì luật chọn ghế cũng đổi theo. Hàng ít ghế (<=6) thì
     không chia lối đi, hiển thị liền một khối. Phải khớp tuyệt đối với
     buildVisualBlocks() ở BookingService.java. */
  function getVisualBlocks(sortedSeats) {
    const total = sortedSeats.length;
    const edge = 2;
    const remaining = total - edge * 2;
    let sizes;
    if (total <= 6 || remaining <= 0) {
      sizes = [total];
    } else {
      const half = Math.ceil(remaining / 2);
      sizes = [edge, half, remaining - half, edge];
    }
    const blocks = [];
    let idx = 0;
    sizes.forEach((size) => {
      if (size <= 0) return;
      blocks.push(sortedSeats.slice(idx, idx + size));
      idx += size;
    });
    return blocks;
  }

  function renderSeatMap(state) {
    if (!seatmap) return;
    const container = el('seatmapInner');
    container.innerHTML = '';

    seatmap.rows.forEach((rowData) => {
      const row = rowData.row;
      const isVip = VIP_ROWS.has(row);
      const sortedSeats = [...rowData.seats].sort((a, b) => a.soGhe - b.soGhe);
      const visualBlocks = getVisualBlocks(sortedSeats);

      const rowEl = document.createElement('div');
      rowEl.className = 'row';

      const label1 = document.createElement('span');
      label1.className = 'row-label' + (isVip ? ' vip' : '');
      label1.textContent = row;
      rowEl.appendChild(label1);

      const groupsEl = document.createElement('div');
      groupsEl.className = 'groups';

      visualBlocks.forEach((block) => {
        const groupEl = document.createElement('div');
        groupEl.className = 'group';

        block.forEach((seat) => {
          const seatEl = document.createElement('div');
          const isSold = seat.sold;
          const isSel = selectedSeats.has(seat.seatId);
          const isLocked = !isSold && !isSel && state.lockedSeatIds.has(seat.seatId);
          const isGap = !isSold && !isSel && !isLocked && state.gapSeatIds.has(seat.seatId);
          const isInvalidSel = isSel && state.invalidSeatIds.has(seat.seatId);
          seatEl.className = 'seat'
            + (isSold ? ' sold' : isVip ? ' vip' : '')
            + (isSel ? ' selected' : '')
            + (isLocked ? ' locked' : '')
            + (isGap ? ' orphan' : '')
            + (isInvalidSel ? ' invalid' : '');
          seatEl.textContent = isSold ? '' : seat.soGhe;
          seatEl.title = isLocked ? `${seat.seatId} — ghế rìa chỉ dành cho đi 1-2 người` : seat.seatId;
          if (!isSold && !isLocked) seatEl.onclick = () => handleSeatClick(seat.seatId);
          groupEl.appendChild(seatEl);
        });

        if (groupEl.children.length > 0) groupsEl.appendChild(groupEl);
      });

      rowEl.appendChild(groupsEl);

      const label2 = document.createElement('span');
      label2.className = 'row-label' + (isVip ? ' vip' : '');
      label2.textContent = row;
      rowEl.appendChild(label2);

      container.appendChild(rowEl);
    });
  }

  function renderProgress(state) {
    const badge = el('progressBadge');
    badge.textContent = `Đã chọn ${selectedSeats.size}/${count} ghế`;
    const isFull = selectedSeats.size === count;
    const isValid = state.invalidSeatIds.size === 0;
    badge.className = 'progress-badge' + (isFull && isValid ? ' ready' : isFull && !isValid ? ' warn' : '');
  }

  function renderRuleNote(state) {
    const note = el('ruleNote');
    if (state.invalidSeatIds.size > 0) {
      note.className = 'rule-note warn';
      note.textContent = '⚠ Ghế bạn chọn đang để trống 1 ghế lẻ (viền vàng) bị kẹp giữa 2 nhóm khách — hãy chọn nốt ghế đó, hoặc bỏ chọn để đổi vị trí khác.';
      return;
    }
    if (count === 1) {
      note.className = 'rule-note';
      note.textContent = state.lockedSeatIds.size > 0
        ? `Đi 1 người: chỉ chọn được ghế ngoài cùng của mỗi khối ghế giữa và không được chọn 2 cụm rìa (ô khoá, có gạch chéo) — hạn chế để lại ghế lẻ khó bán cho nhóm sau.`
        : `Đi 1 người: chọn 1 ghế bất kỳ còn trống.`;
      return;
    }
    if (count === 2) {
      note.className = 'rule-note';
      note.textContent = `Đặt 2 vé: bắt buộc chọn 2 ghế liền kề nhau trong cùng 1 dãy — không được chọn 2 ghế cách nhau bởi lối đi hoặc ở 2 vị trí rời rạc. Bấm vào 1 ghế trống, hệ thống sẽ tự ghép ghế bên cạnh còn trống.`;
      return;
    }
    if (count === 3) {
      const edgeLockText = state.lockedSeatIds.size > 0
        ? ` 2 cụm ghế rìa mỗi hàng (ô khoá, có gạch chéo) chỉ dành cho khách đi 1-2 người nên không chọn được — vui lòng chọn ở khối ghế giữa.`
        : '';
      note.className = 'rule-note';
      note.textContent = `Đặt 3 vé: bắt buộc ghép trọn 1 lần đúng 3 ghế liền nhau trong cùng 1 khối, không được ghép rời (vd 1+2).${edgeLockText} Ghế cách nhau bởi lối đi không tính là liền nhau.`;
      return;
    }
    const sizesText = joinSizesVi(allowedBrushSizes(count));
    note.className = 'rule-note';
    note.textContent = `Mua tối đa ${MAX_COUNT} vé/lượt. Mỗi lượt chọn chỉ ghép được nhóm ${sizesText} liền nhau (không chọn lẻ từng ghế 1) — có thể chọn nhiều cụm ở các vị trí khác nhau, miễn tổng vừa đủ ${count} ghế. Không được để trống 1 ghế lẻ bị kẹp giữa ghế bạn chọn và ghế đã có người mua. Ghế cách nhau bởi lối đi không tính là liền nhau; cụm ghế đôi (2 ghế bị lối đi kẹp 2 bên) phải chọn trọn cả 2 ghế.`;
  }

  function renderBottomBar(state) {
    const bar = el('bottombar');
    if (selectedSeats.size === 0) { bar.className = 'bottombar'; return; }
    bar.className = 'bottombar show';

    const seatsSorted = [...selectedSeats].sort();
    const total = seatsSorted.length * seatPrice();
    const hasVip = seatsSorted.some((id) => VIP_ROWS.has(seatRow(id)));

    el('bbSeatsLine').innerHTML = `Ghế đã chọn: <span style="color:var(--gold);">${seatsSorted.join(', ')}</span>`
      + (hasVip ? ' <span style="font-size:10px;font-weight:700;padding:2px 6px;border-radius:6px;background:rgba(212,164,76,.15);color:var(--gold);margin-left:4px;">có VIP</span>' : '');
    el('bbCountLine').textContent = `${selectedSeats.size}/${count} vé`;
    el('bbTotal').textContent = `Tổng: ${fmt(total)}`;

    const ready = selectedSeats.size === count && state.invalidSeatIds.size === 0;
    el('confirmBtn').disabled = !ready;
    el('confirmBtn').textContent = ready ? 'Xác Nhận →'
      : state.invalidSeatIds.size > 0 ? 'Đang để trống 1 ghế lẻ'
        : `Chọn thêm ${count - selectedSeats.size} ghế`;
  }

  function goToPayment() {
    const state = computeState();
    if (selectedSeats.size !== count || state.invalidSeatIds.size > 0) return;
    const seatsParam = [...selectedSeats].sort().join(',');
    const url = `/DatVe/ThanhToan.html?movieId=${movieId}&showtimeId=${showtimeId}`
      + `&time=${encodeURIComponent(time)}&date=${encodeURIComponent(date)}`
      + `&seats=${encodeURIComponent(seatsParam)}`;
    window.location.href = url;
  }

  el('decBtn').onclick = () => {
    if (count <= 1) return;
    count -= 1; el('countVal').textContent = count;
    brushSize = defaultBrushSizeFor(count);
    selectedSeats = new Set(); renderBrushOptions(); renderAll();
  };
  el('incBtn').onclick = () => {
    if (count >= MAX_COUNT) return;
    count += 1; el('countVal').textContent = count;
    brushSize = defaultBrushSizeFor(count);
    selectedSeats = new Set(); renderBrushOptions(); renderAll();
  };
  el('clearBtn').onclick = () => { selectedSeats = new Set(); renderAll(); };
  el('confirmBtn').onclick = goToPayment;
  el('vipBannerClose').onclick = () => { vipBannerDismissed = true; el('vipBanner').style.display = 'none'; };

  el('countVal').textContent = count;
  renderBrushOptions();
  loadMovieBar();
  fetchSeatMap();
})();