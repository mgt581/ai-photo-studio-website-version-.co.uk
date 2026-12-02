// Microsoft Clarity heatmaps and session replays, only after the visitor taps "Allow".
// Works on the website and inside the Android app (which shows these same pages).
// Everything people type is masked, and on the editor pages their photos are masked too.
(function () {
  "use strict";
  var PROJECT_ID = "zmihgtw0pe"; // Clarity project "AI Photo Studio"
  var KEY = "aips_analytics_consent";
  var TOOL_PAGE = /\/(app|remove-people|gallery)(\.html)?\/?$/.test(location.pathname);
  var MASK = "input, textarea, select, [contenteditable]" + (TOOL_PAGE ? ", img, canvas, video, picture, [style*='background-image']" : "");
  var loaded = false;

  function get() { try { return localStorage.getItem(KEY); } catch (_) { return null; } }
  function set(value) { try { localStorage.setItem(KEY, value); } catch (_) {} }

  function mask(root) {
    if (!root || root.nodeType !== 1 && root !== document) return;
    if (root !== document && root.matches && root.matches(MASK)) root.setAttribute("data-clarity-mask", "True");
    var nodes = root.querySelectorAll ? root.querySelectorAll(MASK) : [];
    for (var i = 0; i < nodes.length; i++) nodes[i].setAttribute("data-clarity-mask", "True");
  }

  function load() {
    if (loaded) return;
    loaded = true;
    mask(document);
    if (window.MutationObserver) {
      new MutationObserver(function (list) {
        for (var i = 0; i < list.length; i++) {
          if (list[i].type === "attributes") { mask(list[i].target); continue; }
          for (var j = 0; j < list[i].addedNodes.length; j++) mask(list[i].addedNodes[j]);
        }
      }).observe(document.documentElement, { childList: true, subtree: true, attributes: TOOL_PAGE, attributeFilter: TOOL_PAGE ? ["src", "style"] : undefined });
    }
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", PROJECT_ID);
    window.clarity("consent");
  }

  // Lets the privacy page offer "change my choice".
  window.aipsResetAnalyticsConsent = function () {
    try { localStorage.removeItem(KEY); } catch (_) {}
    location.reload();
  };

  function showPrompt() {
    if (document.getElementById("aips-analytics")) return;
    var css = document.createElement("style");
    css.textContent =
      "#aips-analytics{position:fixed;left:16px;right:16px;bottom:16px;z-index:2147482999;max-width:560px;margin:0 auto;" +
      "background:#0d1b2e;color:#f8fafc;border:1px solid rgba(34,211,238,.35);border-radius:16px;padding:16px 18px;" +
      "box-shadow:0 18px 50px rgba(0,0,0,.45);font:14px/1.5 system-ui,-apple-system,'Segoe UI',sans-serif}" +
      "#aips-analytics p{margin:0 0 12px}#aips-analytics a{color:#22d3ee}" +
      "#aips-analytics .row{display:flex;gap:10px;flex-wrap:wrap}" +
      "#aips-analytics button{flex:1;min-width:120px;padding:11px 14px;border-radius:11px;font:inherit;font-weight:800;cursor:pointer;border:1px solid rgba(255,255,255,.14)}" +
      "#aips-analytics .yes{background:linear-gradient(135deg,#7c3aed,#22d3ee);color:#fff;border:0}" +
      "#aips-analytics .no{background:rgba(255,255,255,.06);color:#fff}";
    document.head.appendChild(css);
    var box = document.createElement("div");
    box.id = "aips-analytics";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Help improve AI Photo Studio");
    box.innerHTML =
      "<p><strong>Help us improve AI Photo Studio?</strong> We'd like to see where people tap and scroll (using Microsoft Clarity cookies) " +
      "so we can make it easier to use. We never record your photos or what you type. <a href=\"/privacy.html#analytics\">Learn more</a></p>" +
      '<div class="row"><button type="button" class="no">No thanks</button>' +
      '<button type="button" class="yes">Allow</button></div>';
    document.body.appendChild(box);
    box.querySelector(".yes").addEventListener("click", function () { set("granted"); box.remove(); load(); });
    box.querySelector(".no").addEventListener("click", function () { set("denied"); box.remove(); });
  }

  var choice = get();
  var start = function () { if (choice === "granted") load(); else if (choice !== "denied") setTimeout(showPrompt, 800); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
