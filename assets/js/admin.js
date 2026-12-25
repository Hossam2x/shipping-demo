/* لوحة صاحب الشركة — إضافة شحنات، تعديل الحالة، بحث ومتابعة */
(function () {
  var SES = 'shipdemo.admin';
  var loginView = document.getElementById('loginView');
  var panelView = document.getElementById('panelView');
  var loginForm = document.getElementById('loginForm');
  var loginErr = document.getElementById('loginErr');
  var pw = document.getElementById('pw');

  var search = document.getElementById('search');
  var chipsBox = document.getElementById('chips');
  var listBox = document.getElementById('shipList');
  var sheet = document.getElementById('sheet');
  var addForm = document.getElementById('addForm');
  var addBtn = document.getElementById('addBtn');

  var filter = 'all';
  var lastFocus = null;

  /* ---------- الدخول ---------- */
  function enter() {
    loginView.hidden = true;
    panelView.hidden = false;
    render();
  }

  if (sessionStorage.getItem(SES) === '1') enter();

  loginForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (pw.value === window.SITE.ownerPassword) {
      sessionStorage.setItem(SES, '1');
      loginErr.hidden = true;
      pw.removeAttribute('aria-invalid');
      pw.value = '';
      enter();
    } else {
      loginErr.hidden = false;
      pw.setAttribute('aria-invalid', 'true');
      pw.focus();
    }
  });

  pw.addEventListener('input', function () {
    if (!loginErr.hidden) { loginErr.hidden = true; pw.removeAttribute('aria-invalid'); }
  });

  document.getElementById('logoutBtn').addEventListener('click', function () {
    sessionStorage.removeItem(SES);
    panelView.hidden = true;
    loginView.hidden = false;
    pw.focus();
  });

  /* ---------- فلتر الحالات ---------- */
  function renderChips() {
    var html = '<button class="chip' + (filter === 'all' ? ' active' : '') + '" data-f="all" type="button">الكل</button>';
    Ship.STATUSES.forEach(function (s) {
      html += '<button class="chip' + (filter === s.id ? ' active' : '') + '" data-f="' + s.id + '" type="button">' + s.label + '</button>';
    });
    chipsBox.innerHTML = html;
    chipsBox.querySelectorAll('.chip').forEach(function (b) {
      b.addEventListener('click', function () {
        filter = b.getAttribute('data-f');
        renderChips();
        renderList();
      });
    });
  }

  /* ---------- الأرقام ---------- */
  function renderKpis(all) {
    var cod = 0, transit = 0, delivered = 0;
    all.forEach(function (s) {
      if (s.status === 'transit' || s.status === 'out') transit++;
      if (s.status === 'delivered') delivered++;
      if (s.status !== 'delivered' && s.status !== 'returned') cod += Number(s.cod || 0);
    });
    document.getElementById('kpiTotal').textContent = all.length;
    document.getElementById('kpiTransit').textContent = transit;
    document.getElementById('kpiDelivered').textContent = delivered;
    document.getElementById('kpiCod').textContent = cod.toLocaleString('ar-EG-u-nu-latn') + ' ج.م';
  }

  /* ---------- القايمة ---------- */
  function renderList() {
    var q = search.value.trim().toLowerCase();
    var all = Ship.list();
    renderKpis(all);

    var rows = all.filter(function (s) {
      if (filter !== 'all' && s.status !== filter) return false;
      if (!q) return true;
      return [s.code, s.recipient && s.recipient.name, s.recipient && s.recipient.phone,
              s.sender && s.sender.name, s.from, s.to, s.courier && s.courier.name]
        .join(' ').toLowerCase().indexOf(q) > -1;
    });

    if (!rows.length) {
      listBox.innerHTML = '<div class="empty">مفيش شحنات مطابقة. جرّب بحث تاني أو أضف شحنة جديدة.</div>';
      return;
    }

    listBox.innerHTML = rows.map(function (s) {
      var st = Ship.statusMeta(s.status);
      var opts = Ship.STATUSES.map(function (x) {
        return '<option value="' + x.id + '"' + (x.id === s.status ? ' selected' : '') + '>' + x.label + '</option>';
      }).join('');
      var phone = Ship.esc(s.recipient && s.recipient.phone);
      return '' +
        '<article class="ship">' +
          '<div class="ship-top">' +
            '<span class="status-badge ' + st.cls + '" style="font-size:12px;padding:5px 10px"><i></i>' + st.label + '</span>' +
            '<div class="code-pill">' + Ship.esc(s.code) + '</div>' +
          '</div>' +
          '<div class="who">' + Ship.esc(s.recipient && s.recipient.name) +
            (phone ? ' <span class="dim" style="font-weight:400">· <bdi dir="ltr">' + phone + '</bdi></span>' : '') +
          '</div>' +
          '<div class="meta">' + Ship.esc(s.from) + ' ← ' + Ship.esc(s.to) + '</div>' +
          '<div class="line2">' +
            '<select data-code="' + Ship.esc(s.code) + '" aria-label="تغيير حالة الشحنة ' + Ship.esc(s.code) + '">' + opts + '</select>' +
            '<span class="money">شحن <b>' + Ship.money(s.price) + '</b></span>' +
            '<span class="money">تحصيل <b>' + (Number(s.cod || 0) ? Ship.money(s.cod) : 'مدفوع') + '</b></span>' +
            '<span class="money">المندوب <b>' + Ship.esc(s.courier && s.courier.name) + '</b></span>' +
          '</div>' +
        '</article>';
    }).join('');

    listBox.querySelectorAll('select[data-code]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var code = sel.getAttribute('data-code');
        Ship.update(code, { status: sel.value });
        var st = Ship.statusMeta(sel.value);
        Ship.toast('حالة ' + code + ' بقت: ' + st.label);
        renderList();
      });
    });
  }

  function render() { renderChips(); renderList(); }

  search.addEventListener('input', renderList);

  /* ---------- إضافة شحنة ---------- */
  var statusSelect = document.getElementById('f-status');
  statusSelect.innerHTML = Ship.STATUSES.map(function (s) {
    return '<option value="' + s.id + '">' + s.label + '</option>';
  }).join('');

  /* --- تحقق الحقول: رسالة جنب كل حقل --- */
  var RULES = {
    'f-code':   { err: 'e-code',   msg: 'اكتب كود الشحنة.' },
    'f-sname':  { err: 'e-sname',  msg: 'اكتب اسم المرسل.' },
    'f-sphone': { err: 'e-sphone', msg: 'اكتب رقم المرسل.', phone: true },
    'f-rname':  { err: 'e-rname',  msg: 'اكتب اسم المستلم.' },
    'f-rphone': { err: 'e-rphone', msg: 'اكتب رقم المستلم.', phone: true },
    'f-from':   { err: 'e-from',   msg: 'اكتب مكان الإرسال.' },
    'f-to':     { err: 'e-to',     msg: 'اكتب مكان التسليم.' },
    'f-price':  { err: 'e-price',  msg: 'اكتب سعر الشحن.', number: true },
    'f-cname':  { err: 'e-cname',  msg: 'اكتب اسم المندوب.' },
    'f-cphone': { err: 'e-cphone', msg: 'اكتب رقم المندوب.', phone: true }
  };

  var ERRMAP = { 'f-code':'e-code', 'f-sname':'e-sname', 'f-sphone':'e-sphone', 'f-rname':'e-rname',
                 'f-rphone':'e-rphone', 'f-from':'e-from', 'f-to':'e-to', 'f-price':'e-price',
                 'f-cod':'e-cod', 'f-cname':'e-cname', 'f-cphone':'e-cphone' };

  function setErr(id, msg) {
    var input = document.getElementById(id), box = document.getElementById(ERRMAP[id]);
    box.textContent = msg;
    box.hidden = false;
    input.setAttribute('aria-invalid', 'true');
  }

  function clearErr(id) {
    var input = document.getElementById(id), box = document.getElementById(ERRMAP[id]);
    if (!input || !box) return;
    box.hidden = true;
    box.textContent = '';
    input.removeAttribute('aria-invalid');
  }

  function clearAllErrs() {
    Object.keys(ERRMAP).forEach(clearErr);
  }

  function digits(v) { return String(v || '').replace(/[^0-9]/g, ''); }

  function validate() {
    var firstBad = null;

    Object.keys(RULES).forEach(function (id) {
      var rule = RULES[id], el = document.getElementById(id), v = el.value.trim();
      var bad = null;
      if (!v) bad = rule.msg;
      else if (rule.phone && digits(v).length < 8) bad = 'الرقم لازم يكون ٨ أرقام على الأقل.';
      else if (rule.number && !(Number(v) >= 0)) bad = 'اكتب رقم أكبر من أو يساوي صفر.';
      if (bad) { setErr(id, bad); if (!firstBad) firstBad = el; }
      else clearErr(id);
    });

    var code = Ship.norm(document.getElementById('f-code').value);
    if (code && Ship.find(code)) {
      setErr('f-code', 'الكود ده مستخدم بالفعل — اختار كود تاني.');
      if (!firstBad) firstBad = document.getElementById('f-code');
    }

    var codEl = document.getElementById('f-cod');
    if (codEl.value.trim() && !(Number(codEl.value) >= 0)) {
      setErr('f-cod', 'الدفع عند الاستلام لازم يكون رقم أكبر من أو يساوي صفر.');
      if (!firstBad) firstBad = codEl;
    } else {
      clearErr('f-cod');
    }

    return firstBad;
  }

  Object.keys(ERRMAP).forEach(function (id) {
    var el = document.getElementById(id);
    el.addEventListener('input', function () { clearErr(id); });
  });

  function openSheet() {
    lastFocus = document.activeElement;
    addForm.reset();
    clearAllErrs();
    document.getElementById('f-code').value = Ship.nextCode();
    statusSelect.value = 'received';
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
    document.getElementById('f-code').focus();
  }

  function closeSheet() {
    sheet.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  addBtn.addEventListener('click', openSheet);
  document.getElementById('sheetClose').addEventListener('click', closeSheet);
  document.getElementById('sheetCancel').addEventListener('click', closeSheet);
  sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSheet(); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !sheet.hidden) closeSheet();
  });

  addForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = validate();
    if (bad) { bad.focus(); return; }

    var code = Ship.norm(document.getElementById('f-code').value);
    Ship.add({
      code: code,
      status: statusSelect.value,
      sender: {
        name: document.getElementById('f-sname').value.trim(),
        phone: document.getElementById('f-sphone').value.trim()
      },
      recipient: {
        name: document.getElementById('f-rname').value.trim(),
        phone: document.getElementById('f-rphone').value.trim()
      },
      from: document.getElementById('f-from').value.trim(),
      to: document.getElementById('f-to').value.trim(),
      price: Number(document.getElementById('f-price').value || 0),
      cod: Number(document.getElementById('f-cod').value || 0),
      courier: {
        name: document.getElementById('f-cname').value.trim(),
        phone: document.getElementById('f-cphone').value.trim()
      }
    });

    closeSheet();
    filter = 'all';
    render();
    Ship.toast('تمت إضافة الشحنة ' + code);
  });
})();
