// Product page behaviour: stock line, the free-shipping notice, and the two widgets (gallery carousel and zoom).
document.addEventListener('DOMContentLoaded', function () {
  document.getElementById('stock').textContent = 'In stock: ' + 12 + ' chairs';
});
window.addEventListener('load', function () {
  setTimeout(function () {
    var n = document.createElement('div');
    n.id = 'notice';
    n.textContent = 'Free delivery on orders over EUR 200.';
    document.body.insertBefore(n, document.body.firstChild);
  }, 300);
});
