/* واجهة العميل — تتبع الشحنة بالكود */
(function () {
  var form = document.getElementById('trackForm');
  var input = document.getElementById('code');
  var errBox = document.getElementById('code-err');
  var errText = document.getElementById('code-err-text');
  var resultBox = document.getElementById('result');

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

  function render(ship) {
    var st = Ship.statusMeta(ship.status);
    var initials = (ship.courier && ship.courier.name ? ship.courier.name.trim().charAt(0) : '؟');
    var tel = String((ship.courier && ship.courier.phone) || '').replace(/[^0-9+]/g, '');
    var cod = Number(ship.cod || 0);

    resultBox.innerHTML =
      '<div class="result">' +
        '<div class="result-head">' +
          '<div>' +
            '<div class="code-pill">' + Ship.esc(ship.code) + '</div>' +
            '<div class="dim" style="margin-top:6px">آخر تحديث: ' + Ship.when(ship.updatedAt) + '</div>' +
          '</div>' +
          '<span class="status-badge ' + st.cls + '"><i></i>' + st.label + '</span>' +
        '</div>' +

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
