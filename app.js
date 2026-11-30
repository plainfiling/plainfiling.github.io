const esc = s => String(s == null ? '' : s).replace(/[&<>\"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const drawer = document.getElementById('drawer');
const overlay = document.getElementById('overlay');
const burger = document.getElementById('burger');
const searchInput = document.getElementById('tickerSearch');
const results = document.getElementById('tickerResults');
const formSel = document.getElementById('formFilter');
const sortSel = document.getElementById('sort');
const TICKERS = typeof TICKER_LIST !== 'undefined' ? TICKER_LIST : [];
const DEFAULT_T = {ticker:'SIDU',cik:1879726,name:'Sidus Space, Inc.',exchange:'NASDAQ'};
let filings = [];
let current = DEFAULT_T;
let saved = [];
let viewMode = 'explained';
try { saved = JSON.parse(localStorage.getItem('plainFilingTickers') || '[]'); } catch (e) { saved = []; }

const FORMS = {
  '8-K':'A short report filed when something important happens — a CEO change, a big contract, earnings, or a major deal.',
  '10-K':'The yearly report. It covers the business, the risks and audited money results for the whole year.',
  '10-Q':'A quarterly report. A shorter money update filed every three months.',
  'S-1':'The first paperwork a company files before selling shares to the public.',
  'S-3':'A shorter registration for a company that already files reports with the SEC.',
  '424B5':'A prospectus. It lists the share price, what the money is for and the risks of this offering.',
  '424B3':'A prospectus. It lists the share price, what the money is for and the risks of this offering.',
  'FWP':'Extra sales material for a share offering, filed with the SEC.',
  '3':'An insider form. It is the first report of the shares an officer, director or big owner holds.',
  '4':'An insider form. It reports when an officer, director or big owner buys or sells company shares.',
  '5':'An insider form. It is the yearly update of what an insider owns.',
  'SC 13D':'A report from an investor who now owns 5% or more of the company, with their plans.',
  'SC 13G':'A report from an investor who now owns 5% or more of the company, usually without plans to change it.',
  'DEF 14A':'Proxy statement. It explains what shareholders will vote on at the annual meeting.',
  'DEFA14A':'Extra proxy material sent out around the annual meeting.',
  '8-A12B':'The form used to register a class of shares so it can trade on an exchange.',
  '15-12B':'A notice that the company is stopping its SEC reporting, often after leaving an exchange.',
  'NT 10-K':'A notice that the yearly report will be filed late.',
  'NT 10-Q':'A notice that the quarterly report will be filed late.',
  '144':'A notice that an insider plans to sell shares that were previously restricted.',
  'ARS':'The annual report sent to shareholders.',
  '11-K':'The yearly report for an employee share or benefit plan.'
};
function formHelp(form){
  if (FORMS[form]) return FORMS[form];
  const base = String(form).replace(/\/A$/,'').trim();
  if (FORMS[base]) return FORMS[base] + ' This one is an amendment — it fixes or adds to an earlier filing.';
  if (/^424B/.test(form)) return 'A prospectus. It gives the price, the plan for the money and the risks of this share offering.';
  if (/^S-/.test(form)) return 'A registration statement. It describes the company and the securities it wants to offer.';
  if (/^NT /.test(form)) return 'A notice that a yearly or quarterly report will be filed late.';
  if (/^DEF/.test(form)) return 'Proxy material. It explains what shareholders will vote on at the annual meeting.';
  if (/^SC 13/.test(form)) return 'A report from an investor who now owns 5% or more of the company’s shares.';
  if (/^FWP/.test(form)) return 'Extra sales material for a share offering, filed with the SEC.';
  if (/^[345]$/.test(form)) return 'An insider form. It reports share ownership or trades by officers, directors or large owners.';
  return 'This is an SEC form — one of the reports or notices a public company must file. Open the original to see what it says.';
}
function explainForm(btn){
  const row = btn.parentElement;
  const next = row.nextElementSibling;
  if (next && next.classList.contains('formNote')) { next.remove(); return; }
  document.querySelectorAll('.formNote').forEach(n => n.remove());
  const note = document.createElement('p');
  note.className = 'formNote';
  note.textContent = formHelp(btn.dataset.form);
  row.insertAdjacentElement('afterend', note);
}

function openDrawer(){ drawer.classList.add('open'); overlay.classList.add('show'); burger.setAttribute('aria-expanded','true'); renderDrawer(); }
function closeDrawer(){ drawer.classList.remove('open'); overlay.classList.remove('show'); burger.setAttribute('aria-expanded','false'); document.querySelectorAll('.formNote').forEach(n => n.remove()); }
burger.addEventListener('click', () => drawer.classList.contains('open') ? closeDrawer() : openDrawer());
overlay.addEventListener('click', closeDrawer);
document.addEventListener('keydown', e => { if(e.key === 'Escape') closeDrawer(); });
document.getElementById('drawerStocks').addEventListener('click', closeDrawer);
document.getElementById('stocksBtn').addEventListener('click', closeDrawer);

function renderDrawer(){
  const q = document.getElementById('search').value.trim().toLowerCase();
  const items = filings.filter(f => !q || (f.form + ' ' + f.date).toLowerCase().includes(q));
  document.getElementById('drawerList').innerHTML = items.map(f =>
    '<div class="drawerRow"><a href="#filing-' + f.idx + '" data-idx="' + f.idx + '">' + esc(f.form) + '<span>' + esc(f.date) + '</span></a>' +
    '<button class="help" data-form="' + esc(f.form) + '" title="What is ' + esc(f.form) + '?" aria-label="What is ' + esc(f.form) + '?">?</button></div>'
  ).join('') || '<p class="plainnote">No filings match.</p>';
  document.querySelectorAll('#drawerList a').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); gotoFiling(parseInt(a.dataset.idx, 10));
  }));
  document.querySelectorAll('#drawerList .help').forEach(b => b.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation(); explainForm(b);
  }));
}
document.getElementById('search').addEventListener('input', renderDrawer);

