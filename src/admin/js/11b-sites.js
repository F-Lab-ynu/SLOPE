// ---------- 教材：外部サイト（FCE・CPA など、起業部がすすめるサイト）。部員の「学ぶ › 外部サイト」に出る ----------
// データは教材のプログラムと同じ行（program）の sites に持つ：{ id, url, name, desc, img }
function sites() { if (!S.program) S.program = {}; if (!S.program.sites) S.program.sites = []; return S.program.sites; }
// 部員に見えるのは「確定」した中身（live）だけ。編集中の変更は確定するまで出ない
var SITE_KEYS = ['url', 'name', 'desc', 'img'];
function siteLive(s) { var o = {}; SITE_KEYS.forEach(function (k) { o[k] = s[k] || ''; }); return o; }
function siteState(s) { if (!s.live) return 'draft'; var a = siteLive(s); return SITE_KEYS.every(function (k) { return a[k] === (s.live[k] || ''); }) ? 'pub' : 'dirty'; } // 項目ごとに比べる（保存すると項目の並び順が変わるため、まとめて文字列で比べない）
function sitePublish(s) { if (!s.url) { toast('URLを入れてください'); var u = document.getElementById('siteurl'); if (u) u.focus(); return; } snap(); var first = !s.live; s.live = siteLive(s); siteSave(); toast(first ? '確定しました。部員の画面に出ます' : '変更を部員の画面に反映しました'); }
function siteUnpub(s) { snap(); delete s.live; siteSave(); toastUndo('部員の画面から外しました（下書きに戻しました）'); }
function siteRevert(s) { if (!s.live) return; snap(); SITE_KEYS.forEach(function (k) { s[k] = s.live[k]; }); siteSave(); toast('確定した内容に戻しました'); }
function siteGet(id) { return sites().filter(function (s) { return s.id === id; })[0]; }
function siteSave() { S.program.updated = Date.now(); save(); render(); p2SiteFrame(); }
var SITE_TRIED = {};
function siteFetch(s, force) { // サイト名・サムネイルを取りにいく（足りないときだけ）
  if (!s || !/^https?:\/\//.test(s.url || '') || (!force && (SITE_TRIED[s.url] || (s.name && s.img != null)))) return; SITE_TRIED[s.url] = 1;
  fetch('https://api.microlink.io/?url=' + encodeURIComponent(s.url)).then(function (r) { return r.json(); }).then(function (j) {
    var d = (j && j.data) || {}, im = (d.image && d.image.url) || (d.logo && d.logo.url) || '', ch = false;
    if (s.img == null || force) { s.img = /^https:/.test(im) ? im : ''; ch = true; }
    if (d.title && !s.name) { s.name = String(d.title).replace(/\s+/g, ' ').trim().slice(0, 80); ch = true; }
    if (ch) { var a = document.activeElement, keep = a && a.id; siteSave(); if (keep) { var el = document.getElementById(keep); if (el) el.focus(); } }
  }).catch(function () {});
}
function siteThumb(s, cls) {
  var ph = '<span class="' + cls + ' ph">' + esc(host(s.url) || 'サイト') + '</span>';
  return s.img ? '<img class="' + cls + '" src="' + esc(s.img) + '" alt="" referrerpolicy="no-referrer" loading="lazy" onerror="this.outerHTML=' + esc(JSON.stringify(ph)).replace(/"/g, '&quot;') + '">' : ph;
}
function siteNew() { snap(); var s = { id: GID(), url: '', name: '', desc: '' }; sites().push(s); UI.ssel = s.id; siteSave(); setTimeout(function () { var u = document.getElementById('siteurl'); if (u) u.focus(); }, 0); }
function siteDel(id) { var a = sites(), i = a.indexOf(siteGet(id)); if (i < 0) return; snap(); var s = a.splice(i, 1)[0]; if (UI.ssel === id) UI.ssel = (a[i] || a[i - 1] || {}).id || null; siteSave(); toastUndo('「' + (s.name || host(s.url) || 'サイト') + '」を削除しました'); }
function siteStep(id, dir) { var a = sites(), i = a.indexOf(siteGet(id)), j = i + dir; if (i < 0 || j < 0 || j >= a.length) return; snap(); var x = a[j]; a[j] = a[i]; a[i] = x; siteSave(); }
function siteMenu(id, x, y) {
  var s = siteGet(id); if (!s) { openMenu('外部サイト', [['新しいサイト', siteNew]], x, y); return; }
  UI.ssel = id; render(); var a = sites(), i = a.indexOf(s);
  openMenu(s.name || host(s.url) || 'サイト', [['サイトを開く', function () { if (s.url) window.open(s.url, '_blank', 'noopener'); }, false, s.url ? '' : 'URLがありません'], 'sep',
    ['上へ（Alt+↑）', function () { siteStep(id, -1); }, false, i === 0 ? '先頭' : ''], ['下へ（Alt+↓）', function () { siteStep(id, 1); }, false, i >= a.length - 1 ? '末尾' : ''],
    (siteState(s) === 'pub' ? ['非公開にする', function () { siteUnpub(s); }] : ['確定して公開', function () { sitePublish(s); }]),
    ['サムネイルを取り直す', function () { siteFetch(s, true); toast('サムネイルを取りにいきました'); }, false, s.url ? '' : 'URLがありません'], 'sep',
    ['新しいサイト', siteNew], ['削除', function () { siteDel(id); }, true]], x, y);
}
function siteRows() {
  var a = sites(); if (!a.length) return '<div class="p2empty sm">まだありません。＋で追加</div>';
  return a.map(function (s, i) {
    var on = UI.ssel === s.id;
    return '<div class="sr' + (on ? ' on' : '') + '" data-site="' + s.id + '" draggable="true" tabindex="' + (on || (!UI.ssel && i === 0) ? 0 : -1) + '" role="option" aria-selected="' + on + '">' + siteThumb(s, 'srth') +
      '<span class="srn">' + (esc(s.name) || '<i class="dim">名前なし</i>') + '<small>' + esc(host(s.url) || 'URL未設定') + '</small></span>' + ({ draft: '<span class="srst">下書き</span>', dirty: '<span class="srst dirty" title="確定していない変更があります">未確定</span>', pub: '' })[siteState(s)] + '<button class="rmore" type="button" tabindex="-1" aria-label="その他" title="その他">' + ic('more') + '</button></div>';
  }).join('');
}
function sitePubBox(s) {
  var st = siteState(s);
  if (st === 'draft') return '<span class="sitepub"><span class="sitest">下書き · 部員には見えません</span><span class="sitepb"><button class="btn sm primary" data-sa="pub">確定して公開</button></span></span>';
  if (st === 'dirty') return '<span class="sitepub"><span class="sitest dirty">未確定の変更があります</span><span class="sitepb"><button class="btn sm" data-sa="revert">元に戻す</button><button class="btn sm primary" data-sa="pub">確定</button></span></span>';
  return '<span class="sitepub"><span class="sitest on">公開中</span><span class="sitepb"><button class="btn sm" data-sa="unpub">非公開にする</button></span></span>';
}
function siteEditor() {
  var s = siteGet(UI.ssel); if (!s) return '<div class="p2empty">左から選ぶか、＋でサイトを追加</div>';
  setTimeout(function () { siteFetch(s); }, 0);
  return '<div class="p2crumb"><span>外部サイト</span></div>' +
    '<input class="p2title" id="sitename" data-sf="name" value="' + esc(s.name || '') + '" placeholder="サイト名" aria-label="サイト名" autocomplete="off">' +
    '<label class="p2fld">URL<input class="input" id="siteurl" data-sf="url" type="url" value="' + esc(s.url || '') + '" aria-label="URL" autocomplete="off" spellcheck="false"></label>' +
    '<label class="p2fld">起業部からの説明<textarea class="input" id="sitedesc" data-sf="desc" rows="4" aria-label="起業部からの説明">' + esc(s.desc || '') + '</textarea></label>' +
    '<div class="p2fld"><span>サムネイル</span><div class="sitethw">' + siteThumb(s, 'siteth') + '<span class="sitethb"><button class="btn sm" data-sa="refetch"' + (s.url ? '' : ' disabled') + '>サイトから取り直す</button><label class="sitethu">画像のURLで指定<input class="input" data-sf="img" value="' + esc(s.img || '') + '" aria-label="サムネイル画像のURL" autocomplete="off" spellcheck="false"></label></span></div></div>' +
    '<div class="sitefoot"><span class="sitefl"><button class="btn sm" data-sa="open"' + (s.url ? '' : ' disabled') + '>サイトを開く</button><button class="btn sm danger" data-sa="del">削除</button></span>' + sitePubBox(s) + '</div>';
}
var viewTracksProg = viewTracks;
viewTracks = function () {
  var seg = '<span class="p2seg" role="tablist"><button role="tab" data-p2mode="prog" aria-selected="' + (P2UI.mode !== 'site') + '">プログラム</button><button role="tab" data-p2mode="site" aria-selected="' + (P2UI.mode === 'site') + '">外部サイト</button></span>';
  if (P2UI.mode !== 'site') return viewTracksProg().replace('<div class="p2bar"><span>プログラム</span>', '<div class="p2bar">' + seg);
  if (UI.ssel && !siteGet(UI.ssel)) UI.ssel = null;
  var slot = P2UI.noPv ? '<button class="p2pvopen" data-p2ui="pv" title="部員の画面を開く">' + CLL + '<span>部員の画面</span></button>' : '<aside class="p2pv slot" id="p2pvslot" aria-label="部員の画面"></aside>';
  return top('教材') + '<div class="wk p2wk sitewk' + (P2UI.noTree ? ' notree' : '') + (UI.ssel ? ' has' : '') + '"><aside class="p2tree"><div class="p2bar">' + seg + '<span class="p2tb"><button class="ib p2fold" data-p2ui="tree" title="一覧を畳む" aria-label="一覧を畳む">' + CLL + '</button><button class="ib sitebar" data-sa="new" title="サイトを追加" aria-label="サイトを追加">' + ic('plus') + '</button></span></div>' +
    '<div class="p2list" role="listbox" aria-label="外部サイト">' + siteRows() + '</div></aside><main class="p2main">' + (P2UI.noTree ? '<button class="p2treeopen" data-p2ui="tree">' + CLR + '外部サイト</button>' : '') + '<button class="p2back" data-sgo="">' + ic('back') + '一覧</button><div class="p2cols' + (P2UI.noPv ? ' nopv' : '') + '"><div class="p2ed">' + siteEditor() + '</div>' + slot + '</div></main></div>';
};
// 右の部員画面：外部サイトを開いているときは「学ぶ › 外部サイト」を見せる
function p2SiteFrame(tries) {
  setTimeout(function () {
    var f = document.querySelector('#p2pvf iframe'); if (!f) return;
    try { var w = f.contentWindow; if (!w.__comp) { if ((tries || 0) < 30) p2SiteFrame((tries || 0) + 1); return; } if (w.__comp) { var st = w.__comp.state || {}, want = P2UI.mode === 'site' ? 'site' : (st.lseg === 'site' ? 'study' : st.lseg); if (st.tab !== 'learn' || st.lseg !== want) w.__comp.setState({ tab: 'learn', sub: null, lseg: want }); } } catch (e) {}
  }, 60);
}
document.addEventListener('load', function (e) { if (e.target && e.target.matches && e.target.matches('#p2pvf iframe')) p2SiteFrame(); }, true);
// 読み直すときも、いま見ている方（プログラム／外部サイト）のまま
p2FrameReload = function () { var f = P2F && P2F.querySelector('iframe'); if (f) f.src = 'index.html?embed=1&tab=learn' + (P2UI.mode === 'site' ? '&lseg=site' : '') + '&r=' + Date.now(); };
document.addEventListener('click', function (e) {
  if (!e.target.closest) return;
  var m = e.target.closest('[data-p2mode]'); if (m) { e.preventDefault(); P2UI.mode = m.dataset.p2mode; p2UiSave(); render(); p2Frame(); p2SiteFrame(); return; }
  if (S.view !== 'tracks' || P2UI.mode !== 'site') return;
  var a = e.target.closest('[data-sa]'), go = e.target.closest('[data-sgo]'), r = e.target.closest('.sr'), s = siteGet(UI.ssel);
  if (a) { e.preventDefault(); var k = a.dataset.sa;
    if (k === 'new') siteNew();
    if (k === 'del' && s) siteDel(s.id);
    if (k === 'open' && s && s.url) window.open(s.url, '_blank', 'noopener');
    if (k === 'pub' && s) sitePublish(s);
    if (k === 'unpub' && s) siteUnpub(s);
    if (k === 'revert' && s) siteRevert(s);
    if (k === 'refetch' && s) { siteFetch(s, true); toast('サムネイルを取りにいきました'); }
    return; }
  if (go) { e.preventDefault(); UI.ssel = go.dataset.sgo || null; render(); return; }
  if (r) { if (e.target.closest('.rmore')) { var b = e.target.closest('.rmore').getBoundingClientRect(); siteMenu(r.dataset.site, b.left, b.bottom + 4); return; } if (UI.ssel !== r.dataset.site) { UI.ssel = r.dataset.site; render(); var n = document.querySelector('.sr[data-site="' + UI.ssel + '"]'); if (n) n.focus(); } }
});
window.addEventListener('contextmenu', function (e) {
  if (S.view !== 'tracks' || P2UI.mode !== 'site' || !e.target.closest) return;
  var r = e.target.closest('.sr'); if (r) { e.preventDefault(); e.stopImmediatePropagation(); siteMenu(r.dataset.site, e.clientX, e.clientY); return; }
  if (e.target.closest('.sitewk .p2list')) { e.preventDefault(); e.stopImmediatePropagation(); siteMenu(null, e.clientX, e.clientY); }
}, true);
// 入力は打ち終わったら（change）保存。URLを変えたら題名・サムネイルを取り直す
document.addEventListener('change', function (e) {
  var el = e.target; if (!el.dataset || !el.dataset.sf) return; var s = siteGet(UI.ssel); if (!s) return;
  var k = el.dataset.sf, v = el.value.trim();
  if (k === 'url') { if (v && !/^https?:\/\//.test(v)) v = 'https://' + v; if (v === s.url) return; snap(); s.url = v; el.value = v; if (s.img === '' || s.img == null) delete s.img; siteFetch(s); }
  else if (k === 'img') { s.img = v; }
  else { if ((s[k] || '') === el.value) return; s[k] = k === 'desc' ? el.value.replace(/\s+$/, '') : v; }
  setTimeout(siteSaveKeep, 0); // 次の欄にカーソルが移ってから描き直し、カーソルを戻す
  toast(s.live ? '保存しました（確定で部員に反映）' : '下書きに保存しました'); // 部員にはまだ出ないことが分かるように
});
function siteSaveKeep() { var a = document.activeElement, id = a && a.id, st = a && a.selectionStart, en = a && a.selectionEnd; siteSave(); if (id) { var el = document.getElementById(id); if (el && el !== document.activeElement) { el.focus(); try { if (st != null) el.setSelectionRange(st, en); } catch (x) {} } } }
document.addEventListener('keydown', function (e) {
  if (S.view !== 'tracks' || P2UI.mode !== 'site' || !e.target.closest) return;
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !document.getElementById('modal').children.length) { var cs = siteGet(UI.ssel); if (cs) { e.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); sitePublish(cs); } return; }
  if (e.target.id === 'siteurl' && e.key === 'Enter' && !e.isComposing) { e.preventDefault(); e.target.blur(); var n = document.getElementById('sitedesc'); if (n) n.focus(); return; }
  var r = e.target.closest('.sr'); if (!r) return; var a = sites(), i = a.indexOf(siteGet(r.dataset.site));
  if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); siteStep(r.dataset.site, e.key === 'ArrowUp' ? -1 : 1); var q = document.querySelector('.sr[data-site="' + r.dataset.site + '"]'); if (q) q.focus(); return; }
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); var t = a[i + (e.key === 'ArrowUp' ? -1 : 1)]; if (t) { UI.ssel = t.id; render(); var q2 = document.querySelector('.sr[data-site="' + t.id + '"]'); if (q2) q2.focus(); } return; }
  if (e.key === 'Enter') { e.preventDefault(); var nm = document.getElementById('sitename'); if (nm) nm.focus(); return; }
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); siteDel(r.dataset.site); var q3 = document.querySelector('.sr.on'); if (q3) q3.focus(); }
});
// 並べ替え（ドラッグ）
var SDRAG = null;
document.addEventListener('dragstart', function (e) { var r = e.target.closest && e.target.closest('.sr'); if (!r) return; SDRAG = r.dataset.site; try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', SDRAG); } catch (x) {} r.classList.add('drag'); });
document.addEventListener('dragover', function (e) { if (!SDRAG) return; var r = e.target.closest && e.target.closest('.sr'); if (!r) return; e.preventDefault(); var b = r.getBoundingClientRect(), below = e.clientY > b.top + b.height / 2; document.querySelectorAll('.sr.dt,.sr.db').forEach(function (x) { x.classList.remove('dt', 'db'); }); r.classList.add(below ? 'db' : 'dt'); });
document.addEventListener('drop', function (e) {
  if (!SDRAG) return; var r = e.target.closest && e.target.closest('.sr'), id = SDRAG; SDRAG = null; if (!r || r.dataset.site === id) { render(); return; } e.preventDefault();
  var a = sites(), s = siteGet(id), below = r.classList.contains('db'); snap(); a.splice(a.indexOf(s), 1); var j = a.indexOf(siteGet(r.dataset.site)) + (below ? 1 : 0); a.splice(j, 0, s); siteSave();
});
document.addEventListener('dragend', function () { if (SDRAG) { SDRAG = null; render(); } });

// 追加：パソコンは一覧の上の＋、スマホは告知と同じ右下に浮いた＋
var fabHTMLBase = fabHTML;
fabHTML = function () {
  if (S.view === 'tracks' && P2UI.mode === 'site' && can('tracks')) return '<div class="efabw" id="sitefab"><button class="efab" data-sa="new" title="サイトを追加" aria-label="サイトを追加"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>';
  return fabHTMLBase();
};
