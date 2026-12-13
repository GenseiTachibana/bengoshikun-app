// index.html の「承認して公開」「WordPressで自分で直す」のテスト（2026-12-13）。
// 2026-12-12 17:29 に「承認して公開」が2秒あけて2回動き、同じ記事が2本（813・814）公開された件の直しを確かめる。
// 動かし方：node test_app.js（GitHub・WordPress にはつながない。index.html の中のスクリプトを、偽の画面・偽の WordPress で動かす）
// 形は 花紋インサイトのアプリ（~/kamon-insight-app/test_insight.js、v1.9.1）と同じ。
'use strict';
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');

const code = fs.readFileSync(__dirname + '/index.html', 'utf8').match(/<script>\n([\s\S]*?)<\/script>/)[1];
const tick = () => new Promise((r) => setTimeout(r, 1));

// index.html のスクリプトを読み込む（読み込んだときに動く所は、鍵がない「設定の画面」になるだけ）
function load() {
  const els = {};
  const el = () => ({ innerHTML: '', hidden: false, onclick: null, value: '', style: {}, disabled: false, classList: { add() {}, remove() {} },
    addEventListener() {}, appendChild() {}, scrollIntoView() {}, focus() {}, querySelectorAll: () => [] });
  const ctx = {
    console, setTimeout, clearTimeout, URL, btoa, atob, TextEncoder, TextDecoder,
    document: { getElementById: (id) => (els[id] ||= el()), addEventListener() {}, createElement: () => el(), querySelectorAll: () => [], visibilityState: 'visible' },
    window: { addEventListener() {}, open: () => ({ location: {}, close() {} }) },
    navigator: {},
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    location: { hash: '#/a/1', href: '' },
    fetch: async () => { throw new Error('テストでは fetch を使わない'); },
  };
  vm.createContext(ctx);
  vm.runInContext(code, ctx);
  return ctx;
}

const D = { 'No': 1, 'タイトル': '顧問弁護士の費用相場｜月額の目安', '本文': '<p>本文</p>', 'スラッグ': 'komon-bengoshi-hiyo-soba', 'カテゴリーID': 9,
  '説明文': '説明', '公開予定': '2099-01-05T12:00:00+09:00', '公開予定_gmt': '2099-01-05T03:00:00', 'サムネ': { 'テーマ': 'x' } };

// 偽の WordPress（記事の一覧・作る・直す、画像を上げる）
function fakeWP(seed = []) {
  const posts = seed.map((p) => ({ ...p })); const calls = []; let next = 813, media = 811;
  const wp = async (path, o = {}) => {
    const method = o.method || 'GET'; calls.push(method + ' ' + path); await tick();
    if (method === 'GET' && path.startsWith('/wp/v2/posts?')) {
      const slug = new URL('http://x' + path).searchParams.get('slug');
      return posts.filter((p) => p.slug === slug).map((p) => ({ id: p.id, featured_media: p.featured_media || 0 }));
    }
    if (method === 'POST' && path === '/wp/v2/posts') {
      // 本物の WordPress と同じく、同じスラッグがあれば -2 を付ける
      const slug = posts.some((q) => q.slug === o.json.slug) ? o.json.slug + '-2' : o.json.slug;
      const p = { id: next++, ...o.json, slug }; posts.push(p); return { ...p, link: 'https://bengoshikun.jp/?p=' + p.id };
    }
    const m = path.match(/^\/wp\/v2\/posts\/(\d+)$/);
    if (method === 'POST' && m) {
      const p = posts.find((q) => q.id === Number(m[1])); if (!p) throw new Error('WordPress 404');
      Object.assign(p, o.json); return { ...p, link: 'https://bengoshikun.jp/?p=' + p.id };
    }
    if (method === 'POST' && path === '/wp/v2/media') { const id = media++; return { id, source_url: 'https://bengoshikun.jp/wp/wp-content/uploads/' + id + '.jpg' }; }
    if (method === 'POST' && /^\/wp\/v2\/media\/\d+$/.test(path)) return {};
    throw new Error('想定外の呼び出し ' + method + ' ' + path);
  };
  return { wp, posts, calls, uploads: () => calls.filter((c) => c === 'POST /wp/v2/media').length };
}

// 偽の GitHub（記事の状態）・確認の窓・サムネイル。failRecord 回だけ記録に失敗する
function setup(st, { failRecord = 0, seed = [] } = {}) {
  const ctx = load(); const W = fakeWP(seed); const alerts = []; let fails = failRecord;
  ctx.wp = W.wp;
  ctx.loadState = async () => { await tick(); return JSON.parse(JSON.stringify(st)); };
  ctx.updateState = async (changes) => {
    await tick();
    if (fails > 0) { fails--; throw new Error('保存がぶつかりました。もう一度押してください'); }
    for (const [no, patch] of Object.entries(changes)) st[no] = { ...(st[no] || {}), ...patch };
    return st;
  };
  ctx.ghGetRawJSON = async () => { await tick(); return D; };
  ctx.drawThumb = async () => ({ toBlob: (ok) => ok('png') });
  ctx.confirm = () => true; ctx.alert = (m) => alerts.push(m); ctx.route = () => {};
  return { ctx, W, st, alerts };
}

