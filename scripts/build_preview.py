"""Packs the built site (dist/) into a single-page preview that can be published as one artifact.

Usage:  python3 scripts/build_preview.py <dist dir> <output dir>

The preview is one index.html that loads page bodies from small JSON bundles and swaps them in,
so every link, the language switcher and the booking flow work without a web server.
"""
import base64, json, re, sys
from pathlib import Path

dist, out = Path(sys.argv[1]), Path(sys.argv[2])
(out / 'd').mkdir(parents=True, exist_ok=True)
LANGS = ['hr', 'en', 'de']
CHUNK = 24


def records(items):
    """A JSON array with one record per line."""
    return '[\n' + ',\n'.join(json.dumps(i, ensure_ascii=False, separators=(',', ':')) for i in items) + '\n]\n'


index, total = [], 0
for lang in LANGS:
    pages = []
    for f in sorted((dist / lang).rglob('index.html')):
        html = f.read_text(encoding='utf-8')
        rel = f.parent.relative_to(dist).as_posix()
        pages.append({
            'p': f'/{rel}/',
            't': re.search(r'<title>(.*?)</title>', html, re.S).group(1),
            'b': re.search(r'<body[^>]*>(.*)</body>', html, re.S).group(1).strip(),
        })
    for n in range(0, len(pages), CHUNK):
        name = f'{lang}-{n // CHUNK:02d}'
        chunk = pages[n:n + CHUNK]
        (out / 'd' / f'{name}.json').write_text(records(chunk), encoding='utf-8')
        index += [{'p': p['p'], 'f': name} for p in chunk]
    total += len(pages)
    routes = json.loads((dist / lang / 'routes.json').read_text(encoding='utf-8'))
    (out / 'd' / f'{lang}-routes.json').write_text(records([{'id': k, **v} for k, v in routes.items()]), encoding='utf-8')
(out / 'd' / 'map.json').write_text(records(index), encoding='utf-8')

# One stylesheet with the fonts embedded, so nothing depends on absolute URLs.
css = ''.join(f.read_text(encoding='utf-8') for f in sorted((dist / '_astro').glob('*.css')))
def embed(m):
    data = (dist / m.group(1).lstrip('/')).read_bytes()
    return 'url(data:font/woff2;base64,' + base64.b64encode(data).decode() + ')'
css = re.sub(r'url\((/_astro/[^)]+\.woff2)\)', embed, css)
(out / 's.css').write_text(css, encoding='utf-8')

SHELL = r'''<!DOCTYPE html>
<html lang="hr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Airport Transfers – pregled weba</title>
<meta name="claude:search" content="Preview of the Airport Transfers website for booking private airport transfers in Croatia, Slovenia, Italy, Austria, Bosnia and Herzegovina and Serbia. You browse airports and routes, see fixed prices and walk through the booking form in Croatian, English or German. Dark hero with light trails, a white booking card and price tables. Also called a site preview or website demo.">
<link rel="stylesheet" href="s.css">
<style>
#pv-bar{position:sticky;top:0;z-index:100;display:flex;align-items:center;gap:8px;height:42px;padding:0 12px;background:#e9e7e2;border-bottom:1px solid #d3d0c9;font-size:13px;color:#0e1116}
#pv-bar button{font:inherit;height:28px;padding:0 11px;border:1px solid #c4c1ba;border-radius:6px;background:#fff;color:inherit;cursor:pointer;white-space:nowrap}
#pv-bar button:disabled{opacity:.4;cursor:default}
#pv-url{flex:1;min-width:0;background:#fff;border-radius:999px;padding:5px 14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:opacity .15s}
#pv-tag{color:#666a70;white-space:nowrap}
.pv-loading #pv-url{opacity:.45}
#pv-page [id]{scroll-margin-top:54px}
#pv-page .summary{top:66px}
#pv-wait{padding:80px 24px;text-align:center;color:#666a70}
@media (max-width:520px){#pv-tag{display:none}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
</style>
</head>
<body>
<div id="pv-bar">
  <button id="pv-back" type="button" aria-label="Natrag" disabled>&#8592;</button>
  <button id="pv-home" type="button">Početna</button>
  <span id="pv-url">euairporttransfers.com/hr/</span>
  <span id="pv-tag">Pregled, __TOTAL__ stranica</span>
</div>
<div id="pv-page"><p id="pv-wait">Učitavam pregled…</p></div>
<script>
(function () {
  var page = document.getElementById('pv-page'), bar = document.getElementById('pv-url'), back = document.getElementById('pv-back');
  var cache = {}, stack = [], current = null, map = null;
  function getJSON(f) {
    return cache[f] || (cache[f] = fetch(f).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }));
  }
  function loadMap() {
    return map || (map = getJSON('d/map.json').then(function (a) { var m = {}; a.forEach(function (x) { m[x.p] = x.f; }); return m; }));
  }
  // Hooks the site's own scripts look for
  window.__go = function (u) { nav(u, true); };
  window.__json = function (path) {
    return getJSON('d/' + path.split('/')[1] + '-routes.json').then(function (a) { var o = {}; a.forEach(function (x) { o[x.id] = x; }); return o; });
  };
  function split(href) {
    var h = '', q = '', i = href.indexOf('#');
    if (i >= 0) { h = href.slice(i + 1); href = href.slice(0, i); }
    i = href.indexOf('?');
    if (i >= 0) { q = href.slice(i); href = href.slice(0, i); }
    return { p: href, q: q, h: h };
  }
  function nav(href, push) {
    var u = split(href);
    document.documentElement.classList.add('pv-loading');
    return loadMap().then(function (m) {
      if (!m[u.p]) throw new Error('missing');
      return getJSON('d/' + m[u.p] + '.json');
    }).then(function (list) {
      var rec = list.filter(function (x) { return x.p === u.p; })[0];
      if (push && current) stack.push(current);
      current = href;
      window.__search = u.q;
      document.title = rec.t;
      document.documentElement.lang = u.p.split('/')[1];
      page.innerHTML = rec.b;
      page.querySelectorAll('script').forEach(function (old) {
        var s = document.createElement('script'); s.textContent = old.textContent; old.replaceWith(s);
      });
      bar.textContent = 'euairporttransfers.com' + u.p;
      back.disabled = !stack.length;
      var target = u.h && document.getElementById(u.h);
      if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
    }).catch(function () {
      bar.textContent = 'Ova stranica nije u pregledu: ' + u.p;
    }).then(function () { document.documentElement.classList.remove('pv-loading'); });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    var href = a && a.getAttribute('href');
    if (!href) return;
    if (href.charAt(0) === '#') {
      e.preventDefault();
      var t = document.getElementById(href.slice(1));
      if (t) t.scrollIntoView({ behavior: 'smooth' });
    } else if (href.charAt(0) === '/' && href.charAt(1) !== '/') {
      e.preventDefault();
      nav(href, true);
    }
  });
  back.addEventListener('click', function () { var h = stack.pop(); if (h) nav(h, false); });
  document.getElementById('pv-home').addEventListener('click', function () { nav('/hr/', true); });
  nav('/hr/', false);
})();
</script>
</body>
</html>
'''
(out / 'index.html').write_text(SHELL.replace('__TOTAL__', str(total)), encoding='utf-8')
files = sorted(p for p in out.rglob('*') if p.is_file())
print(f'{total} pages in {len(files)} files, {sum(p.stat().st_size for p in files) / 1e6:.1f} MB')
