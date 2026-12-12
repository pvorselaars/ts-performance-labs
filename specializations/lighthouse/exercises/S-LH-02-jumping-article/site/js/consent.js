// Shows the cookie notice once the page has loaded. It is added at the top of the page.
window.addEventListener('load', function () {
  setTimeout(function () {
    var bar = document.createElement('div');
    bar.id = 'consent';
    bar.textContent = 'We use cookies to count visitors. OK';
    document.body.insertBefore(bar, document.body.firstChild);
  }, 300);
});
