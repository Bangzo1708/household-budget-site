/* HomeBase charts — hand-drawn SVG donut and bar helpers. No libraries. */
(function () {
  "use strict";

  function polar(cx, cy, r, angleDeg) {
    var a = (angleDeg - 90) * Math.PI / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  }

  function arcPath(cx, cy, rOuter, rInner, startAngle, endAngle) {
    var s = polar(cx, cy, rOuter, startAngle);
    var e = polar(cx, cy, rOuter, endAngle);
    var si = polar(cx, cy, rInner, endAngle);
    var ei = polar(cx, cy, rInner, startAngle);
    var large = (endAngle - startAngle) > 180 ? 1 : 0;
    return "M " + s[0].toFixed(2) + " " + s[1].toFixed(2) +
      " A " + rOuter + " " + rOuter + " 0 " + large + " 1 " + e[0].toFixed(2) + " " + e[1].toFixed(2) +
      " L " + si[0].toFixed(2) + " " + si[1].toFixed(2) +
      " A " + rInner + " " + rInner + " 0 " + large + " 0 " + ei[0].toFixed(2) + " " + ei[1].toFixed(2) + " Z";
  }

  /* Donut chart of spending by category.
     segments: [{label, value, color}] — returns an SVG string. */
  function donut(segments, size, centerLabel, centerValue) {
    size = size || 220;
    var total = segments.reduce(function (s, x) { return s + x.value; }, 0);
    var cx = size / 2, cy = size / 2, rO = size / 2 - 4, rI = size / 2 - 42;
    var angle = 0, paths = "";
    segments.forEach(function (seg) {
      if (seg.value <= 0 || total <= 0) return;
      var sweep = seg.value / total * 360;
      var end = angle + sweep;
      var gap = sweep > 2 ? 1.2 : 0;
      paths += '<path d="' + arcPath(cx, cy, rO, rI, angle + gap / 2, end - gap / 2) +
        '" fill="' + seg.color + '"><title>' + seg.label + ": $" +
        seg.value.toFixed(2) + "</title></path>";
      angle = end;
    });
    if (total <= 0) {
      paths = '<circle cx="' + cx + '" cy="' + cy + '" r="' + rO +
        '" fill="none" stroke="#e5e7eb" stroke-width="34"/>';
    }
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + " " + size +
      '" role="img" aria-label="Spending by category">' + paths +
      '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" font-size="12" fill="#6b7280">' +
      centerLabel + '</text><text x="' + cx + '" y="' + (cy + 18) +
      '" text-anchor="middle" font-size="21" font-weight="800" fill="#1f2937">' +
      centerValue + "</text></svg>";
  }

  /* Vertical bar chart of monthly spending.
     points: [{label, value}] — returns HTML, not SVG, so bars stay crisp. */
  function monthlyBars(points) {
    var max = Math.max.apply(null, points.map(function (p) { return p.value; }).concat([1]));
    var cols = points.map(function (p, i) {
      var h = Math.max(3, Math.round(p.value / max * 130));
      var cls = i === points.length - 1 ? "col" : "col alt";
      return '<div class="bar-col"><span class="val">$' + Math.round(p.value).toLocaleString("en-US") +
        '</span><div class="' + cls + '" style="height:' + h + 'px" title="' + p.label + ": $" +
        p.value.toFixed(2) + '"></div><span class="lab">' + p.label + "</span></div>";
    }).join("");
    return '<div class="bar-chart" role="img" aria-label="Monthly spending, last six months">' + cols + "</div>";
  }

  window.HomeBaseCharts = { donut: donut, monthlyBars: monthlyBars };
})();
