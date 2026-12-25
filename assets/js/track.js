/* واجهة العميل — تتبع الشحنة بالكود */
(function () {
  var form = document.getElementById('trackForm');
  var input = document.getElementById('code');
  var errBox = document.getElementById('code-err');
  var errText = document.getElementById('code-err-text');
  var resultBox = document.getElementById('result');

  var ICON = {
    received: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5l9-4 9 4v9l-9 4-9-4z"/><path d="M3 8.5l9 4 9-4"/><path d="M12 12.5v8"/></svg>',
    transit: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 7.5h10.5v9H2.5z"/><path d="M13 10.5h3.6l3.4 3.2v2.8h-7z"/><circle cx="6.6" cy="18.4" r="1.6"/><circle cx="16.6" cy="18.4" r="1.6"/></svg>',
    out: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5l8-3.5 8 3.5v8L12 21l-8-3.5z"/><path d="M12 13v8"/><path d="M8 4.5l8 3.5"/></svg>',
    delivered: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.4l2.6 2.6L16.4 9"/></svg>',
    returned: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10.5A8 8 0 1 1 6.4 17"/><path d="M4 4.5v6h6"/></svg>'
  };
  var CHECK = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg>';
  var PATH = {
    normal: ['received', 'transit', 'out', 'delivered'],
    returned: ['received', 'transit', 'returned']
  };

  function showErr(msg) {
    errText.textContent = msg;
    errBox.hidden = false;
    input.setAttribute('aria-invalid', 'true');
    resultBox.hidden = true;
    resultBox.innerHTML = '';
    input.focus();
  }

  function clearErr() {
    errBox.hidden = true;
    errText.textContent = '';
    input.removeAttribute('aria-invalid');
  }

  function timeline(ship) {
    var path = PATH[ship.status === 'returned' ? 'returned' : 'normal'];
    var idx = path.indexOf(ship.status);
    var html = '<ol class="tl">';
    path.forEach(function (id, i) {
      var meta = Ship.statusMeta(id);
      var state = i < idx ? 'done' : (i === idx ? 'current' : 'todo');
      var cls = state + (id === 'returned' ? ' ret' : '');
      var dot = state === 'done' ? CHECK : (state === 'current' ? ICON[id] : '');
      var cur = state === 'current' ? ' aria-current="step"' : '';
      html += '<li class="' + cls + '"' + cur + '>' +
        '<span class="dot" aria-hidden="true">' + dot + '</span>' +
        '<span class="lbl">' + meta.label + '</span>' +
      '</li>';
    });
    html += '</ol>';
    return html;
  }

  function render(ship) {
    var st = Ship.statusMeta(ship.status);
    var initials = (ship.courier && ship.courier.name ? ship.courier.name.trim().charAt(0) : '؟');
    var tel = String((ship.courier && ship.courier.phone) || '').replace(/[^0-9+]/g, '');
    var cod = Number(ship.cod || 0);

    resultBox.innerHTML =
      '<div class="result">' +
        '<div class="result-head">' +
          '<span class="status-badge ' + st.cls + '">' + (ICON[ship.status] || '') + st.label + '</span>' +
          '<div>' +
            '<div class="code-pill">' + Ship.esc(ship.code) + '</div>' +
            '<div class="dim" style="margin-top:6px">آخر تحديث: ' + Ship.when(ship.updatedAt) + '</div>' +
          '</div>' +
        '</div>' +

        timeline(ship) +

        '<div class="route">' +
          '<div class="pt"><small>من</small><b>' + Ship.esc(ship.from) + '</b></div>' +
          '<div class="arrow">←</div>' +
          '<div class="pt"><small>إلى</small><b>' + Ship.esc(ship.to) + '</b></div>' +
        '</div>' +

        '<div class="kv">' +
          '<div class="item"><small>المستلم</small><b>' + Ship.esc(ship.recipient && ship.recipient.name) + '</b></div>' +
          '<div class="item"><small>الدفع عند الاستلام</small><b>' + (cod ? Ship.money(cod) : 'مدفوع') + '</b></div>' +
          '<div class="item"><small>سعر الشحن</small><b>' + Ship.money(ship.price) + '</b></div>' +
        '</div>' +

        '<div class="courier">' +
          '<span class="avatar" aria-hidden="true">' + Ship.esc(initials) + '</span>' +
          '<div class="who"><small>المندوب المسؤول</small><b>' + Ship.esc(ship.courier && ship.courier.name) + '</b></div>' +
          (tel ? '<a class="call-btn" href="tel:' + Ship.esc(tel) + '" aria-label="اتصل بالمندوب ' + Ship.esc(ship.courier && ship.courier.name) + '">' +
            '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/></svg>' +
            'اتصل</a>' : '') +
        '</div>' +

        '<p class="dim" style="margin-top:12px">لو محتاج تغيّر العنوان أو تعيد الجدولة، كلّم المندوب على الرقم اللي فوق.</p>' +
      '</div>';

    resultBox.hidden = false;
    if (window.innerWidth < 760) {
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      resultBox.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function track(code) {
    var c = Ship.norm(code);
    if (!c) { showErr('اكتب كود الشحنة الأول.'); return; }
    var ship = Ship.find(c);
    if (!ship) {
      showErr('مفيش شحنة بالكود ده. اتأكد من الكود وجرب تاني، أو كلّم خدمة العملاء.');
      return;
    }
    clearErr();
    render(ship);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    track(input.value);
  });

  input.addEventListener('input', clearErr);

  document.querySelectorAll('.demo-code').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      input.value = a.getAttribute('data-code');
      track(input.value);
    });
  });

  // لو الكود جاي في اللينك: index.html?code=SH-10241
  var q = new URLSearchParams(location.search).get('code');
  if (q) { input.value = q; track(q); }
})();