const tests = [];
const test = (name, fn) => tests.push([name, fn]);

test('承認：続けて2回押しても、WordPress の記事は1本（2026-12-12 の 813・814 の件）', async () => {
  const t = setup({ '1': { '状態': '確認待ち' } });
  await Promise.all([t.ctx.approve(1, D), t.ctx.approve(1, D)]);
  assert.strictEqual(t.W.posts.length, 1);
  assert.strictEqual(t.st['1'].wp_id, 813);
  assert.strictEqual(t.W.uploads(), 1);
});

test('承認：少しあけて2回押しても（1回目の確認の窓の途中でも）、記事は1本', async () => {
  const t = setup({ '1': { '状態': '確認待ち' } });
  const first = t.ctx.approve(1, D);
  await tick(); await tick();
  const second = t.ctx.approve(1, D);
  await Promise.all([first, second]);
  assert.strictEqual(t.W.posts.length, 1);
});

test('承認：記事を入れたあと記録に失敗し、押し直しても、同じ記事を直す（2本にならない）', async () => {
  const t = setup({ '1': { '状態': '確認待ち' } }, { failRecord: 1 });
  await t.ctx.approve(1, D);
  await t.ctx.approve(1, D);
  assert.strictEqual(t.W.posts.length, 1);
  assert.strictEqual(t.st['1'].wp_id, 813);
  assert.strictEqual(t.st['1']['状態'], '公開予定');
  assert.ok(t.W.calls.includes('POST /wp/v2/posts/813'));
});

test('承認：記録に失敗したら、WordPress には入ったことと、押し直してよいことを知らせる', async () => {
  const t = setup({ '1': { '状態': '確認待ち' } }, { failRecord: 1 });
  await t.ctx.approve(1, D);
  assert.match(t.alerts[0], /ブログには予約されましたが、アプリの記録を残せませんでした/);
  assert.match(t.alerts[0], /2本にはなりません/);
});

test('承認：押し直しのとき、サムネイルも上げ直さない（前に上げた画像を使う）', async () => {
  const t = setup({ '1': { '状態': '確認待ち' } }, { failRecord: 1 });
  await t.ctx.approve(1, D);
  await t.ctx.approve(1, D);
  assert.strictEqual(t.W.uploads(), 1);
  assert.strictEqual(t.W.posts[0].featured_media, 811);
});

test('承認：同じスラッグでも、ほかの番号の記事（記録に wp_id がある）は使わず、新しく作る', async () => {
  const t = setup({ '1': { '状態': '確認待ち' }, '5': { '状態': '公開済み', wp_id: 40 } },
    { seed: [{ id: 40, slug: 'komon-bengoshi-hiyo-soba', title: '前の記事', status: 'publish', featured_media: 500 }] });
  await t.ctx.approve(1, D);
  assert.strictEqual(t.W.posts.length, 2);
  assert.notStrictEqual(t.st['1'].wp_id, 40);
  assert.strictEqual(t.W.posts[0].title, '前の記事');
  assert.ok(!t.W.calls.includes('POST /wp/v2/posts/40'));
});

test('承認：先生が WordPress で直した記事は、題と本文を変えずに予約だけする（今までどおり）', async () => {
  const t = setup({ '1': { '状態': '先生が修正中', wp_id: 813, featured_media: 811 } },
    { seed: [{ id: 813, slug: 'komon-bengoshi-hiyo-soba', title: '先生が直した題', status: 'draft', featured_media: 811 }] });
  await t.ctx.approve(1, D);
  assert.strictEqual(t.W.posts.length, 1);
  assert.strictEqual(t.W.posts[0].title, '先生が直した題');
  assert.strictEqual(t.W.posts[0].status, 'future');
  assert.strictEqual(t.st['1']['状態'], '公開予定');
});

test('承認：確認の窓で「キャンセル」したあとも、もう一度押せる', async () => {
  const t = setup({ '1': { '状態': '確認待ち' } });
  t.ctx.confirm = () => false;
  await t.ctx.approve(1, D);
  t.ctx.confirm = () => true;
  await t.ctx.approve(1, D);
  assert.strictEqual(t.W.posts.length, 1);
  assert.strictEqual(t.st['1']['状態'], '公開予定');
});

test('WordPressで自分で直す：続けて2回押しても、下書きは1本', async () => {
  const t = setup({ '1': { '状態': '確認待ち' } });
  await Promise.all([t.ctx.editInWP(1, D), t.ctx.editInWP(1, D)]);
  assert.strictEqual(t.W.posts.length, 1);
  assert.strictEqual(t.st['1']['状態'], '先生が修正中');
});

