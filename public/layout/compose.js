/*
 * BookSane page composer.
 *
 * Most layout engines fill one page, move on, and never look back. This one measures a whole chapter,
 * then finds the best set of page breaks for all of it: facing pages end level, no stranded lines,
 * headings stay with their text, and a chapter never ends on a page with only a line or two.
 * Paged.js then draws the pages from those decisions. Runs in the browser; nothing leaves the device.
 */
(function (root) {
  'use strict';
  var NEVER = 1e7;
  var LAST_PAGE_LINES = 5;

  // ── Hyphenation (English) ──
  // Deliberately cautious: a missed break is invisible, a wrong one is embarrassing.
  var DIGRAPH = /^(ch|sh|th|ph|wh|gh|ck|qu|gn|kn|wr|dg|tch)$/;
  var BLEND = /^(bl|br|cl|cr|dr|fl|fr|gl|gr|pl|pr|sc|sk|sl|sm|sn|sp|st|sw|tr|tw)$/;
  var TAIL = /^(e|es|ed|er|ers|en|ens|est|ing|ings|or|ors|y|ies|ier|iest|ily|able|ably|ish|age|ages|al|als|ist|ists|ism|ic|ics|ate|ates|ated|ive|ives|ity|ure|ures|ance|ence|ant|ent|ous|le|led|les|ling|e?ly|e?ful|e?fully|e?less|e?ness|e?ments?)$/;
  var SUFFIX = /(tions?|tional|tionally|sions?|sional|ments?|ness|nesses|less|lessly|ful|fully|ships?|wards?|hoods?)$/;
  var PREFIX = /^(under|over|counter|super(?=[bcdfhmnpstv])|some|every|any|mis(?=[bcdfglmpqrtw])|dis(?=[bcdfglmopqrt]))/;

  /** Positions inside `word` where it may be divided, always leaving 3 letters before and 3 after. */
  function hyphenPoints(word) {
    if (word.length < 7 || !/^[a-z]+$/.test(word)) return [];
    // Divisions a reader would trip over: read-just, stan-dalone, misun-derstanding.
    if (/^knowledge/.test(word)) return [];
    var whole = word.match(/^(?:misunder(?=s)|(?:work|stand|hand|turn|look|walk|hang|break|round|under)(?=(?:around|alone|away|about|over|out|off|up)s?$))/);
    if (whole) return whole[0] === 'misunder' ? [3, 8] : [whole[0].length];
    var guard = /^(re|pre|co|de|bi)[aeiou]/.test(word) ? 6 : 3;
    var at = {};
    var add = function (i) { if (i >= 3 && word.length - i >= 3) at[i] = 1; };
    var suffix = word.match(SUFFIX);
    // "-ful" and friends need a real word in front of them, and "-less" must not cut "bless".
    if (suffix && /[aeiouy]/.test(word.slice(0, suffix.index)) && suffix.index >= 3) add(suffix.index);
    var prefix = word.match(PREFIX);
    if (prefix && word.length - prefix[0].length >= 4) add(prefix[0].length);
    // One consonant each side of the join, between two vowels: gar-den, win-dow, per-mission.
    for (var i = guard; i < word.length - 2; i++) {
      var before = word[i - 1], after = word[i], pair = before + after;
      if (!/[aeiou]/.test(word[i - 2]) || !/[bcdfghjklmnpqrstvwxz]/.test(before) || !/[bcdfghjklmnpqrstvwxz]/.test(after)) continue;
      if (!/[aeiou]/.test(word[i + 1] || '') || DIGRAPH.test(pair) || BLEND.test(pair) || /^(ng|nk|nc|nd|nt|rs|ns|ld|lt|rt|rd|rn|rk|rm|ct|pt|ft|xt|lk|lf|mp|ps|ks|ts|ds|gs|ms|ls|ws|bs)$/.test(pair) && TAIL.test(word.slice(i + 1))) continue;
      if (TAIL.test(word.slice(i + 1)) && (before === after ? /[lsfz]/.test(before) : true)) continue;
      if (/^e?d?s?$/.test(word.slice(i + 1))) continue;
      add(i);
    }
    return Object.keys(at).map(Number).sort(function (a, b) { return a - b; });
  }

  function hyphenateText(text, keepLast) {
    var last = keepLast ? text.search(/\S+\s*$/) : -1;
    return text.replace(/[A-Za-z]{7,}/g, function (word, offset) {
      // The final word of a paragraph is only divided when it is very long.
      if (last >= 0 && offset >= last && word.length < 18) return word;
      // Leave names, web addresses and words that already carry a hyphen alone.
      var before = text[offset - 1] || ' ', after = text[offset + word.length] || ' ';
      if (/[\w@./:\-\u2010\u2011]/.test(before) || /[\w@/:\-\u2010\u2011]/.test(after) || (after === '.' && /\w/.test(text[offset + word.length + 1] || ''))) return word;
      var points = hyphenPoints(word), out = '', from = 0;
      points.forEach(function (p) { out += word.slice(from, p) + '\u00AD'; from = p; });
      return out + word.slice(from);
    });
  }

  // ── Page planning ──
  /**
   * rows: [{ h, tail, note, cost }] where h is the height in grid units, tail is empty space at the row's foot,
   * note is footnote height in px, and cost is the price of starting a page at this row.
   * Returns the row indexes that start pages 2, 3, … of the chapter.
   */
  function planPages(rows, o) {
    var n = rows.length, cap = o.capacity, per = o.unitsPerLine || 1;
    var H = [0], N = [0];
    for (var i = 0; i < n; i++) { H.push(H[i] + rows[i].h); N.push(N[i] + (rows[i].note || 0)); }
    var used = function (a, b) {
      var notes = N[b] - N[a];
      return H[b] - H[a] - (rows[b - 1].tail || 0) + (notes ? Math.ceil((notes + o.noteGap) / o.unit) : 0);
    };
    var shortfall = function (u) { var s = (cap - u) / per; return s <= 0 ? 0 : s <= 1 ? 40 * s : s <= 2 ? 40 + 260 * (s - 1) : 300 + 900 * (s - 2); };
    var closing = function (a) { var lines = used(a, n) / per; return a > 0 && lines < LAST_PAGE_LINES ? 1500 * (LAST_PAGE_LINES - lines) : 0; };
    // Every sensible place to end a page that starts at row a.
    var ends = function (a) {
      var out = [];
      for (var b = a + 1; b < n && used(a, b) <= cap; b++) out.push(b);
      if (!out.length) out.push(Math.min(n - 1, a + 1));
      var good = out.filter(function (b) { return cap - used(a, b) <= 5 * per && rows[b].cost < NEVER; });
      if (good.length) return good;
      var legal = out.filter(function (b) { return rows[b].cost < NEVER; });
      return (legal.length ? legal : out).slice(-8);
    };
    var fits = function (a) { return used(a, n) <= cap; };
    var best = new Array(n + 1);
    best[n] = { cost: 0, breaks: null };
    // best[a]: the cheapest way to set everything from row a, when row a starts a left-hand page.
    for (var a = n - 1; a >= 0; a--) {
      if (fits(a)) { best[a] = { cost: closing(a), breaks: null }; continue; }
      var choice = { cost: Infinity, breaks: null };
      var left = ends(a);
      for (var x = 0; x < left.length; x++) {
        var b = left[x], ub = used(a, b), base = shortfall(ub) + rows[b].cost;
        if (base >= choice.cost) continue;
        if (fits(b)) {
          var c0 = base + closing(b);
          if (c0 < choice.cost) choice = { cost: c0, breaks: [b], next: n };
          continue;
        }
        var right = ends(b);
        for (var y = 0; y < right.length; y++) {
          var c = right[y], uc = used(b, c);
          var total = base + shortfall(uc) + rows[c].cost + 2500 * Math.abs(ub - uc) / per + best[c].cost;
          if (total < choice.cost) choice = { cost: total, breaks: [b, c], next: c };
        }
      }
      best[a] = choice;
    }
    var result = [], at = 0, price = best[0].cost;
    if (o.startsRight && !fits(0)) {
      var first = { cost: Infinity, at: 0 };
      ends(0).forEach(function (b) { var t = shortfall(used(0, b)) + rows[b].cost + best[b].cost; if (t < first.cost) first = { cost: t, at: b }; });
      result.push(first.at); at = first.at; price = first.cost;
    }
    while (at < n && best[at].breaks) { result = result.concat(best[at].breaks); at = best[at].next; }
    result.cost = price;
    return result;
  }

  // ── Measuring and marking up the real document ──
  function textNodes(el) {
    var walker = el.ownerDocument.createTreeWalker(el, 4), out = [], t;
    while ((t = walker.nextNode())) if (t.data && !(t.parentElement && t.parentElement.closest('.footnote'))) out.push(t);
    return out;
  }

  /** The first character on or below `y`, as a text node and offset. */
  function positionAt(el, y) {
    var range = el.ownerDocument.createRange(), nodes = textNodes(el);
    var below = function (node, i) {
      for (var k = i; k < node.data.length; k++) {
        range.setStart(node, k); range.setEnd(node, k + 1);
        var r = range.getClientRects(), last = r[r.length - 1];
        if (last && last.height) return (last.top + last.bottom) / 2 >= y;
      }
      return true;
    };
    for (var n = 0; n < nodes.length; n++) {
      var node = nodes[n];
      if (node.parentElement && node.parentElement.closest('.dropcap')) continue;
      range.selectNodeContents(node);
      var rects = range.getClientRects(), end = rects[rects.length - 1];
      if (!end || (end.top + end.bottom) / 2 < y) continue;
      var lo = 0, hi = node.data.length;
      while (lo < hi) { var mid = (lo + hi) >> 1; if (below(node, mid)) hi = mid; else lo = mid + 1; }
      if (lo < node.data.length) return { node: node, offset: lo };
    }
    return null;
  }

  function splitParagraph(p, y, justified) {
    var at = positionAt(p, y);
    if (!at) return false;
    var doc = p.ownerDocument, range = doc.createRange();
    range.setStart(p, 0); range.setEnd(at.node, at.offset);
    var text = range.toString();
    if (!text.trim()) return false;
    var first = p.cloneNode(false);
    first.appendChild(range.extractContents());
    var brk = first.lastElementChild && first.lastElementChild.tagName === 'BR' && !(first.lastChild.data || '').trim();
    if (/\u00AD$/.test(text)) {
      var nodes = textNodes(first), tail = nodes[nodes.length - 1];
      if (tail) tail.data = tail.data.replace(/\u00AD$/, '') + '-';
    }
    if (justified && !brk) first.classList.add('bk-split');
    first.style.marginBottom = '0';
    p.classList.add('bk-cont', 'bk-page');
    p.style.marginTop = '0';
    p.removeAttribute('id');
    p.parentNode.insertBefore(first, p);
    return true;
  }

  function prepareText(section, o) {
    section.querySelectorAll('p').forEach(function (p) {
      if (p.classList.contains('scene-break') || p.classList.contains('verse') || p.closest('.footnote')) return;
      var nodes = textNodes(p);
      if (o.hyphenate) nodes.forEach(function (t, i) { if (!t.parentElement.closest('code,a,.dropcap,.lead')) t.data = hyphenateText(t.data, i === nodes.length - 1); });
      // Never leave a tiny word alone on the last line.
      var last = nodes[nodes.length - 1];
      if (last && p.textContent.length > 60) last.data = last.data.replace(/(\S)[ \t\n]+(\S{1,6})\s*$/, '$1\u00A0$2');
    });
  }

  function composeSection(section, o, startsRight) {
    var doc = section.ownerDocument, view = doc.defaultView;
    var kids = Array.prototype.slice.call(section.children);
    if (!kids.length) return { pages: 1 };
    alignCap(section, o, view);
    dropUnusedBreaks(section);
    // 1. Put everything on the grid, so lines sit level across a spread.
    kids.forEach(function (k) {
      if (k.tagName === 'P' && !k.classList.contains('scene-break')) return;
      var units = Math.ceil(((parseFloat(view.getComputedStyle(k).marginTop) || 0) - 0.35) / o.unit);
      if (units > 0) k.style.marginTop = units * o.unit + 'px';
    });
    for (var pass = 0; pass < 3; pass++) {
      var tops = kids.map(function (k) { return k.getBoundingClientRect().top; });
      var foot = section.getBoundingClientRect().bottom, moved = false;
      kids.forEach(function (k, i) {
        var next = i + 1 < kids.length ? tops[i + 1] : foot, size = next - tops[i];
        var over = size - Math.floor((size + 0.35) / o.unit) * o.unit;
        if (over > 0.35) {
          moved = true;
          k.style.marginBottom = (parseFloat(view.getComputedStyle(k).marginBottom) || 0) + o.unit - over + 'px';
        }
      });
      if (!moved) break;
    }
    var perLine = Math.round(o.line / o.unit);
    var options = { capacity: o.capacity, unit: o.unit, unitsPerLine: perLine, noteGap: o.noteGap, startsRight: startsRight };
    var noteHeight = function (note) {
      var probe = doc.createElement('div');
      probe.className = 'bk-note-probe'; probe.textContent = '9. ' + note.textContent;
      section.appendChild(probe);
      var h = probe.getBoundingClientRect().height;
      probe.remove();
      return h;
    };
    // 2. Describe the section as blocks, then as rows a page could start with.
    var describe = function () {
      var boxes = kids.map(function (k) { return k.getBoundingClientRect(); });
      var end = section.getBoundingClientRect().bottom, blocks = [];
      for (var i = 0; i < kids.length; i++) {
        var k = kids[i], r = boxes[i];
        var units = Math.max(0, Math.round(((i + 1 < kids.length ? boxes[i + 1].top : end) - r.top) / o.unit));
        if (!units) continue;
        var type = k.classList.contains('section-head') || /^H[1-6]$/.test(k.tagName) ? 'head' : k.classList.contains('scene-break') ? 'scene' : k.tagName === 'P' ? 'p' : 'block';
        if (type !== 'p' && (units > o.capacity || type === 'block' && units > o.capacity * 0.6 && !k.querySelector('img') && k.tagName !== 'TABLE')) return null; // too tall to plan: leave it to the flowing engine
        var count = type === 'p' ? Math.max(1, Math.floor((r.height + 0.6) / o.line)) : 1;
        var notes = Array.prototype.map.call(k.querySelectorAll('.footnote'), function (f) {
          var box = f.getBoundingClientRect(), up = Math.floor((r.bottom - (box.top + box.bottom) / 2) / o.line);
          return { line: type === 'p' ? Math.max(0, Math.min(count - 1, count - 1 - up)) : 0, h: noteHeight(f) };
        });
        // Empty space after the block, including the space above the next one. It vanishes at the foot of a page.
        var gap = Math.max(0, units - Math.ceil((r.height - 0.6) / o.unit));
        blocks.push({ el: k, type: type, units: units, count: count, gap: gap, notes: notes, capped: !!k.querySelector('.dropcap'), bottom: r.bottom });
      }
      return blocks;
    };
    var toRows = function (blocks) {
      var rows = [], previous = '';
      blocks.forEach(function (b, i) {
        var count = b.count, units = b.units;
        var enter = !rows.length ? 0 : previous === 'head' ? NEVER : previous === 'scene' ? 1500 : b.type === 'scene' ? 1200 : 0;
        for (var l = 0; l < count; l++) {
          var row = { h: l === 0 ? units - b.gap - (count - 1) * perLine : perLine, tail: 0, note: 0, cost: enter, block: i, line: l };
          if (l > 0) {
            row.cost = 0;
            if (l < o.minLines) row.cost += previous === 'head' ? NEVER / 10 : 3200;
            if (count - l < o.minLines) row.cost += 3000;
            if (b.capped && l < 3) row.cost = NEVER;
          }
          if (l === count - 1) { row.h += b.gap; row.tail = b.gap; }
          rows.push(row);
        }
        b.notes.forEach(function (n) { rows[rows.length - count + n.line].note += n.h; });
        previous = b.type;
      });
      return rows;
    };
    var blocks = describe();
    if (!blocks) return null;
    if (!blocks.length) return { pages: 1, fill: [] };
    var rows = toRows(blocks), breaks = planPages(rows, options), adjusted = 0;

    // 3. When no perfect set of breaks exists, let a paragraph run one line longer or shorter.
    // The word spacing moves by less than a fifth of a space, which readers do not notice.
    if (breaks.cost > 700) {
      var paragraphs = blocks.filter(function (b) { return b.type === 'p' && !b.notes.length && !b.capped && b.count > 2; });
      var trial = function (spacing) {
        paragraphs.forEach(function (b) { b.el.style.wordSpacing = spacing; });
        var out = paragraphs.map(function (b) { return Math.floor((b.el.getBoundingClientRect().height + 0.6) / o.line) - b.count; });
        paragraphs.forEach(function (b) { b.el.style.wordSpacing = ''; });
        return out;
      };
      var steps = [['0.02em', 1], ['0.045em', 1], ['-0.015em', -1], ['-0.035em', -1]].map(function (s) { return { spacing: s[0], by: s[1], gains: trial(s[0]) }; });
      var moves = [];
      paragraphs.forEach(function (b, i) {
        [1, -1].forEach(function (by) {
          var step = steps.find(function (s) { return s.by === by && s.gains[i] === by; });
          if (step && (by > 0 || b.count > 3)) moves.push({ block: b, by: by, spacing: step.spacing });
        });
      });
      var apply = function (m, sign) { m.block.count += sign * m.by; m.block.units += sign * m.by * perLine; };
      var price = function (list) {
        list.forEach(function (m) { apply(m, 1); });
        var cost = planPages(toRows(blocks), options).cost + 200 * list.length;
        list.forEach(function (m) { apply(m, -1); });
        return { list: list, cost: cost };
      };
      // Best few single changes first, then what each can do together with a second and a third.
      var beam = [{ list: [], cost: breaks.cost }], winner = beam[0];
      for (var depth = 0; depth < 4 && winner.cost > 700 && beam.length; depth++) {
        var found = [];
        beam.forEach(function (state) {
          moves.forEach(function (m) { if (!state.list.some(function (x) { return x.block === m.block; })) found.push(price(state.list.concat(m))); });
        });
        found.sort(function (x, y) { return x.cost - y.cost; });
        beam = found.slice(0, 5);
        if (beam.length && beam[0].cost < winner.cost - 100) winner = beam[0];
      }
      winner.list.forEach(function (m) { m.block.el.style.wordSpacing = m.spacing; adjusted++; });      if (adjusted) { blocks = describe(); rows = toRows(blocks); breaks = planPages(rows, options); }
    }

    // 4. Mark the breaks, from the end so earlier measurements stay true.
    for (var b = breaks.length - 1; b >= 0; b--) {
      var row = rows[breaks[b]], block = blocks[row.block];
      if (row.line === 0) { block.el.classList.add('bk-page'); block.el.style.marginTop = '0'; }
      else splitParagraph(block.el, block.bottom - (block.count - row.line) * o.line + 2, view.getComputedStyle(block.el).textAlign === 'justify');
    }

    // 5. Facing pages that still differ by a line or less: open the natural gaps on the shorter one.
    var starts = [0].concat(breaks, [rows.length]), fill = [];
    for (var g = 0; g + 1 < starts.length; g++) {
      var sum = 0, notesHere = 0, gaps = [];
      for (var z = starts[g]; z < starts[g + 1]; z++) { sum += rows[z].h; notesHere += rows[z].note; if (rows[z].tail && z + 1 < starts[g + 1]) gaps.push(blocks[rows[z].block].el); }
      fill.push({ units: sum - rows[starts[g + 1] - 1].tail, notes: notesHere, gaps: gaps });
    }
    for (var left = startsRight ? 1 : 0; left + 2 < fill.length; left += 2) {
      var one = fill[left], two = fill[left + 1], diff = one.units - two.units;
      if (!diff || Math.abs(diff) > perLine || one.notes || two.notes) continue;
      var low = diff > 0 ? two : one;
      if (!low.gaps.length) continue;
      low.gaps.forEach(function (el) {
        // Space above the following block may already be wider, so add to what is really there.
        var next = el.nextElementSibling, under = parseFloat(view.getComputedStyle(el).marginBottom) || 0;
        var over = next ? parseFloat(view.getComputedStyle(next).marginTop) || 0 : 0;
        el.style.marginBottom = Math.max(under, over) + Math.abs(diff) * o.unit / low.gaps.length + 'px';
      });
      low.units += Math.abs(diff);
    }
    return { pages: breaks.length + 1, fill: fill.map(function (f) { return f.units / perLine; }), adjusted: adjusted };
  }
  /**
   * Restarts page numbers at 1 where the body begins. Paged.js uses counter-reset, which opens a second counter that later
   * pages never see, so contents and printed numbers disagree. counter-set changes the one real counter.
   */
  function numberPages(doc) {
    var first = doc.querySelector('[data-opens-body]:not([data-split-from])');
    var page = first && first.closest('.pagedjs_page');
    if (!page) return;
    page.style.counterReset = 'none'; page.style.counterIncrement = 'none'; page.style.counterSet = 'page 1';
  }

  /**
   * Keeps only the division marks that fall at a line end. The rest would stay hidden in the PDF, where they spoil
   * searching and copying and stop letters joining into ligatures.
   */
  function dropUnusedBreaks(section) {
    var range = section.ownerDocument.createRange(), edits = [];
    section.querySelectorAll('p').forEach(function (p) {
      textNodes(p).forEach(function (node) {
        var text = node.data, at = text.indexOf('\u00AD');
        if (at < 0) return;
        var out = '', from = 0;
        for (; at >= 0; at = text.indexOf('\u00AD', at + 1)) {
          range.setStart(node, at - 1); range.setEnd(node, at);
          var before = range.getBoundingClientRect().top;
          range.setStart(node, at + 1); range.setEnd(node, at + 2);
          out += text.slice(from, range.getBoundingClientRect().top - before > 4 ? at + 1 : at);
          from = at + 1;
        }
        edits.push([node, out + text.slice(from)]);
      });
    });
    edits.forEach(function (e) { e[0].data = e[1]; });
  }

  /** Sizes a two-line drop cap so its top meets the capitals of line one and its foot sits on the baseline of line two. */
  function alignCap(section, o, view) {
    var cap = section.querySelector('.dropcap'), p = cap && cap.closest('p');
    if (!cap || view.getComputedStyle(cap).cssFloat !== 'left') return;
    var pen = section.ownerDocument.createElement('canvas').getContext('2d');
    var height = function (el) { var s = view.getComputedStyle(el); pen.font = s.fontStyle + ' ' + s.fontWeight + ' 100px ' + s.fontFamily; return pen.measureText('H').actualBoundingBoxAscent / 100; };
    var ratio = height(cap), text = height(p) * parseFloat(view.getComputedStyle(p).fontSize);
    if (!ratio || !text) return;
    cap.style.fontSize = (o.line + text) / ratio + 'px';
    cap.style.lineHeight = o.line * 2 - 0.5 + 'px';
    cap.style.height = o.line * 2 - 0.5 + 'px';
    cap.style.marginTop = '0';
    var foot = function (parent, before) {
      var mark = section.ownerDocument.createElement('span');
      mark.style.cssText = 'display:inline-block;width:0;height:0';
      parent.insertBefore(mark, before);
      var y = mark.getBoundingClientRect().bottom;
      mark.remove();
      return y;
    };
    cap.style.position = 'relative';
    cap.style.top = foot(p, cap.nextSibling) + o.line - foot(cap, null) + 'px';
  }

  /** Composes every running section of the book in place. Resolves with a summary. */
  function compose(doc, o) {
    var css = doc.createElement('style');
    css.textContent = '.book-section{width:' + o.width + 'px!important;display:flow-root}.footnote{float:none!important;font-size:0!important}.footnote::before{content:"9";font-size:' + o.noteCall + 'px;vertical-align:super;line-height:0}.bk-note-probe{font-size:' + o.noteSize + 'px;line-height:1.35;text-align:left;text-indent:0}.bk-line-probe{position:absolute;visibility:hidden}';
    doc.head.appendChild(css);
    var sections = Array.prototype.slice.call(doc.querySelectorAll('.book-section:not(.part):not(.display)'));
    sections.forEach(function (s) { prepareText(s, o); });
    void doc.body.offsetHeight;
    return doc.fonts.ready.then(function () {
      var probe = doc.createElement('div');
      probe.className = 'bk-line-probe'; probe.innerHTML = new Array(21).join('x<br>');
      doc.body.appendChild(probe);
      o.line = probe.getBoundingClientRect().height / 20;
      probe.remove();
      o.unit = o.line / (o.half ? 2 : 1);
      o.capacity = Math.floor((o.height + 0.25) / o.unit);
      var summary = { composed: 0, flowed: [], planned: {}, fill: {}, adjusted: 0 };
      // Follow which side each section opens on. 0 is a right-hand page.
      var side = 0;
      Array.prototype.forEach.call(doc.querySelectorAll('.book-section'), function (s) {
        if (s.classList.contains('display')) return;
        if (s.classList.contains('part')) { side = 1; return; }
        if (s.classList.contains('frontmatter') || s.hasAttribute('data-opens-body') || s.classList.contains('chapter') && o.recto) side = 0;
        var done = null;
        try { done = composeSection(s, o, side === 0); } catch (e) { console.error('BookSane composer:', e); }
        if (done) { summary.composed++; summary.adjusted += done.adjusted || 0; summary.planned[s.id] = done.pages; summary.fill[s.id] = done.fill; side = (side + done.pages) % 2; }
        else summary.flowed.push(s.id);
      });      css.remove();
      return summary;
    });
  }

  var api = { compose: compose, numberPages: numberPages, planPages: planPages, hyphenPoints: hyphenPoints, hyphenateText: hyphenateText };
  root.BooksaneCompose = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
