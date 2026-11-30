const CIK = '0001879726';
const esc = s => String(s == null ? '' : s).replace(/[&<>\"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const drawer = document.getElementById('drawer');
const overlay = document.getElementById('overlay');
const burger = document.getElementById('burger');
let filings = [];

function openDrawer(){ drawer.classList.add('open'); overlay.classList.add('show'); burger.setAttribute('aria-expanded','true'); renderDrawer(); }
function closeDrawer(){ drawer.classList.remove('open'); overlay.classList.remove('show'); burger.setAttribute('aria-expanded','false'); }
burger.addEventListener('click', () => drawer.classList.contains('open') ? closeDrawer() : openDrawer());
overlay.addEventListener('click', closeDrawer);
document.addEventListener('keydown', e => { if(e.key === 'Escape') closeDrawer(); });
document.getElementById('drawerStocks').addEventListener('click', closeDrawer);
document.getElementById('stocksBtn').addEventListener('click', closeDrawer);

function renderDrawer(){
  const q = document.getElementById('search').value.trim().toLowerCase();
  const items = filings.filter(f => !q || (f.form + ' ' + f.date).toLowerCase().includes(q));
  document.getElementById('drawerList').innerHTML = items.map(f =>
    '<a href="#filing-' + f.idx + '" data-idx="' + f.idx + '">' + esc(f.form) + '<span>' + esc(f.date) + '</span></a>'
  ).join('') || '<p class="plainnote">No filings match.</p>';
  document.querySelectorAll('#drawerList a').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    gotoFiling(parseInt(a.dataset.idx, 10));
  }));
}
document.getElementById('search').addEventListener('input', renderDrawer);

function gotoFiling(i){
  closeDrawer();
  document.getElementById('sort').value = 'newest';
  document.getElementById('formFilter').value = 'all';
  render();
  setTimeout(() => {
    const el = document.getElementById('filing-' + i);
    if (el) el.scrollIntoView({behavior:'smooth', block:'start'});
  }, 50);
}

function buildFormFilter(){
  const forms = {};
  filings.forEach(f => { forms[f.form] = (forms[f.form] || 0) + 1; });
  const formSel = document.getElementById('formFilter');
  Object.keys(forms).sort((a,b) => forms[b] - forms[a] || a.localeCompare(b)).forEach(f => {
    const o = document.createElement('option');
    o.value = f;
    o.textContent = f + ' (' + forms[f] + ')';
    formSel.appendChild(o);
  });
}

function visible(){
  let a = filings.slice();
  const f = document.getElementById('formFilter').value;
  if (f !== 'all') a = a.filter(x => x.form === f);
  const s = document.getElementById('sort').value;
  if (s === 'newest') a.sort((x,y) => y.date.localeCompare(x.date) || y.idx - x.idx);
  else if (s === 'oldest') a.sort((x,y) => x.date.localeCompare(y.date) || x.idx - y.idx);
  else if (s === 'formAZ') a.sort((x,y) => x.form.localeCompare(y.form) || y.date.localeCompare(x.date));
  else if (s === 'formZA') a.sort((x,y) => y.form.localeCompare(x.form) || y.date.localeCompare(x.date));
  return a;
}

function render(){
  const a = visible();
  document.getElementById('count').textContent = a.length + ' of ' + filings.length + ' filings';
  document.getElementById('cards').innerHTML = a.map(f => {
    let h = '<div class="card" id="filing-' + f.idx + '"><div class="meta">' + esc(f.form) + ' · filed ' + esc(f.date);
    if (f.reportDate && f.reportDate !== f.date) h += ' · report ' + esc(f.reportDate);
    h += '</div><h2>What this filing says</h2>';
    if (f.bullets && f.bullets.length) {
      h += '<ul>' + f.bullets.map(b => '<li>' + esc(b) + '</li>').join('') + '</ul>';
      if (f.why) h += '<p class="why">' + esc(f.why) + '</p>';
    } else {
      h += '<p class="plainnote">No plain-word summary yet for this filing. Use the original link below.</p>';
    }
    h += '<p><a href="' + esc(f.url) + '" target="_blank" rel="noopener">Read the original SEC filing</a></p></div>';
    return h;
  }).join('');
}
document.getElementById('sort').addEventListener('change', render);
document.getElementById('formFilter').addEventListener('change', render);

async function load(){
  try {
    const r = await fetch('https://data.sec.gov/submissions/CIK' + CIK + '.json');
    if (!r.ok) throw new Error('SEC returned ' + r.status);
    const s = await r.json();
    const rec = s.filings.recent;
    filings = [];
    for (let i = 0; i < rec.form.length; i++) {
      const acc = rec.accessionNumber[i], doc = rec.primaryDocument[i];
      if (!acc || !doc) continue;
      const su = SUMMARIES[acc] || {b:[], w:''};
      filings.push({
        idx: filings.length,
        form: rec.form[i], date: rec.filingDate[i], reportDate: rec.reportDate[i],
        url: 'https://www.sec.gov/Archives/edgar/data/' + parseInt(CIK,10) + '/' + acc.replace(/-/g,'') + '/' + doc,
        bullets: su.b || [], why: su.w || ''
      });
    }
    const withSummary = filings.filter(f => f.bullets.length).length;
    document.getElementById('summaryNote').textContent =
      'All ' + filings.length + ' filings are listed with links to the originals. The ' + withSummary +
      ' newest substantive filings also have plain-word summaries made on this PC.';
    buildFormFilter();
    renderDrawer();
    render();
  } catch (e) {
    document.getElementById('summaryNote').innerHTML =
      'Could not load filings from the SEC right now (' + esc(e.message) + '). ' +
      '<a href="https://www.sec.gov/edgar/browse/?CIK=' + parseInt(CIK,10) + '" target="_blank" rel="noopener">Browse them on EDGAR</a>.';
  }
}
load();
