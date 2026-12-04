// toowl moved to https://lab.covatom.com. Forwards this page there, bringing this browser's
// saved data along on the first visit (see src/lib/migrate.ts in chalidade/tools).
(function () {
  var NEW = 'https://lab.covatom.com'
  var KEEP = /^\/(wordpress|privacy|kit-preview|templates)(\/|$)/
  var p = location.pathname
  var h = location.hash
  if (/^\/en(\/|$)/.test(p)) p = p.slice(3) || '/'
  else if (p === '/' && h.indexOf('#/') === 0) {
    // An old #/<slug> link or an embed: the app picks the page and language.
  } else if (!KEEP.test(p) && !/\.[a-z0-9]+$/i.test(p)) p = '/id' + p
  var to = NEW + p + location.search + h

  function go(data) {
    location.replace(data ? NEW + p + location.search + '#toowl-migrate=' + data : to)
  }
  function b64url(s) {
    return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  }

  // Embeds and hash links carry their own fragment; an iframe sees no saved data anyway.
  if (h || window.top !== window) return go()
  var ls = {}
  var n = 0
  try {
    if (localStorage.getItem('toowl:migrated')) return go()
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i)
      ls[k] = localStorage.getItem(k)
      n++
    }
  } catch (e) {
    return go()
  }
  var vault = new Promise(function (resolve) {
    if (!window.indexedDB || !indexedDB.databases) return resolve(false)
    setTimeout(function () { resolve(false) }, 600)
    indexedDB.databases().then(
      function (list) { resolve(list.some(function (d) { return d.name === 'toowl-brankas' })) },
      function () { resolve(false) }
    )
  })
  vault.then(function (hasVault) {
    if (!n && !hasVault) return go()
    var data = { v: 1 }
    if (hasVault) data.more = true
    if (n) data.ls = ls
    var s = b64url(JSON.stringify(data))
    if (s.length > 1500000) {
      // Too big for an address: the new site fetches it through migrate/.
      s = b64url(JSON.stringify({ v: 1, more: true }))
    }
    try { localStorage.setItem('toowl:migrated', String(Date.now())) } catch (e) {}
    go(s)
  })
})()
