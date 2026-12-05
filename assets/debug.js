/* Diagnóstico temporal: solo se carga con ?debug=1 */
(function () {
  var box = document.createElement('pre');
  box.style.cssText = 'position:fixed;left:6px;right:6px;bottom:6px;z-index:99999;margin:0;padding:8px;background:rgba(0,0,0,.85);color:#0f0;font:11px/1.35 monospace;white-space:pre-wrap;pointer-events:none;max-height:45vh;overflow:hidden';
  document.body.appendChild(box);
  var last = '';
  function desc(e) { var s = e.tagName.toLowerCase(); if (e.id) s += '#' + e.id; if (e.className && typeof e.className === 'string') s += '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.'); return s; }
  function report(evt) {
    var de = document.documentElement, vv = window.visualViewport || {};
    var w = de.clientWidth, wide = [];
    document.querySelectorAll('body *').forEach(function (e) {
      if (e === box || e.closest('.cart-layer, .marquee-track, #quickView[hidden], .skip-link')) return;
      var r = e.getBoundingClientRect();
      if (r.width && (r.right > w + 1 || r.left < -1)) wide.push([Math.round(r.right - w), desc(e) + ' L' + Math.round(r.left) + ' R' + Math.round(r.right) + ' W' + Math.round(r.width)]);
    });
    wide.sort(function (a, b) { return b[0] - a[0]; });
    var a = document.activeElement;
    box.textContent =
      'evento: ' + (evt || '-') + '  ' + last + '\n' +
      'innerW ' + innerWidth + ' clientW ' + w + ' scrollW ' + de.scrollWidth + ' bodyScrollW ' + document.body.scrollWidth + '\n' +
      'zoom ' + (vv.scale ? vv.scale.toFixed(3) : '?') + ' vvW ' + (vv.width ? Math.round(vv.width) : '?') + ' offX ' + (vv.offsetLeft != null ? Math.round(vv.offsetLeft) : '?') + ' scrollX ' + Math.round(scrollX) + '\n' +
      'foco: ' + (a ? desc(a) : '-') + '\n' +
      'fuera de pantalla (' + wide.length + '):\n' + wide.slice(0, 8).map(function (x) { return ' ' + x[1]; }).join('\n');
  }
  ['touchend', 'click', 'resize', 'scroll'].forEach(function (t) {
    (t === 'resize' || t === 'scroll' ? (window.visualViewport || window) : document).addEventListener(t, function (e) {
      if (t === 'touchend' || t === 'click') { var el = e.target; last = 'tocado: ' + (el && el.closest ? desc(el.closest('button,a,label,input') || el) : ''); }
      setTimeout(function () { report(t); }, 350);
    }, { passive: true });
  });
  report('carga');
})();
