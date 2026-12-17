// One [label, URL] list serves both slide sources and the closing bibliography.
window.TalkSources = (() => {
  function collect(slides) {
    const byURL = new Map();
    for (const slide of slides) {
      for (const [label, url] of slide.sources ?? []) {
        if (typeof label !== 'string' || !label.trim() ||
            typeof url !== 'string' || !url.trim()) {
          throw new TypeError('Each citation needs a label and a destination.');
        }
        const href = url.trim();
        // Accept HTTP(S) and deck-relative resources, including local file previews.
        const resolved = new URL(href, 'https://deck.invalid/');
        if (!['http:', 'https:'].includes(resolved.protocol)) {
          throw new TypeError('Use a web URL or deck-relative source path.');
        }
        if (!byURL.has(href)) byURL.set(href, label.trim());
      }
    }
    return Array.from(byURL, ([url, label]) => [label, url]);
  }

  function render(container, entries, { columns = 3, start = 1 } = {}) {
    if (![columns, start].every(n => Number.isInteger(n) && n > 0)) {
      throw new RangeError('Use a positive column count and starting number.');
    }
    const size = Math.floor(entries.length / columns), extra = entries.length % columns;
    container.replaceChildren();
    container.classList.add('talk-sources');
    for (let i = 0, col = 0; i < entries.length; col++) {
      const count = size + Number(col < extra);
      const list = document.createElement('ol');
      list.start = start + i;
      for (const [label, url] of entries.slice(i, i + count)) {
        const link = document.createElement('a');
        const split = label.indexOf('\n');
        const work = split > 0 ? label.slice(0, split) : label;
        const locator = split > 0 ? label.slice(split+1) : '';
        if (locator) {
          const title = document.createElement('span'), where = document.createElement('span');
          title.className = 'work'; title.textContent = work;
          where.className = 'locator';
          // Prevent line breaks inside a page, figure, equation or slide reference.
          const atom = /(?:(?:PDF )?(?:§§?|[Ff]igs?\.|[Ee]qs?\.|pp?\.|[Ss]lides?|Theorems?|Tables?|Definition|[Ll]ecture|[Pp]roblem)\s*)?(?:\(?[0-9]+(?:\.[0-9]+)*\)?|[IVX]+)(?:–(?:\(?[0-9]+(?:\.[0-9]+)*\)?|[IVX]+))?/g;
          let i = 0;
          for (const m of locator.matchAll(atom)) {
            where.append(locator.slice(i,m.index));
            const span = document.createElement('span'); span.className = 'keep';
            span.textContent = m[0]; where.append(span); i = m.index + m[0].length;
          }
          where.append(locator.slice(i)); link.append(title,'\n',where);
        } else link.textContent = label;
        link.setAttribute('href', url);
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        const item = document.createElement('li');
        item.append(link);
        list.append(item);
      }
      container.append(list);
      i += count;
    }
  }

  return { collect, render };
})();