test('WordPressで自分で直す：下書きを入れたあと記録に失敗し、押し直しても、同じ下書きを開く', async () => {
  const t = setup({ '1': { '状態': '確認待ち' } }, { failRecord: 1 });
  await t.ctx.editInWP(1, D);
  await t.ctx.editInWP(1, D);
  assert.strictEqual(t.W.posts.length, 1);
  assert.strictEqual(t.st['1'].wp_id, 813);
  assert.strictEqual(t.W.uploads(), 1);
  assert.match(t.alerts[0], /下書きは入りましたが、アプリの記録を残せませんでした/);
});

// ---------- 修正依頼・SNS の承認（2026-12-13 追加。12/7 に修正依頼が4秒あけて2回送られていた） ----------
test('修正依頼：「送る」を続けて2回押しても、依頼は1回', async () => {
  const t = setup({ '1': { '状態': '確認待ち' } });
  let n = 0; const save = t.ctx.updateState;
  t.ctx.updateState = async (c, m) => { n++; return save(c, m); };
  t.ctx.openFix(1, t.st['1']);
  t.ctx.document.getElementById('fixtext').value = '2つ目の見出しを短く';
  const send = t.ctx.document.getElementById('sendfix').onclick;
  await Promise.all([send(), send()]);
  assert.strictEqual(n, 1);
  assert.strictEqual(t.st['1']['状態'], '修正依頼');
  assert.strictEqual(t.st['1']['修正依頼'], '2つ目の見出しを短く');
});

test('修正依頼：送れなかったときは、もう一度押せる', async () => {
  const t = setup({ '1': { '状態': '確認待ち' } }, { failRecord: 1 });
  t.ctx.openFix(1, t.st['1']);
  t.ctx.document.getElementById('fixtext').value = '結論を先に';
  const send = t.ctx.document.getElementById('sendfix').onclick;
  await send(); await send();
  assert.strictEqual(t.st['1']['状態'], '修正依頼');
  assert.match(t.alerts[0], /送れませんでした/);
});

function setupSns() {
  const t = setup({});
  const day = '2099-01-05';
  const plan = { '準備日時': '2099-01-04 16:40', '投稿': [
    { id: 'x1', '場所': 'X', '時刻': '07:30', '投稿文': 'お知らせ' },
    { id: 'ig', '場所': 'Instagram', '時刻': '19:00', '投稿文': 'キャプション', '画像': {} }] };
  const sns = { [day]: { '状態': '確認待ち' } }; let commits = 0;
  t.ctx.localStorage = { getItem: (k) => (k === 'bk_wp' ? 'wp-key' : null), setItem() {}, removeItem() {} };
  t.ctx.SNSDraw = { xLength: (v) => v.length, drawSlides: async () => [{ toBlob: (ok) => ok('jpg') }, { toBlob: (ok) => ok('jpg') }] };
  t.ctx.ghRawOr = async (path) => { await tick(); return path.startsWith('SNS/予定/') ? plan : JSON.parse(JSON.stringify(sns)); };
  t.ctx.updateJSON = async (path, fn) => { await tick(); commits++; Object.assign(sns, fn(JSON.parse(JSON.stringify(sns)))); };
  const els = plan['投稿'].map((p) => ({ dataset: { id: p.id }, querySelector: (q) => (q === '.use' ? { checked: true } : { value: '' }) }));
  t.ctx.document.querySelectorAll = (q) => (q === '.snspost' ? els : []);
  return { ...t, day, plan, sns, commits: () => commits };
}

test('SNS の承認：続けて2回押しても、承認は1回・Instagram の画像も1組だけ', async () => {
  const t = setupSns();
  await Promise.all([t.ctx.approveSns(t.day, t.plan), t.ctx.approveSns(t.day, t.plan)]);
  assert.strictEqual(t.commits(), 1);
  assert.strictEqual(t.W.uploads(), 2);
  assert.strictEqual(t.sns[t.day]['状態'], '承認済み');
  assert.strictEqual(t.sns[t.day]['画像'].length, 2);
});

test('SNS の承認：確認の窓で「キャンセル」したあとも、もう一度押せる', async () => {
  const t = setupSns();
  t.ctx.confirm = () => false;
  await t.ctx.approveSns(t.day, t.plan);
  t.ctx.confirm = () => true;
  await t.ctx.approveSns(t.day, t.plan);
  assert.strictEqual(t.commits(), 1);
  assert.strictEqual(t.sns[t.day]['状態'], '承認済み');
});

(async () => {
  let ng = 0;
  for (const [name, fn] of tests) {
    try { await fn(); console.log('OK  ' + name); }
    catch (e) { ng++; console.log('NG  ' + name + '\n    ' + String(e.message).split('\n').join('\n    ')); }
  }
  console.log(ng ? `${ng}件 NG（${tests.length}件中）` : `すべて OK（${tests.length}件）`);
  process.exit(ng ? 1 : 0);
})();
