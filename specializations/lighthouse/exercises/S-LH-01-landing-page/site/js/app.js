// Fills in the footer year, and tells the analytics library the page was viewed.
document.addEventListener('DOMContentLoaded', function () {
  document.getElementById('year').textContent = '2026';
  window.analytics.a(1);
});
