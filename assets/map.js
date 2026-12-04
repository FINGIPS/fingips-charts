// World map of the FINGIPS countries; sample sizes on hover.
// config: { dataFile, valueKey, valueLabel, details: [{ key, label }] }
// details: sample sizes listed in every tooltip.
function buildMap(config) {
  const tip = FG.tooltip();

  Promise.all([FG.loadJSON('world.json'), FG.loadJSON(config.dataFile)]).then(([world, rows]) => {
    const byIso = new Map(rows.map(r => [r.iso3, r]));
    const features = world.features.filter(f => f.properties.adm0_a3 !== 'ATA');
    const iso = f => f.properties.adm0_a3;
    const key = config.valueKey;

    const width = 960, height = 470;
    const svg = d3.select('#map').append('svg').attr('viewBox', `0 0 ${width} ${height}`).attr('width', '100%').attr('role', 'img')
      .attr('aria-label', `World map of the ${byIso.size} FINGIPS countries.`);
    const legend = config.legend !== false;   // legend: false = bare map, cropped to the land
    const fc = { type: 'FeatureCollection', features };
    const projection = d3.geoNaturalEarth1().fitExtent([[4, 4], [width - 4, legend ? height - 60 : height - 4]], fc);
    const path = d3.geoPath(projection);
    if (!legend) {
      const [[, y0], [, y1]] = path.bounds(fc);
      svg.attr('viewBox', `0 ${Math.floor(y0) - 2} ${width} ${Math.ceil(y1 - y0) + 4}`);
    }

    const countries = svg.append('g').selectAll('path').data(features).join('path')
      .attr('d', path).attr('stroke', '#ffffff').attr('stroke-width', 0.6).attr('vector-effect', 'non-scaling-stroke')
      .attr('fill', f => byIso.has(iso(f)) ? FG.blues[4] : 'var(--no-data)');
    const hover = svg.append('path').attr('fill', 'none').attr('stroke', '#191919').attr('stroke-width', 1.4).attr('pointer-events', 'none');

    const legendG = svg.append('g').attr('display', legend ? null : 'none').attr('transform', `translate(20, ${height - 30})`);
    const total = d3.sum(rows, r => r[key]);
    legendG.append('rect').attr('width', 14).attr('height', 14).attr('rx', 3).attr('fill', FG.blues[4]);
    legendG.append('text').attr('x', 20).attr('y', 11).attr('font-size', 12).attr('fill', 'var(--text-primary)')
      .text(`Surveyed: ${byIso.size} countries, ${FG.fmtInt(total)} respondents (main sample)`);
    legendG.append('rect').attr('x', 400).attr('width', 14).attr('height', 14).attr('rx', 3).attr('fill', 'var(--no-data)');
    legendG.append('text').attr('x', 420).attr('y', 11).attr('font-size', 12).attr('fill', 'var(--text-secondary)').text('Not surveyed');

    countries
      .on('mousemove', function (event, f) {
        const r = byIso.get(iso(f));
        if (!r) { hover.attr('d', null); tip.hide(); return; }
        hover.attr('d', path(f));
        let h = `<b>${r.country}</b><table><tr style="font-weight:600"><td>${config.valueLabel}</td><td class="v">${FG.fmtInt(r[key])}</td></tr>`;
        config.details.forEach(d => { if (r[d.key]) h += `<tr><td class="muted">${d.label}</td><td class="v muted">${FG.fmtInt(r[d.key])}</td></tr>`; });
        tip.show(h + '</table>', event);
      })
      .on('mouseleave', () => { hover.attr('d', null); tip.hide(); });

    // Optional: clicking a surveyed country calls config.onSelect(country name); the
    // selected country gets a dark outline. Returns select(name) for outside use.
    if (config.onSelect) {
      const sel = svg.append('path').attr('fill', 'none').attr('stroke', '#191919').attr('stroke-width', 2.2).attr('pointer-events', 'none');
      const byName = new Map(features.filter(f => byIso.has(iso(f))).map(f => [byIso.get(iso(f)).country, f]));
      countries.style('cursor', f => byIso.has(iso(f)) ? 'pointer' : null)
        .on('click', (event, f) => { const r = byIso.get(iso(f)); if (r) config.onSelect(r.country); });
      config.mapReady && config.mapReady(name => sel.attr('d', byName.has(name) ? path(byName.get(name)) : null));
    }
  }).catch(FG.fail);
}
