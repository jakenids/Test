/* ============================================================
   LANGUAGE SWITCH
   ============================================================
   Swaps every phrase on the page using the dictionary in es.js.
   Nothing in the HTML needs marking up: this walks the page, finds
   text that matches an English phrase, and replaces it. Switching
   back restores the original English from what it stored first.
   You should not need to edit this file — translations live in es.js.
============================================================ */
(function () {
  "use strict";

  var DICT = window.ES || {};
  var KEY = "damas-lang";
  var ATTRS = ["placeholder", "aria-label", "alt", "title", "content"];
  var current = "en";

  /* ---------- collect every place text appears, once ---------- */
  var nodes = [];   /* {node, en}                       */
  var attrs = [];   /* {el, attr, en}                   */

  function collect() {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p) return NodeFilter.FILTER_REJECT;
        var tag = p.nodeName.toLowerCase();
        if (tag === "script" || tag === "style") return NodeFilter.FILTER_REJECT;
        return n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var n;
    while ((n = walker.nextNode())) {
      nodes.push({ node: n, en: n.nodeValue });
    }
    ATTRS.forEach(function (a) {
      [].forEach.call(document.querySelectorAll("[" + a + "]"), function (el) {
        var v = el.getAttribute(a);
        if (v && v.trim()) attrs.push({ el: el, attr: a, en: v });
      });
    });
    var t = document.querySelector("title");
    if (t) attrs.push({ el: t, attr: "text", en: t.textContent });
  }

  /* ---------- apply a language ---------- */
  function apply(lang) {
    current = lang;
    var es = lang === "es";

    nodes.forEach(function (rec) {
      var trimmed = rec.en.trim();
      var hit = es ? DICT[trimmed] : null;
      if (es && hit) {
        /* keep whatever spacing surrounded the original text */
        rec.node.nodeValue = rec.en.replace(trimmed, hit);
      } else {
        rec.node.nodeValue = rec.en;
      }
    });

    attrs.forEach(function (rec) {
      var hit = es ? DICT[rec.en.trim()] : null;
      var val = hit || rec.en;
      if (rec.attr === "text") rec.el.textContent = val;
      else rec.el.setAttribute(rec.attr, val);
    });

    document.documentElement.lang = es ? "es" : "en";

    /* the charts live in their own page, so tell it too */
    var frames = document.querySelectorAll(".dashframe");
    for (var i = 0; i < frames.length; i++) {
      if (frames[i].contentWindow) frames[i].contentWindow.postMessage({ damasLang: lang }, "*");
    }

    [].forEach.call(document.querySelectorAll("[data-lang-btn]"), function (b) {
      var on = b.getAttribute("data-lang-btn") === lang;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on);
    });

    try { localStorage.setItem(KEY, lang); } catch (e) {}
  }

  /* ---------- wire up ---------- */
  function start() {
    collect();

    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-lang-btn]");
      if (!b) return;
      e.preventDefault();
      apply(b.getAttribute("data-lang-btn"));
    });

    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (!saved) {
      /* first visit: follow the browser's own language */
      var nav = (navigator.language || "en").toLowerCase();
      saved = nav.indexOf("es") === 0 ? "es" : "en";
    }
    apply(saved);

    /* the chart page asks for the current language once it has loaded */
    window.addEventListener("message", function (e) {
      if (e.data && e.data.damasWantsLang) {
        if (e.source && e.source.postMessage) {
          e.source.postMessage({ damasLang: current }, "*");
        }
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
