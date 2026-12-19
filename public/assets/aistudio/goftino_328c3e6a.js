/* Goftino live support widget. Loaded asynchronously and guarded for private browsing modes. */
!function () {
  var id = '5MN4A9', d = document, g = d.createElement('script'), saved = '';
  try { saved = window.localStorage.getItem('goftino_' + id) || ''; } catch (e) { /* storage may be blocked; load the standard widget */ }
  g.type = 'text/javascript';
  g.async = true;
  g.src = 'https://www.goftino.com/widget/' + id + (saved ? '?o=' + encodeURIComponent(saved) : '');
  d.getElementsByTagName('head')[0].appendChild(g);
}();