function gotoFiling(i){
  closeDrawer();
  const target = filings.find(f => f.idx === i);
  if (target && !(target.bullets && target.bullets.length)) viewMode = 'all';
  sortSel.value = 'newest';
  formSel.value = 'all';
  render();
  setTimeout(() => {
    const el = document.getElementById('filing-' + i);
    if (el) el.scrollIntoView({behavior:'smooth', block:'start'});
  }, 50);
}

function buildFormFilter(){
  formSel.innerHTML = '<option value="all">All forms</option>';
  const forms = {};
  filings.forEach(f => { forms[f.form] = (forms[f.form] || 0) + 1; });
  Object.keys(forms).sort((a,b) => forms[b] - forms[a] || a.localeCompare(b)).forEach(f => {
    const o = document.createElement('option');
    o.value = f;
    o.textContent = f + ' (' + forms[f] + ')';
    formSel.appendChild(o);
  });
}

function visible(){
  let a = filings.slice();
  if (viewMode === 'explained') a = a.filter(x => x.bullets && x.bullets.length);
  const f = formSel.value;
  if (f !== 'all') a = a.filter(x => x.form === f);
  const s = sortSel.value;
  if (s === 'newest') a.sort((x,y) => y.date.localeCompare(x.date) || y.idx - x.idx);
  else if (s === 'oldest') a.sort((x,y) => x.date.localeCompare(y.date) || x.idx - y.idx);
  else if (s === 'formAZ') a.sort((x,y) => x.form.localeCompare(y.form) || y.date.localeCompare(x.date));
  else if (s === 'formZA') a.sort((x,y) => y.form.localeCompare(x.form) || y.date.localeCompare(x.date));
  return a;
}

