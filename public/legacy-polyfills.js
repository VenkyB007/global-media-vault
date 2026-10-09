/* Polyfills for old smart-TV / set-top browsers (roughly Chrome 50-62).
   Loaded only on the legacy path — modern browsers never fetch this file. */
(function () {
  'use strict';

  // Promise.prototype.finally (Chrome 63+)
  if (typeof Promise !== 'undefined' && !Promise.prototype['finally']) {
    Promise.prototype['finally'] = function (fn) {
      return this.then(
        function (v) { return Promise.resolve(fn()).then(function () { return v; }); },
        function (e) { return Promise.resolve(fn()).then(function () { throw e; }); }
      );
    };
  }

  // String padStart / padEnd (Chrome 57+)
  function pad(str, len, fill, atStart) {
    str = String(str);
    fill = fill === undefined ? ' ' : String(fill);
    if (str.length >= len || fill === '') return str;
    var add = '';
    while (add.length < len - str.length) add += fill;
    add = add.slice(0, len - str.length);
    return atStart ? add + str : str + add;
  }
  if (!String.prototype.padStart) {
    String.prototype.padStart = function (len, fill) { return pad(this, len, fill, true); };
  }
  if (!String.prototype.padEnd) {
    String.prototype.padEnd = function (len, fill) { return pad(this, len, fill, false); };
  }

  // Object.entries / Object.values (Chrome 54+)
  if (!Object.entries) {
    Object.entries = function (obj) {
      var out = [];
      for (var k in obj) if (Object.prototype.hasOwnProperty.call(obj, k)) out.push([k, obj[k]]);
      return out;
    };
  }
  if (!Object.values) {
    Object.values = function (obj) {
      var out = [];
      for (var k in obj) if (Object.prototype.hasOwnProperty.call(obj, k)) out.push(obj[k]);
      return out;
    };
  }

  // Element.append / prepend (Chrome 54+)
  function toNodes(args) {
    var frag = document.createDocumentFragment();
    for (var i = 0; i < args.length; i++) {
      var a = args[i];
      frag.appendChild(a instanceof Node ? a : document.createTextNode(String(a)));
    }
    return frag;
  }
  [typeof Element !== 'undefined' && Element.prototype,
   typeof Document !== 'undefined' && Document.prototype,
   typeof DocumentFragment !== 'undefined' && DocumentFragment.prototype].forEach(function (proto) {
    if (!proto) return;
    if (!proto.append) {
      proto.append = function () { this.appendChild(toNodes(arguments)); };
    }
    if (!proto.prepend) {
      proto.prepend = function () { this.insertBefore(toNodes(arguments), this.firstChild); };
    }
  });

  // NodeList.forEach (Chrome 51+)
  if (typeof NodeList !== 'undefined' && !NodeList.prototype.forEach) {
    NodeList.prototype.forEach = Array.prototype.forEach;
  }

  // IntersectionObserver (Chrome 51+): inert stub — only used for a sticky-header
  // shadow, so losing it costs a cosmetic detail, not functionality.
  if (typeof window !== 'undefined' && !window.IntersectionObserver) {
    window.IntersectionObserver = function () {};
    window.IntersectionObserver.prototype.observe = function () {};
    window.IntersectionObserver.prototype.unobserve = function () {};
    window.IntersectionObserver.prototype.disconnect = function () {};
  }
})();
