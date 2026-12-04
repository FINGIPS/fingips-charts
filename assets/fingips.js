// Shared helpers for the FINGIPS charts.
window.FG = (function () {
  const css = getComputedStyle(document.documentElement);
  const series = [1, 2, 3, 4, 5, 6, 7].map(i => css.getPropertyValue(`--series-${i}`).trim());

  // Sequential blue ramp (reference palette steps 100 -> 700).
  const blues = ['#cce3fd', '#9dc8f7', '#6aabf1', '#338ced', '#2370cd', '#1757ac', '#0e3d7e'];
  const sequential = (domain) => d3.scaleLinear()
    .domain(d3.range(blues.length).map(i => domain[0] + i * (domain[1] - domain[0]) / (blues.length - 1)))
    .range(blues).clamp(true);

  const fmt1 = v => (v == null || Number.isNaN(v)) ? 'n/a' : (+v).toFixed(1);
  const fmt2 = v => (v == null || Number.isNaN(v)) ? 'n/a' : (+v).toFixed(2);
  const fmtInt = v => d3.format(',')(v);

  function tooltip() {
    const el = document.createElement('div');
    el.className = 'fg-tooltip';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
    return {
      show(html, event) { el.innerHTML = html; el.style.display = 'block'; this.move(event); },
      move(event) {
        if (!event) return;
        const pad = 12, w = el.offsetWidth, h = el.offsetHeight;
        let x = event.clientX + pad, y = event.clientY + pad;
        if (x + w > window.innerWidth - 4) x = event.clientX - w - pad;
        if (y + h > window.innerHeight - 4) y = event.clientY - h - pad;
        el.style.left = Math.max(4, x) + 'px'; el.style.top = Math.max(4, y) + 'px';
      },
      hide() { el.style.display = 'none'; }
    };
  }

  function legend(container, items) {
    const ul = document.createElement('ul');
    ul.className = 'fg-legend';
    items.forEach(it => {
      const li = document.createElement('li');
      li.innerHTML = `<span class="fg-swatch" style="background:${it.color}"></span>${it.label}`;
      ul.appendChild(li);
    });
    container.appendChild(ul);
  }

  const loadJSON = (name) => fetch(`json/${name}`).then(r => {
    if (!r.ok) throw new Error(`${name}: HTTP ${r.status}`);
    return r.json();
  });

  function fail(err) {
    const p = document.createElement('p');
    p.className = 'fg-subtitle';
    p.textContent = 'The chart could not be loaded. Please try again later.';
    document.body.appendChild(p);
    console.error(err);
  }

  // Visible button group instead of a dropdown. items: [{ key, label, group? }].
  // Items sharing a group are shown on one line after the group name. Returns { set(key) }.
  function choices(container, items, initial, onChange) {
    container.classList.add('fg-choices');
    const buttons = new Map();
    let line = null, current = null;
    items.forEach(it => {
      if (!line || it.group !== current) {
        current = it.group;
        line = document.createElement('div');
        line.className = 'fg-choice-line';
        line.setAttribute('role', 'group');
        if (it.group) {
          const g = document.createElement('span');
          g.className = 'fg-choice-group';
          g.textContent = it.group;
          line.appendChild(g);
          line.setAttribute('aria-label', it.group);
        }
        const pills = document.createElement('span');
        pills.className = 'fg-choice-pills';
        line.appendChild(pills);
        container.appendChild(line);
      }
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'fg-pill';
      b.textContent = it.label;
      b.addEventListener('click', () => { set(it.key); onChange(it.key); });
      line.lastChild.appendChild(b);
      buttons.set(it.key, b);
    });
    function set(key) { buttons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === key))); }
    set(initial);
    return { set };
  }

  return { series, blues, sequential, fmt1, fmt2, fmtInt, tooltip, legend, loadJSON, fail, choices };
})();
