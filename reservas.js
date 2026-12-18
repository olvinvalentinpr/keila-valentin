// Abre el calendario de Cal.com dentro de la página, con los colores de la marca.
// Si el script de Cal.com no carga, cada botón sigue siendo un enlace normal.
(function (C, A, L) {
  var p = function (a, ar) { a.q.push(ar); }, d = C.document;
  C.Cal = C.Cal || function () {
    var cal = C.Cal, ar = arguments;
    if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; }
    if (ar[0] === L) {
      var api = function () { p(api, arguments); }, ns = ar[1]; api.q = api.q || [];
      if (typeof ns === "string") { cal.ns[ns] = cal.ns[ns] || api; p(cal.ns[ns], ar); p(cal, ["initNamespace", ns]); } else p(cal, ar);
      return;
    }
    p(cal, ar);
  };
})(window, "https://app.cal.com/embed/embed.js", "init");
Cal("init", "kv", { origin: "https://app.cal.com" });
Cal.ns.kv("ui", {
  theme: "light", layout: "month_view", hideEventTypeDetails: false,
  cssVarsPerTheme: { light: {
    "cal-brand": "#123e3a", "cal-brand-emphasis": "#516f65", "cal-brand-text": "#f5e4c3", "cal-brand-subtle": "#ebe8de",
    "cal-bg": "#f8f5ed", "cal-bg-muted": "#f8f5ed", "cal-bg-subtle": "#ebe8de", "cal-bg-emphasis": "#dcd8ca",
    "cal-text": "#123e3a", "cal-text-emphasis": "#123e3a", "cal-text-subtle": "#516f65", "cal-text-muted": "#6d857c",
    "cal-border": "#d5d2c4", "cal-border-subtle": "#e0ddd0", "cal-border-booker": "#d5d2c4", "cal-border-emphasis": "#516f65"
  }, dark: { "cal-brand": "#f5e4c3" } }
});
// Solo se queda en la página si el calendario ya cargó; si no, abre el enlace normal.
document.addEventListener("click", function (e) {
  var a = e.target.closest && e.target.closest("a[data-cal-link]");
  if (a && window.Cal && Cal.version !== undefined) e.preventDefault();
});
