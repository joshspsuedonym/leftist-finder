(() => {
  'use strict';
  const D = window.LF;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const STATE = Object.fromEntries(D.states);
  const EL = Object.fromEntries(D.elections.map(e => [e.id, e]));
  const day = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmt = iso => day(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const today = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
  const daysTo = iso => Math.round((day(iso) - today()) / 864e5);
  const link = ([u, t]) => `<a href="${esc(u)}" rel="noopener" target="_blank">${esc(t)}</a>`;
  const norm = s => s.toLowerCase().replace(/(\d+)(st|nd|rd|th)\b/g, '$1').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

  $('#checked').textContent = day(D.checked).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  $('#checked').dateTime = D.checked;
  $('#tend').insertAdjacentHTML('beforeend', Object.entries(D.tendencies).map(([k, t]) => `<option value="${k}">${esc(t.name)}</option>`).join(''));
  $('#state').insertAdjacentHTML('beforeend', D.states.map(([c, n]) => `<option value="${c}">${esc(n)}</option>`).join(''));

  // remember the last search (only in this browser)
  const KEY = 'leftist-finder.v1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { saved = {}; }
  if (typeof saved.state === 'string' && STATE[saved.state]) $('#state').value = saved.state;
  if (typeof saved.q === 'string') $('#q').value = saved.q.slice(0, 80);
  $('#rec').checked = saved.rec === true;
  if (typeof saved.tend === 'string' && D.tendencies[saved.tend]) $('#tend').value = saved.tend;
  const remember = () => { try { localStorage.setItem(KEY, JSON.stringify({ state: $('#state').value, q: $('#q').value, rec: $('#rec').checked, tend: $('#tend').value })); } catch (e) { /* private mode */ } };

  function card(c) {
    const orgs = c.by.map(id => D.orgs[id].short).join(', ');
    const kinds = [...new Set(c.by.flatMap(id => D.orgs[id].t))].map(k => D.tendencies[k].name).join(', ');
    const badge = c.tier === 'socialist'
      ? `<span class="badge soc">${c.rel === 'member' ? `${esc(orgs)} member` : `Endorsed by ${esc(orgs)}`}</span><span class="tend">${esc(kinds)}</span>`
      : `<span class="badge rec">Recommended by ${esc(orgs)}, not endorsed</span>`;
    return `<article class="cand ${c.tier}">
      <div class="cand-h"><h4>${esc(c.name)}</h4>${badge}</div>
      <p class="office">${esc(c.office)} · <span class="muted">${esc(c.status)}</span></p>
      <p>${esc(c.about)}</p>
      <p class="src"><span class="muted">Sources:</span> ${c.sources.map(link).join(' · ')}${c.site ? ` · ${link([c.site, 'Campaign site'])}` : ''}</p>
    </article>`;
  }

  function render() {
    remember();
    const st = $('#state').value, q = norm($('#q').value), rec = $('#rec').checked, tk = $('#tend').value;
    const words = q ? q.split(' ') : [];
    const matches = c => {
      const e = EL[c.election];
      if (st && e.state !== st) return false;
      if (!rec && c.tier !== 'socialist') return false;
      if (tk && !c.by.some(id => D.orgs[id].t.includes(tk))) return false;
      if (!words.length) return true;
      // numbers pick a ward or district; other words must appear in the place, office or name
      const nums = words.filter(w => /^\d+$/.test(w)), text = words.filter(w => !/^\d+$/.test(w) && !/^(ward|district|the|of)$/.test(w));
      const hay = norm([e.place, e.title, STATE[e.state], e.state, c.office, c.name].join(' '));
      if (!text.every(w => hay.includes(w))) return false;
      if (!nums.length) return true;
      const area = norm(c.area).split(' ');
      // a citywide race is on everyone's ballot in that city, so it stays when the city was named too
      const wide = c.area === 'Citywide' || c.area === 'Statewide';
      return nums.some(n => area.includes(n)) || (wide && text.some(w => norm(e.place).includes(w)));
    };
    const live = D.elections.filter(e => daysTo(e.date) >= 0).sort((a, b) => a.date.localeCompare(b.date));
    const blocks = live.map(e => {
      const cs = D.candidates.filter(c => c.election === e.id && matches(c));
      if (!cs.length) return '';
      const n = daysTo(e.date);
      return `<section class="elec" aria-labelledby="el-${e.id}">
        <div class="elec-h">
          <div><h3 id="el-${e.id}">${esc(e.title)}</h3><p class="when">${e.approx ? `<b>${esc(e.approx)}</b>` : `<b>${esc(fmt(e.date))}</b> · ${n === 0 ? 'today' : `in ${n} day${n === 1 ? '' : 's'}`}`}</p></div>
          <span class="place">${esc(e.place)}, ${esc(e.state)}</span>
        </div>
        <p class="kind ${e.closed ? 'closed' : ''}">${esc(e.kind)}${e.runoff ? ' ' + esc(e.runoff) : ''}</p>
        <p class="links">${[e.lookup, e.official].filter(Boolean).map(link).join(' · ')} · ${link(['https://www.vote.org/am-i-registered-to-vote/', 'Check your registration'])}</p>
        <div class="cands">${cs.map(card).join('')}</div>
        <p class="src small"><span class="muted">Election date:</span> ${e.sources.map(link).join(' · ')}</p>
      </section>`;
    }).filter(Boolean);
    const count = (blocks.join('').match(/<article/g) || []).length;
    const where = (st ? STATE[st] : 'the US') + (tk ? ` (${D.tendencies[tk].name})` : '');
    let html = blocks.length
      ? `<p class="count" role="status"><b>${count}</b> candidate${count === 1 ? '' : 's'} in ${esc(where)}${q ? ` matching "${esc($('#q').value.trim())}"` : ''}, soonest first.</p>${blocks.join('')}`
      : `<div class="empty" role="status"><h3>No confirmed leftist candidates ${q ? 'match that' : `in ${esc(where)}`} yet</h3>
          ${tk && D.tendencies[tk].runs !== 'often' ? `<p><b>${esc(D.tendencies[tk].name)}:</b> ${esc(D.tendencies[tk].blurb)} ${({ never: 'This current doesn\'t run candidates, so there may never be any here.', rarely: 'Groups in this current rarely run candidates.', sometimes: 'Groups in this current run candidates now and then, usually announced closer to the election.' })[D.tendencies[tk].runs]}</p>` : ''}
          <p>Most 2027 and 2028 endorsements haven't been announced yet. Check the groups below for your area, or use <a href="#check">the candidate check</a> on the people already running.</p></div>`;
    const soon = D.coming.filter(x => !st || x.state === st);
    const tg = D.targets.filter(x => !st || x.state === st).filter(x => !q || norm([x.name, x.office, STATE[x.state]].join(' ')).includes(q));
    if (tg.length && !tk) html += `<section class="targets" aria-labelledby="h-tg"><h3 id="h-tg">2028: incumbents the left wants to replace</h3>
      <p class="muted small">Not candidates: these are the people a left challenger would run against. Challengers appear in the list above once they declare.</p>
      <div class="tg-list">${tg.map(x => `<article class="tg"><h4>${esc(x.name)}</h4><p class="office">${esc(x.office)} · <span class="muted">${esc(x.role)}</span></p>
        <p><span class="badge ${/declared:/.test(x.status) ? 'soc' : 'rec'}">${esc(x.status)}</span></p><p>${esc(x.text)}</p>
        <p class="src"><span class="muted">Sources:</span> ${x.sources.map(link).join(' · ')}</p></article>`).join('')}</div></section>`;
    if (soon.length) html += `<div class="coming"><h3>Coming up</h3><ul>${soon.map(x => `<li><b>${esc(x.place)}, ${esc(x.state)}:</b> ${esc(x.text)} ${link([x.url, 'Details'])}</li>`).join('')}</ul></div>`;
    $('#results').innerHTML = html;
    // vote out the establishment, for the chosen state
    const P = D.primaries;
    $('#prim').innerHTML = st
      ? `<p><b>${esc(STATE[st])}:</b> ${esc(P.types[P.by[st]])}</p><p class="small muted">Source: ${link(P.source)}${st === 'DC' ? ` · ${link(['https://www.dcboe.org/', 'DC Board of Elections'])}` : ''}</p>`
      : `<p>Choose your state at the top of the page to see whether you can vote in its Democratic primary.</p>`;
    const vt = D.targets.filter(x => !st || x.state === st);
    const vc = D.candidates.filter(c => c.tier === 'socialist' && (!st || EL[c.election].state === st) && daysTo(EL[c.election].date) >= 0 && (c.status === 'Challenger' || c.status === 'Open seat'));
    $('#vo-local').innerHTML = (vc.length ? `<p>Left challengers and open-seat candidates ${st ? `in ${esc(STATE[st])}` : 'so far'}: ${vc.map(c => `<b>${esc(c.name)}</b> (${esc(c.office)}, ${esc(EL[c.election].place)})`).join(', ')}. Details are in the list above.</p>` : '')
      + (vt.length ? `<p>Incumbents the left has named ${st ? `in ${esc(STATE[st])}` : 'so far'}: ${vt.map(x => `<b>${esc(x.name)}</b> (${esc(x.office)}; ${esc(x.status.toLowerCase())})`).join(', ')}.</p>` : '');
    $('#orgs').innerHTML = Object.values(D.orgs).filter(o => (!o.states || !st || o.states.includes(st)) && (!tk || o.t.includes(tk))).map(o => `
      <div class="org"><h3>${link([o.url, o.name])}</h3><p class="tend">${o.t.map(k => esc(D.tendencies[k].name)).join(' · ')}</p><p>${esc(o.note)}</p>${o.extra ? `<p>${link(o.extra)}</p>` : ''}${o.kind === 'left' ? '<p class="tagline">Left-populist; check each candidate</p>' : ''}${o.states ? `<p class="tagline">${o.states.map(s => esc(STATE[s])).join(', ')} only</p>` : ''}</div>`).join('');
  }
  $('#kinds').innerHTML = Object.entries(D.tendencies).map(([k, t]) => {
    const orgs = Object.values(D.orgs).filter(o => o.t.includes(k));
    const n = D.candidates.filter(c => c.tier === 'socialist' && c.by.some(id => D.orgs[id].t.includes(k))).length;
    return `<div class="kind-c"><h3>${esc(t.name)}</h3><p>${esc(t.blurb)}</p>
      <p class="kind-m">${orgs.length ? `Groups: ${orgs.map(o => link([o.url, o.short])).join(', ')}` : 'No organisation listed'} · ${n ? `<button type="button" class="lnk" data-tend="${k}">${n} candidate${n === 1 ? '' : 's'} listed</button>` : 'no candidates listed'}</p></div>`;
  }).join('');
  $('#kinds').addEventListener('click', e => { const b = e.target.closest('[data-tend]'); if (!b) return; $('#tend').value = b.dataset.tend; render(); $('#find').scrollIntoView(); });
  $('#estab').innerHTML = D.establishment.map(x => `<li>${esc(x)}</li>`).join('');
  ['change', 'input'].forEach(ev => $('#pick').addEventListener(ev, render));
  $('#rec').addEventListener('change', render);

  // candidate check
  const box = (x, grp) => `<label class="ck"><input type="checkbox" name="${grp}" value="${x.id}"><span>${esc(x.q)}</span></label>`;
  $('#chk-yes').innerHTML = D.checks.map(x => box(x, 'y')).join('');
  $('#chk-no').innerHTML = D.flags.map(x => box(x, 'n')).join('');
  function verdict() {
    const yes = [...document.querySelectorAll('#chk input[name=y]:checked')].map(i => D.checks.find(x => x.id === i.value));
    const flags = document.querySelectorAll('#chk input[name=n]:checked').length;
    const strong = yes.some(x => x.strong), policy = yes.filter(x => !x.strong).length;
    const v = $('#verdict');
    if (!yes.length && !flags) { v.className = 'verdict'; v.innerHTML = '<p class="muted">Tick what you know about the candidate to see a result.</p>'; return; }
    let cls, title, text;
    if (flags && (strong || policy >= 3)) { cls = 'mixed'; title = 'Mixed record'; text = 'They say left things but have warning signs. Look at who funds them and how they voted before trusting the label.'; }
    else if (flags) { cls = 'no'; title = 'Not economically left'; text = 'The warning signs outweigh the rest.'; }
    else if (strong && policy >= 3) { cls = 'yes'; title = 'Leftist'; text = 'A socialist identity or endorsement backed by left economic positions.'; }
    else if (strong) { cls = 'yes'; title = 'Probably leftist'; text = 'A socialist identity or endorsement. Check their positions to be sure.'; }
    else if (policy >= 5) { cls = 'yes'; title = 'Leftist on the economy'; text = 'Left on most economic questions, even without a socialist label.'; }
    else if (policy >= 2) { cls = 'mixed'; title = 'Progressive, not leftist'; text = 'Some left positions, but not enough to clear the bar. This is the "barely left" group the list leaves out.'; }
    else { cls = 'no'; title = 'Not enough to go on'; text = 'Few left economic positions so far.'; }
    v.className = 'verdict ' + cls;
    v.innerHTML = `<h3>${title}</h3><p>${text}</p><p class="small muted">${policy} of ${D.checks.filter(x => !x.strong).length} economic positions${strong ? ', plus a socialist identity or endorsement' : ''}${flags ? `, ${flags} warning sign${flags === 1 ? '' : 's'}` : ''}.</p>`;
  }
  $('#chk').addEventListener('change', verdict);
  verdict();
  render();
})();
