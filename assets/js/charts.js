// Renders every .chart-mount on the page with Vega-Lite, styled to match the site.
// Categorical colours are a CVD-validated palette, stepped separately for light and dark mode.
(function () {
  // The site is dark-only (market terminal theme), so charts always use the dark steps.
  var dark = { matches: true, addEventListener: function () {} };

  function theme(isDark) {
    var t = isDark
      ? { text: "#dfe4ea", muted: "#8e98a4", grid: "#1f242b", bg: "#0b0d10",
          range: ["#338ced", "#e76624", "#00a888", "#d28e05", "#e24d8b", "#0aac23", "#9887ef", "#eb6263"] }
      : { text: "#191919", muted: "#5c6370", grid: "#e3e6ea", bg: "#ffffff",
          range: ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"] };
    var font = 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    return {
      background: t.bg,
      font: font,
      padding: 4,
      autosize: { type: "fit", contains: "padding" },
      view: { stroke: null },
      range: { category: t.range },
      title: { color: t.text, fontSize: 15, fontWeight: 600, anchor: "start", offset: 12 },
      axis: {
        labelColor: t.muted, titleColor: t.muted, labelFontSize: 12, titleFontSize: 12,
        titleFontWeight: 500, gridColor: t.grid, domainColor: t.grid, tickColor: t.grid, labelPadding: 6
      },
      axisX: { grid: false },
      legend: { labelColor: t.text, titleColor: t.muted, labelFontSize: 12, titleFontSize: 12, orient: "top" },
      line: { strokeWidth: 2 },
      point: { size: 64, filled: true },
      bar: { cornerRadiusEnd: 4 },
      text: { color: t.text }
    };
  }

  function render(el) {
    var url = el.getAttribute("data-spec");
    fetch(url)
      .then(function (r) { return r.json(); })
      .then(function (spec) {
        spec.width = "container";
        return vegaEmbed(el, spec, {
          config: theme(dark.matches),
          actions: { export: true, source: false, compiled: false, editor: false },
          renderer: "svg"
        });
      })
      .catch(function (e) {
        el.textContent = "Chart failed to load.";
        console.error(e);
      });
  }

  function renderAll() {
    document.querySelectorAll(".chart-mount").forEach(render);
  }

  document.addEventListener("DOMContentLoaded", renderAll);
  dark.addEventListener("change", renderAll);
})();
