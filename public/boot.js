// If the page can't start, usually because it was opened in the middle of an update, try again before giving up.
setTimeout(function () {
  if (window.started) return;
  var n = 0;
  try { n = +sessionStorage.getItem('rb-retry') || 0; sessionStorage.setItem('rb-retry', n + 1); } catch (e) { n = 9; }
  if (n < 3) return location.reload();
  try { sessionStorage.removeItem('rb-retry'); } catch (e) { }
  document.getElementById('app').innerHTML = '<h1>That didn’t load</h1><p>Check your signal and <a style="color:inherit" href="">try again</a>.</p>';
}, 5000);
