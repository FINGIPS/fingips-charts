// Ranked horizontal bars, one per country, with buttons to choose the measure.
// config: { dataFile, nKey, nLabel,
//           measures: [{ key, label, group?, unit: '%'|'', max, note?, nKey? }] }
// The "All countries" row is drawn as a dashed reference line, not as a bar.
function buildRanked(config) {
  const tip = FG.tooltip();
  const ALL = 'All countries';
  const wanted = new URLSearchParams(location.search).get('show');
  const initial = config.measures.some(m => m.key === wanted) ? wanted : config.measures[0].key;

  FG.loadJSON(config.dataFile).then(data => {
    const rows = data.filter(d => d.country !== ALL);
    const all = data.find(d => d.country === ALL);
    const rowH = 18, gap = 5, margin = { top: 22, right: 56, bottom: 26, left: 118 };
    const width = 900, height = margin.top + margin.bottom + rows.length * (rowH + gap);
    const svg = d3.select('#chart').append('svg').attr('viewBox', `0 0 ${width} ${height}`).attr('width', '100%').attr('role', 'img');
    const x = d3.scaleLinear().range([margin.left, width - margin.right]);
    const y = d3.scaleBand().range([margin.top, height - margin.bottom]).paddingInner(gap / (rowH + gap));
    const xAxis = svg.append('g').attr('transform', `translate(0, ${height - margin.bottom + 4})`);
    const grid = svg.append('g');
    const yAxis = svg.append('g').attr('transform', `translate(${margin.left - 8}, 0)`);
    const bars = svg.append('g');
    const labels = svg.append('g');
    const ref = svg.append('g');
    const note = document.getElementById('measure-note');

    function draw(key) {
      const m = config.measures.find(d => d.key === key);
      const fmt = v => m.unit === '%' ? FG.fmt1(v) + '%' : FG.fmt2(v);
      const sorted = rows.slice().sort((a, b) => b[key] - a[key]);
      x.domain([0, m.max]);
      y.domain(sorted.map(d => d.country));

      xAxis.call(d3.axisBottom(x).ticks(5).tickSize(0).tickFormat(d => m.unit === '%' ? d + '%' : d))
        .call(g => g.select('.domain').remove())
        .call(g => g.selectAll('text').attr('fill', 'var(--text-secondary)').attr('font-size', 12));
      grid.selectAll('line').data(x.ticks(5).slice(1)).join('line')
        .attr('x1', d => x(d)).attr('x2', d => x(d)).attr('y1', margin.top).attr('y2', height - margin.bottom)
        .attr('stroke', 'var(--rule)');
      yAxis.call(d3.axisLeft(y).tickSize(0)).call(g => g.select('.domain').remove())
        .call(g => g.selectAll('text').attr('fill', 'var(--text-primary)').attr('font-size', 12));

      const nKey = m.nKey || config.nKey;
      bars.selectAll('rect').data(sorted, d => d.country).join('rect')
        .attr('x', x(0)).attr('y', d => y(d.country)).attr('height', y.bandwidth())
        .attr('width', d => Math.max(0, x(d[key]) - x(0))).attr('rx', 3)
        .attr('fill', FG.series[0])
        .on('mousemove', (event, d) => tip.show(`<b>${d.country}</b><table>
            <tr><td>${m.label}</td><td class="v">${fmt(d[key])}</td></tr>
            <tr><td class="muted">${ALL}</td><td class="v muted">${fmt(all[key])}</td></tr>
            <tr><td class="muted">${m.nLabel || config.nLabel}</td><td class="v muted">${FG.fmtInt(d[nKey])}</td></tr></table>`, event))
        .on('mouseleave', () => tip.hide());
      labels.selectAll('text').data(sorted, d => d.country).join('text')
        .attr('x', d => x(d[key]) + 5).attr('y', d => y(d.country) + y.bandwidth() / 2 + 4)
        .attr('font-size', 11).attr('fill', 'var(--text-secondary)').text(d => fmt(d[key]));

      ref.selectAll('*').remove();
      ref.append('line').attr('x1', x(all[key])).attr('x2', x(all[key])).attr('y1', margin.top - 4).attr('y2', height - margin.bottom)
        .attr('stroke', 'var(--text-primary)').attr('stroke-width', 1.5).attr('stroke-dasharray', '4 3');
      ref.append('text').attr('x', x(all[key])).attr('y', margin.top - 8).attr('text-anchor', 'middle')
        .attr('font-size', 11).attr('fill', 'var(--text-primary)').text(`${ALL}: ${fmt(all[key])}`);

      note.textContent = m.note || '';
      svg.attr('aria-label', `Bar chart: ${m.label}, by country, sorted from highest to lowest.`);
    }

    FG.choices(document.getElementById('measure'), config.measures, initial, draw);
    draw(initial);
  }).catch(FG.fail);
}
