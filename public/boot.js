// How tall the page can really be. Android apps can count the space behind the phone's own bars, which hid the bottom button.
(function () {
  var root = document.documentElement, android = /Android/.test(navigator.userAgent);
  function fit() {
    var a = document.activeElement, v = window.visualViewport; if (a && a.tagName === 'INPUT') return; // the keyboard is up
    var h = v && Math.abs(v.scale - 1) < .01 ? Math.min(innerHeight, v.height) : innerHeight;
    // A status bar is showing, so an app as tall as the whole screen must be running under something.
    var app = matchMedia('(display-mode:standalone)').matches, tall = innerHeight > innerWidth;
    if (android && app && tall && h > screen.height - 32) h = Math.min(h, screen.height - 80);
    root.style.setProperty('--h', Math.floor(h) + 'px');
  }
  fit(); addEventListener('resize', fit); addEventListener('focusout', function () { setTimeout(fit, 300); });
  if (window.visualViewport) visualViewport.addEventListener('resize', fit);
})();
// If the page can't start, usually because it was opened in the middle of an update, try again before giving up.
setTimeout(function () {
  if (window.started) return;
  var n = 0;
  try { n = +sessionStorage.getItem('rb-retry') || 0; sessionStorage.setItem('rb-retry', n + 1); } catch (e) { n = 9; }
  if (n < 3) return location.reload();
  try { sessionStorage.removeItem('rb-retry'); } catch (e) { }
  document.getElementById('app').innerHTML = '<h1>That didn’t load</h1><p>Check your signal and <a style="color:inherit" href="">try again</a>.</p>';
}, 5000);
