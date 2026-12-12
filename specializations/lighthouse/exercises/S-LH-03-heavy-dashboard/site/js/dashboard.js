// Fills the three tiles. The numbers are fixed so the page always shows the same thing.
// charts.a(x) adds one, dates.c(x) turns a number into text, lodashish.b(x) doubles it: those are the only calls into the libraries.
document.getElementById('sorted').textContent = lodashish.b(charts.a(20840));
document.getElementById('late').textContent = charts.a(2);
document.getElementById('when').textContent = dates.c(1730) + ':00';
