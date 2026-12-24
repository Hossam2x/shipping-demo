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

  var filter = 'all';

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
      pw.value = '';
      enter();
    } else {
      loginErr.hidden = false;
    }
  });

  document.getElementById('logoutBtn').addEventListener('click', function () {
    sessionStorage.removeItem(SES);
    panelView.hidden = true;
    loginView.hidden = false;
  });

  /* ---------- فلتر الحالات ---------- */
  function renderChips() {
    var html = '<button class="chip' + (filter === 'all' ? ' active' : '') + '" data-f="all">الكل</button>';
    Ship.STATUSES.forEach(function (s) {
      html += '<button class="chip' + (filter === s.id ? ' active' : '') + '" data-f="' + s.id + '">' + s.label + '</button>';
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
  function money(n) {
    return Number(n || 0).toLocaleString('ar-EG-u-nu-latn') + ' ج.م';
  }

  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  function renderKpis(all) {
    var transit = 0, out = 0, delivered = 0;
    all.forEach(function (s) {
      if (s.status === 'transit') transit++;
      if (s.status === 'out') out++;
      if (s.status === 'delivered') delivered++;
    });

    setText('kpiTotal', all.length);
    setText('kpiTransit', transit);
    setText('kpiOut', out);
    setText('kpiDelivered', delivered);

    // الإيراد: سعر الشحن للشحنات المتسلمة بس. التحصيل (COD) مش إيراد.
    var r = Ship.revenue();
    setText('kpiRevToday', money(r.today));
    setText('kpiRevMonth', money(r.month));
    setText('kpiFee', money(r.fee));
    setText('kpiCod', money(r.cod));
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
      return '' +
        '<article class="ship">' +
          '<div class="ship-top">' +
            '<span class="status-badge ' + st.cls + '" style="font-size:12px;padding:5px 10px"><i></i>' + st.label + '</span>' +
            '<div class="code-pill">' + Ship.esc(s.code) + '</div>' +
          '</div>' +
          '<div class="who">' + Ship.esc(s.recipient && s.recipient.name) + ' <span class="dim" style="font-weight:400">· ' + Ship.esc(s.recipient && s.recipient.phone) + '</span></div>' +
          '<div class="meta">' + Ship.esc(s.from) + ' ← ' + Ship.esc(s.to) + '</div>' +
          '<div class="line2">' +
            '<select data-code="' + Ship.esc(s.code) + '" aria-label="تغيير الحالة">' + opts + '</select>' +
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

  function openSheet() {
    addForm.reset();
    document.getElementById('f-code').value = Ship.nextCode();
    statusSelect.value = 'received';
    sheet.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeSheet() {
    sheet.hidden = true;
    document.body.style.overflow = '';
  }

  document.getElementById('addBtn').addEventListener('click', openSheet);
  document.getElementById('sheetClose').addEventListener('click', closeSheet);
  document.getElementById('sheetCancel').addEventListener('click', closeSheet);
  sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSheet(); });

  addForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var code = Ship.norm(document.getElementById('f-code').value);
    if (!code) { Ship.toast('اكتب كود الشحنة'); return; }
    if (Ship.find(code)) { Ship.toast('الكود ده مستخدم بالفعل — اختار كود تاني'); return; }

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
