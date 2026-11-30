/*!
 * Chatbot cho website bán hàng — 1 file duy nhất, không cần thư viện.
 * Cách dùng: chép file này vào thư mục web, rồi thêm trước </body> của mỗi trang:
 *     <script src="chatbot.js"></script>
 * Chỉnh phần CONFIG bên dưới cho đúng với shop của bạn.
 */
(function () {
  'use strict';

  /* ===================== CONFIG — SỬA Ở ĐÂY ===================== */
  var CONFIG = {
    botName: 'Trợ lý Shop',
    shopName: 'Shop Quân Áo Hoàng Tuấn',                 // tên shop
    color: '#0d6efd',                 // màu chủ đạo
    phone: '0900 000 000',            // số hotline
    email: 'shopquanaoHT@example.com',
    hours: '8:00 – 21:00 hằng ngày',
    greeting: 'Xin chào! 👋 Mình là trợ lý ảo của shop. Mình có thể giúp gì cho bạn?',

    // Danh mục sản phẩm — sửa theo web của bạn (link trỏ tới trang tương ứng)
    products: [
      { name: 'Áo thun',     keywords: ['ao', 'ao thun', 'shirt'],        price: 'từ 150.000đ', url: 'index.html#ao' },
      { name: 'Áo khoác',    keywords: ['ao khoac', 'khoac', 'jacket', 'ak'], price: 'từ 350.000đ', url: 'index.html#ak' }
    ],

    // Câu hỏi thường gặp: keywords (không dấu, chữ thường) → câu trả lời
    faq: [
      { q: 'Phí vận chuyển',  keywords: ['ship', 'van chuyen', 'giao hang', 'phi giao', 'freeship'],
        a: 'Shop giao hàng toàn quốc. Phí ship từ 20.000đ, miễn phí cho đơn từ 500.000đ. Thời gian nhận hàng 2–4 ngày.' },
      { q: 'Đổi trả',         keywords: ['doi tra', 'hoan tien', 'bao hanh', 'doi size', 'tra hang'],
        a: 'Bạn được đổi size/mẫu trong 7 ngày kể từ khi nhận hàng, sản phẩm còn nguyên tem mác, chưa giặt.' },
      { q: 'Thanh toán',      keywords: ['thanh toan', 'cod', 'chuyen khoan', 'tra tien', 'momo'],
        a: 'Shop nhận thanh toán khi nhận hàng (COD) hoặc chuyển khoản ngân hàng.' },
      { q: 'Chọn size',       keywords: ['size', 'kich co', 'can nang', 'chieu cao', 'mac vua'],
        a: 'Bạn cho mình biết chiều cao và cân nặng, mình gợi ý size nhé. Ví dụ: 1m70, 65kg → size M. Hoặc xem bảng size ở trang chi tiết sản phẩm.' },
      { q: 'Giờ mở cửa',      keywords: ['gio', 'mo cua', 'dia chi', 'cua hang'],
        a: function () { return 'Shop làm việc ' + CONFIG.hours + '.'; } },
      { q: 'Liên hệ',         keywords: ['lien he', 'hotline', 'sdt', 'so dien thoai', 'email', 'nhan vien', 'tu van'],
        a: function () { return 'Bạn liên hệ hotline ' + CONFIG.phone + ' hoặc email ' + CONFIG.email + ' nhé.'; } },
      { q: 'Đơn hàng / giỏ hàng', keywords: ['gio hang', 'don hang', 'dat hang', 'mua', 'order'],
        a: 'Bạn chọn sản phẩm → bấm “Thêm vào giỏ” → vào trang Giỏ hàng để kiểm tra và đặt hàng. Cần đăng nhập để thanh toán.' },
      { q: 'Tài khoản',       keywords: ['dang nhap', 'dang ky', 'tai khoan', 'quen mat khau', 'mat khau'],
        a: 'Bạn dùng nút Đăng nhập / Đăng ký ở góc trên của trang. Nếu quên mật khẩu hãy liên hệ shop để được hỗ trợ.' }
    ],

    quickReplies: ['Xem sản phẩm', 'Phí vận chuyển', 'Đổi trả', 'Chọn size', 'Liên hệ'],

    // (Tuỳ chọn) Nối với AI thật: đặt URL backend của bạn, nhận POST {message, history} → trả {reply}.
    // KHÔNG để API key trong file JS này; key phải nằm ở server.
    aiEndpoint: '',

    fallback: 'Mình chưa hiểu rõ câu hỏi này 😅. Bạn thử chọn một mục bên dưới hoặc gọi hotline nhé.'
  };
  /* =============================================================== */

  // Bỏ dấu tiếng Việt để so khớp từ khoá
  function norm(s) {
    return String(s).toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/đ/g, 'd').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function has(text, kw) { return (' ' + text + ' ').indexOf(' ' + kw + ' ') !== -1 || (kw.length > 3 && text.indexOf(kw) !== -1); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var history = [];

  // ---------- Bộ não rule-based ----------
  function answer(raw) {
    var t = norm(raw), i, j;
    if (!t) return null;

    if (/^(hi|hello|alo|xin chao|chao|hey)\b/.test(t)) return { html: esc(CONFIG.greeting) };
    if (/\b(cam on|thanks|thank)\b/.test(t)) return { html: 'Không có chi ạ! Cần gì cứ nhắn mình nhé 😊' };

    // Gợi ý size theo chiều cao / cân nặng
    var h = raw.match(/(?:1m|1\.|1,)\s?(\d{2})/) || raw.match(/\b(1[4-9]\d)\s?cm/i);
    var w = raw.match(/(\d{2,3})\s?kg/i);
    if (h && w) {
      var cm = h[1].length === 2 ? 100 + parseInt(h[1], 10) : parseInt(h[1], 10);
      var kg = parseInt(w[1], 10);
      var size = kg < 52 ? 'S' : kg < 62 ? 'M' : kg < 72 ? 'L' : kg < 82 ? 'XL' : 'XXL';
      return { html: 'Với ' + cm + 'cm / ' + kg + 'kg, mình gợi ý <b>size ' + size + '</b>. Nếu thích mặc rộng, bạn tăng 1 size nhé.' };
    }

    // Sản phẩm
    if (has(t, 'san pham') || has(t, 'xem hang') || has(t, 'xem san pham')) {
      return { html: 'Shop đang có:<br>' + CONFIG.products.map(function (p) {
        return '• <a href="' + esc(p.url) + '">' + esc(p.name) + '</a> — ' + esc(p.price);
      }).join('<br>') };
    }
    var bp = null, bpScore = 0;
    for (i = 0; i < CONFIG.products.length; i++) {
      for (j = 0; j < CONFIG.products[i].keywords.length; j++) {
        var kw = CONFIG.products[i].keywords[j];
        if (has(t, kw) && kw.length > bpScore) { bpScore = kw.length; bp = CONFIG.products[i]; }
      }
    }
    if (bp) return { html: '<a href="' + esc(bp.url) + '">' + esc(bp.name) + '</a> đang có giá ' + esc(bp.price) + '. Bạn bấm vào để xem mẫu nhé!' };

    // FAQ — chọn mục khớp nhiều từ khoá nhất
    var best = null, bestScore = 0;
    CONFIG.faq.forEach(function (f) {
      var score = 0;
      f.keywords.forEach(function (k) { if (has(t, k)) score += k.length; });
      if (score > bestScore) { bestScore = score; best = f; }
    });
    if (best) return { html: esc(typeof best.a === 'function' ? best.a() : best.a) };
    return null;
  }

  function askAI(text) {
    return fetch(CONFIG.aiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, history: history.slice(-10) })
    }).then(function (r) { return r.json(); })
      .then(function (d) { return d && d.reply ? { html: esc(d.reply).replace(/\n/g, '<br>') } : null; });
  }

  // ---------- Giao diện ----------
  var css = '' +
    '#tc-bot-btn{position:fixed;right:20px;bottom:20px;width:58px;height:58px;border-radius:50%;border:0;background:' + CONFIG.color + ';color:#fff;font-size:26px;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.25);z-index:99998;transition:transform .15s}' +
    '#tc-bot-btn:hover{transform:scale(1.07)}' +
    '#tc-bot{position:fixed;right:20px;bottom:90px;width:360px;max-width:calc(100vw - 24px);height:520px;max-height:calc(100vh - 110px);background:#fff;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.3);display:none;flex-direction:column;overflow:hidden;z-index:99999;font:14px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#222}' +
    '#tc-bot.open{display:flex}' +
    '#tc-bot header{background:' + CONFIG.color + ';color:#fff;padding:12px 14px;display:flex;align-items:center;justify-content:space-between}' +
    '#tc-bot header b{font-size:15px}#tc-bot header small{display:block;opacity:.85;font-size:12px}' +
    '#tc-bot header button{background:none;border:0;color:#fff;font-size:22px;cursor:pointer;line-height:1}' +
    '#tc-msgs{flex:1;overflow-y:auto;padding:12px;background:#f5f6f8;display:flex;flex-direction:column;gap:8px}' +
    '.tc-m{max-width:82%;padding:8px 12px;border-radius:14px;word-wrap:break-word}' +
    '.tc-m a{color:inherit;text-decoration:underline}' +
    '.tc-bot-m{background:#fff;align-self:flex-start;border-bottom-left-radius:4px;box-shadow:0 1px 2px rgba(0,0,0,.08)}' +
    '.tc-user-m{background:' + CONFIG.color + ';color:#fff;align-self:flex-end;border-bottom-right-radius:4px}' +
    '#tc-chips{display:flex;gap:6px;flex-wrap:wrap;padding:8px 12px 0;background:#f5f6f8}' +
    '#tc-chips button{border:1px solid ' + CONFIG.color + ';background:#fff;color:' + CONFIG.color + ';border-radius:16px;padding:4px 10px;font-size:12.5px;cursor:pointer}' +
    '#tc-chips button:hover{background:' + CONFIG.color + ';color:#fff}' +
    '#tc-form{display:flex;gap:8px;padding:10px;border-top:1px solid #e5e7eb;background:#fff}' +
    '#tc-in{flex:1;border:1px solid #d1d5db;border-radius:20px;padding:8px 14px;font-size:14px;outline:none}' +
    '#tc-in:focus{border-color:' + CONFIG.color + '}' +
    '#tc-form button{border:0;background:' + CONFIG.color + ';color:#fff;border-radius:20px;padding:0 16px;cursor:pointer;font-size:14px}' +
    '.tc-typing{opacity:.6;font-style:italic}';

  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

    var btn = document.createElement('button');
    btn.id = 'tc-bot-btn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Mở chat'); btn.innerHTML = '💬';

    var box = document.createElement('div');
    box.id = 'tc-bot'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Chatbot');
    box.innerHTML =
      '<header><div><b>' + esc(CONFIG.botName) + '</b><small>' + esc(CONFIG.shopName) + ' • trả lời tức thì</small></div>' +
      '<button type="button" id="tc-close" aria-label="Đóng">×</button></header>' +
      '<div id="tc-msgs" aria-live="polite"></div><div id="tc-chips"></div>' +
      '<form id="tc-form" autocomplete="off"><input id="tc-in" type="text" placeholder="Nhập câu hỏi..." maxlength="300"><button type="submit">Gửi</button></form>';
    document.body.appendChild(btn); document.body.appendChild(box);

    var msgs = box.querySelector('#tc-msgs'), chips = box.querySelector('#tc-chips'),
        form = box.querySelector('#tc-form'), input = box.querySelector('#tc-in');

    function add(html, who) {
      var d = document.createElement('div');
      d.className = 'tc-m ' + (who === 'user' ? 'tc-user-m' : 'tc-bot-m');
      d.innerHTML = html; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d;
    }
    function reply(res) {
      add(res ? res.html : esc(CONFIG.fallback + ' Hotline: ' + CONFIG.phone), 'bot');
      history.push({ role: 'assistant', content: res ? res.html.replace(/<[^>]+>/g, '') : CONFIG.fallback });
    }
    function send(text) {
      text = text.trim(); if (!text) return;
      add(esc(text), 'user'); history.push({ role: 'user', content: text });
      var res = answer(text);
      if (res || !CONFIG.aiEndpoint) { setTimeout(function () { reply(res); }, 350); return; }
      var typing = add('Đang trả lời…', 'bot'); typing.classList.add('tc-typing');
      askAI(text).then(function (r) { typing.remove(); reply(r); })
                 .catch(function () { typing.remove(); reply(null); });
    }

    CONFIG.quickReplies.forEach(function (q) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = q;
      b.onclick = function () { send(q); }; chips.appendChild(b);
    });

    function toggle(open) {
      box.classList.toggle('open', open);
      if (open) { if (!msgs.children.length) add(esc(CONFIG.greeting), 'bot'); setTimeout(function () { input.focus(); }, 50); }
    }
    btn.onclick = function () { toggle(!box.classList.contains('open')); };
    box.querySelector('#tc-close').onclick = function () { toggle(false); };
    form.onsubmit = function (e) { e.preventDefault(); var v = input.value; input.value = ''; send(v); };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
