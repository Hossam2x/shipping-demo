/* واجهة العميل — تتبع الشحنة بالكود */
(function () {
  var form = document.getElementById('trackForm');
  var input = document.getElementById('code');
  var errBox = document.getElementById('err');
  var resultBox = document.getElementById('result');

  function showErr(msg) {
    errBox.textContent = msg;
    errBox.hidden = false;
    resultBox.hidden = true;
    resultBox.innerHTML = '';
  }

  function clearErr() { errBox.hidden = true; errBox.textContent = ''; }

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
          '<span class="avatar">' + Ship.esc(initials) + '</span>' +
          '<div class="who"><small>المندوب المسؤول</small><b>' + Ship.esc(ship.courier && ship.courier.name) + '</b></div>' +
          (tel ? '<a class="call-btn" href="tel:' + Ship.esc(tel) + '">اتصل</a>' : '') +
        '</div>' +

        '<p class="dim" style="margin-top:12px">لو محتاج تغيّر العنوان أو تعيد الجدولة، كلّم المندوب على الرقم اللي فوق.</p>' +
      '</div>';

    resultBox.hidden = false;
    if (window.innerWidth < 760) {
      resultBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
