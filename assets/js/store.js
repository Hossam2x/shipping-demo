/* ==========================================================
   تخزين الشحنات (ديمو) — البيانات بتتحفظ على المتصفح نفسه
   ========================================================== */
(function () {
  var KEY = 'shipdemo.v1';

  var STATUSES = [
    { id: 'received',  label: 'استلمناها',        cls: 'st-received' },
    { id: 'transit',   label: 'في الطريق',        cls: 'st-transit' },
    { id: 'out',       label: 'خرجت للتسليم',     cls: 'st-out' },
    { id: 'delivered', label: 'اتسلمت',           cls: 'st-delivered' },
    { id: 'returned',  label: 'مرتجعة',           cls: 'st-returned' }
  ];

  function iso(daysAgo, h, m) {
    var d = new Date(2026, 11, 24, h || 10, m || 0, 0); // 24 ديسمبر 2026
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString();
  }

  var SEED = [
    {
      code: 'SH-10241', status: 'received',
      sender: { name: 'محمد عبد الرحمن', phone: '0100 000 0011' },
      recipient: { name: 'سارة إبراهيم', phone: '0100 000 0021' },
      from: 'الجيزة · الهرم', to: 'القاهرة · مدينة نصر',
      price: 85, cod: 450,
      courier: { name: 'محمود سيد', phone: '0100 000 0001' },
      createdAt: iso(1, 9, 40), updatedAt: iso(1, 9, 40)
    },
    {
      code: 'SH-10242', status: 'transit',
      sender: { name: 'أحمد فتحي', phone: '0100 000 0012' },
      recipient: { name: 'كريم مصطفى', phone: '0100 000 0022' },
      from: 'الإسكندرية · سيدي بشر', to: 'الجيزة · الدقي',
      price: 110, cod: 0,
      courier: { name: 'حسن العدل', phone: '0100 000 0002' },
      createdAt: iso(1, 12, 10), updatedAt: iso(0, 8, 25)
    },
    {
      code: 'SH-10243', status: 'out',
      sender: { name: 'نور الهدى شريف', phone: '0100 000 0013' },
      recipient: { name: 'هالة سمير', phone: '0100 000 0023' },
      from: 'القاهرة · المعادي', to: 'القاهرة · مصر الجديدة',
      price: 70, cod: 1250,
      courier: { name: 'مصطفى كامل', phone: '0100 000 0003' },
      createdAt: iso(2, 15, 5), updatedAt: iso(0, 10, 45)
    },
    {
      code: 'SH-10244', status: 'delivered',
      sender: { name: 'إسلام طارق', phone: '0100 000 0014' },
      recipient: { name: 'ياسمين فؤاد', phone: '0100 000 0024' },
      from: 'الجيزة · فيصل', to: 'الجيزة · ٦ أكتوبر',
      price: 65, cod: 0,
      courier: { name: 'محمود سيد', phone: '0100 000 0001' },
      createdAt: iso(3, 11, 20), updatedAt: iso(2, 17, 5), deliveredAt: iso(2, 17, 5)
    },
    {
      code: 'SH-10245', status: 'returned',
      sender: { name: 'شركة النور للتجارة', phone: '0100 000 0015' },
      recipient: { name: 'عمرو حسن', phone: '0100 000 0025' },
      from: 'القاهرة · العبور', to: 'الشرقية · الزقازيق',
      price: 95, cod: 2100,
      courier: { name: 'كريم عبده', phone: '0100 000 0004' },
      createdAt: iso(4, 13, 0), updatedAt: iso(3, 19, 30)
    },
    {
      code: 'SH-10240', status: 'delivered',
      sender: { name: 'أميرة شعبان', phone: '0100 000 0018' },
      recipient: { name: 'خالد منير', phone: '0100 000 0028' },
      from: 'الجيزة · الشيخ زايد', to: 'القاهرة · الزمالك',
      price: 95, cod: 890,
      courier: { name: 'مصطفى كامل', phone: '0100 000 0003' },
      createdAt: iso(1, 10, 0), updatedAt: iso(0, 10, 30), deliveredAt: iso(0, 10, 30)
    },
    {
      code: 'SH-10239', status: 'delivered',
      sender: { name: 'معرض الدلتا للأجهزة', phone: '0100 000 0019' },
      recipient: { name: 'ريم أشرف', phone: '0100 000 0029' },
      from: 'طنطا · البحر', to: 'القاهرة · شبرا',
      price: 130, cod: 0,
      courier: { name: 'كريم عبده', phone: '0100 000 0004' },
      createdAt: iso(29, 9, 0), updatedAt: iso(28, 12, 0), deliveredAt: iso(28, 12, 0)
    },
    {
      code: 'SH-10246', status: 'transit',
      sender: { name: 'منى صلاح', phone: '0100 000 0016' },
      recipient: { name: 'طارق عبد الله', phone: '0100 000 0026' },
      from: 'المنصورة · المشاية', to: 'القاهرة · وسط البلد',
      price: 120, cod: 780,
      courier: { name: 'حسن العدل', phone: '0100 000 0002' },
      createdAt: iso(0, 7, 15), updatedAt: iso(0, 9, 5)
    }
  ];

  function migrate(list) {
    var changed = false;
    list.forEach(function (s) {
      if (s.status === 'delivered' && !s.deliveredAt) {
        s.deliveredAt = s.updatedAt || new Date().toISOString();
        changed = true;
      }
    });
    // الديمو: ضمان وجود الشحنات التجريبية الأساسية (وإلا الأرقام هتفضل صفر)
    SEED.forEach(function (seed) {
      var has = list.some(function (s) { return norm(s.code) === norm(seed.code); });
      if (!has) { list.push(JSON.parse(JSON.stringify(seed))); changed = true; }
    });
    if (changed) write(list);
    return list;
  }

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) { write(SEED); return SEED.slice(); }
      var data = JSON.parse(raw);
      return migrate(Array.isArray(data) ? data : SEED.slice());
    } catch (e) { return SEED.slice(); }
  }

  function write(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  }

  function norm(code) {
    return String(code || '').toUpperCase().replace(/\s+/g, '').replace(/[–—_]/g, '-').trim();
  }

  function list() {
    return read().slice().sort(function (a, b) { return new Date(b.updatedAt) - new Date(a.updatedAt); });
  }

  function find(code) {
    var c = norm(code);
    if (!c) return null;
    var hit = read().filter(function (s) { return norm(s.code) === c; })[0];
    return hit || null;
  }

  function add(ship) {
    var all = read();
    ship.code = norm(ship.code);
    ship.updatedAt = new Date().toISOString();
    ship.createdAt = ship.createdAt || ship.updatedAt;
    if (ship.status === 'delivered' && !ship.deliveredAt) ship.deliveredAt = ship.updatedAt;
    all.push(ship);
    write(all);
    return ship;
  }

  function update(code, patch) {
    var all = read(), c = norm(code), found = null;
    all = all.map(function (s) {
      if (norm(s.code) !== c) return s;
      var nowIso = new Date().toISOString();
      found = Object.assign({}, s, patch, { updatedAt: nowIso });
      if (patch.status === 'delivered' && !found.deliveredAt) found.deliveredAt = nowIso;
      return found;
    });
    if (found) write(all);
    return found;
  }

  function remove(code) {
    var all = read(), c = norm(code), before = all.length;
    all = all.filter(function (s) { return norm(s.code) !== c; });
    write(all);
    return all.length < before;
  }

  function nextCode() {
    var max = 10240;
    read().forEach(function (s) {
      var n = parseInt(String(s.code).replace(/[^0-9]/g, ''), 10);
      if (!isNaN(n) && n > max) max = n;
    });
    return 'SH-' + (max + 1);
  }

  function revenue() {
    var now = new Date();
    var d = read().filter(function (s) { return s.status === 'delivered'; });
    var out = { today: 0, month: 0, fee: 0, cod: 0, count: d.length };
    d.forEach(function (s) {
      var fee = Number(s.price || 0);
      out.fee += fee;
      out.cod += Number(s.cod || 0);
      var t = new Date(s.deliveredAt || s.updatedAt);
      if (isNaN(t)) return;
      if (t.toDateString() === now.toDateString()) out.today += fee;
      if (t.getFullYear() === now.getFullYear() && t.getMonth() === now.getMonth()) out.month += fee;
    });
    return out;
  }

  function reset() {
    write(SEED);
    return SEED.slice();
  }

  function statusMeta(id) {
    return STATUSES.filter(function (s) { return s.id === id; })[0] || STATUSES[0];
  }

  function money(n) {
    var v = Number(n || 0);
    if (!v) return '—';
    return v.toLocaleString('ar-EG-u-nu-latn') + ' ج.م';
  }

  function when(isoStr) {
    try {
      return new Date(isoStr).toLocaleString('ar-EG-u-nu-latn', {
        day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'
      });
    } catch (e) { return ''; }
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var toastTimer = null;
  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    requestAnimationFrame(function () { el.classList.add('show'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  window.Ship = {
    STATUSES: STATUSES, list: list, find: find, add: add, update: update, remove: remove,
    nextCode: nextCode, reset: reset, revenue: revenue, statusMeta: statusMeta, norm: norm,
    money: money, when: when, esc: esc, toast: toast
  };
})();
