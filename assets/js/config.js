/* ==========================================================
   إعدادات الموقع — الاسم والبيانات المؤقتة في مكان واحد
   غيّر القيم اللي تحت وبس، وباقي الصفحات هتتحدث لوحدها.
   ========================================================== */
window.SITE = {
  brand: 'تراك شيب',            // ← اسم الشركة المؤقت
  brandLatin: 'TrackShip',      // ← اللاتيني (بيظهر في اللوجو الصغير)
  tagline: 'شحن وتوصيل داخل مصر',
  ownerPassword: 'demo1234',    // ← كلمة سر لوحة صاحب الشركة (ديمو)
  supportPhone: '0100 000 0000' // ← رقم خدمة العملاء (ديمو)
};

document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('[data-brand]').forEach(function (el) { el.textContent = window.SITE.brand; });
  document.querySelectorAll('[data-brand-latin]').forEach(function (el) { el.textContent = window.SITE.brandLatin; });
  document.querySelectorAll('[data-tagline]').forEach(function (el) { el.textContent = window.SITE.tagline; });
  document.querySelectorAll('[data-support]').forEach(function (el) { el.textContent = window.SITE.supportPhone; });
  var t = document.querySelectorAll('[data-title]');
  t.forEach(function (el) { document.title = el.getAttribute('data-title').replace('{brand}', window.SITE.brand); });
});