function render(){
  const a = visible();
  const explained = filings.filter(f => f.bullets && f.bullets.length).length;
  document.getElementById('count').textContent = a.length + ' shown · ' + explained + ' explained of ' + filings.length;
  document.getElementById('viewToggle').textContent = viewMode === 'explained'
    ? 'Show all ' + filings.length + ' filings' : 'Show explained only';
  document.getElementById('cards').innerHTML = a.map(f => {
    let h = '<div class="card" id="filing-' + f.idx + '"><div class="meta">' + esc(f.form) + ' · filed ' + esc(f.date);
    if (f.reportDate && f.reportDate !== f.date) h += ' · report ' + esc(f.reportDate);
    h += ' <button class="help" data-form="' + esc(f.form) + '" title="What is ' + esc(f.form) + '?">?</button>';
    h += '</div><h2>' + esc(f.form) + ' — what it is</h2><p class="plainnote">' + esc(formHelp(f.form)) + '</p>';
    if (f.bullets && f.bullets.length) {
      h += '<ul>' + f.bullets.map(b => '<li>' + esc(b) + '</li>').join('') + '</ul>';
      if (f.why) h += '<div class="meaning"><span class="meta">What it means for you</span><p>' + esc(f.why) + '</p></div>';
    } else {
      h += '<p class="plainnote">No plain-word summary yet for this filing. Use the original link below.</p>';
    }
    h += '<p><a href="' + esc(f.url) + '" target="_blank" rel="noopener">Read the original SEC filing</a></p></div>';
    return h;
  }).join('');
  document.querySelectorAll('#cards .help').forEach(b => b.addEventListener('click', () => {
    document.getElementById('search').value = b.dataset.form;
    openDrawer();
  }));
}
sortSel.addEventListener('change', render);
formSel.addEventListener('change', render);
document.getElementById('viewToggle').addEventListener('click', () => {
  viewMode = viewMode === 'explained' ? 'all' : 'explained';
  render();
});

function renderChart(t){
  const host = document.getElementById('chartHost');
  host.innerHTML = '';
  const widget = document.createElement('div');
  widget.className = 'tradingview-widget-container__widget';
  const copy = document.createElement('div');
  copy.className = 'tradingview-widget-copyright';
  const a = document.createElement('a');
  a.href = 'https://www.tradingview.com/symbols/' + t.exchange + '-' + t.ticker + '/';
  a.rel = 'noopener'; a.target = '_blank';
  a.textContent = t.ticker + ' price';
  copy.appendChild(a);
  copy.appendChild(document.createTextNode(' by TradingView'));
  const cfg = {
    symbols: [[t.exchange + ':' + t.ticker + '|' + t.ticker]],
    chartOnly: false, width: '100%', height: 160, locale: 'en', colorTheme: 'light',
    isTransparent: true, autosize: false, backgroundColor: '#ffffff', lineColor: '#2962FF',
    scalePosition: 'right', fontFamily: '-apple-system, BlinkMacSystemFont, Trebuchet MS, Roboto, Ubuntu, sans-serif',
    fontSize: 14, noTimeScale: false, valuesTracking: '1', changeMode: 'price-and-percent',
    chartType: 'area', hideDateRanges: true, hideSymbolLogo: true
  };
  const script = document.createElement('script');
  script.type = 'text/javascript';
  script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-symbol-overview.js';
  script.async = true;
  script.textContent = JSON.stringify(cfg, null, 2);
  host.appendChild(widget); host.appendChild(copy); host.appendChild(script);
}

function findByTicker(sym){
  const s = String(sym || '').trim().toUpperCase();
  if (!s) return null;
  if (s === DEFAULT_T.ticker) return DEFAULT_T;
  const row = TICKERS.find(x => x[0] === s);
  return row ? {ticker:row[0], cik:row[1], name:row[2], exchange:row[3]} : null;
}

function renderChips(){
  const host = document.getElementById('recentTickers');
  const items = [DEFAULT_T].concat(saved);
  const seen = {};
  host.innerHTML = items.filter(t => { if (seen[t.ticker]) return false; seen[t.ticker] = 1; return true; })
    .map(t => '<button class="chip' + (t.ticker === current.ticker ? ' current' : '') + '" data-ticker="' + esc(t.ticker) + '">' + esc(t.ticker) + '</button>').join('');
  host.querySelectorAll('.chip').forEach(b => b.addEventListener('click', () => {
    const t = findByTicker(b.dataset.ticker) || saved.find(x => x.ticker === b.dataset.ticker);
    if (t) selectTicker(t);
  }));
}

function selectTicker(t, quiet){
  current = t;
  document.getElementById('tickerTitle').textContent = t.ticker + ' · ' + t.name;
  document.getElementById('brokerLine').textContent = 'These brokers let you search for the ticker ' + t.ticker + '. This is a plain list, not a recommendation — do your own research first.';
  const rh = document.getElementById('robinhoodLink');
  rh.href = t.exchange === 'OTC' ? 'https://robinhood.com/' : 'https://robinhood.com/stocks/' + t.ticker;
  document.getElementById('robinhoodNote').textContent = t.exchange === 'OTC' ? ' — search on their site' : ' — direct ' + t.ticker + ' page';
  renderChart(t);
  saved = [t].concat(saved.filter(x => x.ticker !== t.ticker)).slice(0, 8);
  try { localStorage.setItem('plainFilingTickers', JSON.stringify(saved)); } catch (e) {}
  renderChips();
  searchInput.value = '';
  results.hidden = true;
  sortSel.value = 'newest';
  viewMode = 'explained';
  loadFilings(t);
  if (!quiet) window.scrollTo({top:0, behavior:'smooth'});
}

searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim().toUpperCase();
  if (!q) { results.hidden = true; results.innerHTML = ''; return; }
  const matches = TICKERS.filter(x => x[0].startsWith(q) || String(x[2]).toUpperCase().includes(q)).slice(0, 12);
  results.innerHTML = matches.map(x => '<button data-ticker="' + esc(x[0]) + '">' + esc(x[0]) + '<small>' + esc(x[2]) + ' · ' + esc(x[3]) + '</small></button>').join('') ||
    '<div class="empty">No match in the local SEC list of ' + TICKERS.length + ' tickers.</div>';
  results.hidden = false;
  results.querySelectorAll('button').forEach(b => b.addEventListener('mousedown', e => {
    e.preventDefault();
    const t = findByTicker(b.dataset.ticker);
    if (t) selectTicker(t);
  }));
});
searchInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    const t = findByTicker(searchInput.value);
    if (t) selectTicker(t);
    else { results.innerHTML = '<div class="empty">No match. Try a full ticker like AAPL or a company name.</div>'; results.hidden = false; }
  }
  if (e.key === 'Escape') { results.hidden = true; searchInput.blur(); }
});
document.addEventListener('click', e => { if (!e.target.closest('.searchwrap')) results.hidden = true; });

async function loadFilings(t){
  filings = [];
  document.getElementById('filingHeading').textContent = t.ticker + ' filings';
  document.getElementById('summaryNote').textContent = 'Loading the filing list from the SEC…';
  formSel.innerHTML = '<option value="all">All forms</option>';
  document.getElementById('cards').innerHTML = '';
  document.getElementById('count').textContent = '';
  try {
    let rec;
    if (t.cik === 1879726 && typeof DEFAULT_FILINGS !== 'undefined') {
      rec = DEFAULT_FILINGS;
    } else {
      const r = await fetch('https://data.sec.gov/submissions/CIK' + String(t.cik).padStart(10, '0') + '.json');
      if (!r.ok) throw new Error('SEC returned ' + r.status);
      rec = (await r.json()).filings.recent;
    }
    for (let i = 0; i < rec.form.length; i++) {
      const acc = rec.accessionNumber[i], doc = rec.primaryDocument[i];
      if (!acc || !doc) continue;
      const su = (t.cik === 1879726 && SUMMARIES[acc]) ? SUMMARIES[acc] : {b:[], w:''};
      filings.push({
        idx: filings.length, form: rec.form[i], date: rec.filingDate[i], reportDate: rec.reportDate[i],
        url: 'https://www.sec.gov/Archives/edgar/data/' + t.cik + '/' + acc.replace(/-/g,'') + '/' + doc,
        bullets: su.b || [], why: su.w || ''
      });
    }
    const withSummary = filings.filter(f => f.bullets.length).length;
    viewMode = withSummary ? 'explained' : 'all';
    document.getElementById('summaryNote').textContent =
      withSummary === filings.length
        ? 'All ' + filings.length + ' filings have a plain-word summary and a "what it means" note. Every card links to the original.'
        : withSummary
          ? 'Showing the ' + withSummary + ' filings with plain-word summaries. Use the button below to see all ' + filings.length + ' filings from the SEC.'
          : 'No plain-word summaries for this ticker yet — all ' + filings.length + ' filings are listed with links to the originals.';
    buildFormFilter();
    renderDrawer();
    render();
  } catch (e) {
    document.getElementById('summaryNote').innerHTML =
      'Could not load filings from the SEC right now (' + esc(e.message) + '). ' +
      '<a href="https://www.sec.gov/edgar/browse/?CIK=' + t.cik + '" target="_blank" rel="noopener">Browse them on EDGAR</a>.';
    renderDrawer();
  }
}

selectTicker(DEFAULT_T, true);
