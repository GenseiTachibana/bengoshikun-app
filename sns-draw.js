// たすけて！弁護士くん：Instagramの画像（助手くんの3つのポイント・6枚）を、このiPhoneで描く部品
// ・クラウドが書いた文字（SNS/予定/日付.json の「画像」）から、1080×1350（縦4:5）の画像を6枚つくる
// ・先生が承認したときに、この画像をJPEGにしてブログのメディアに置き、Instagramはそこから受け取る
(function () {
  const W = 1080, H = 1350;
  const BG = '#BFE3F9', INK = '#1E3550', SUB = '#3A4F66', ACC = '#2E8BC9', YEL = '#FFE27A', PALE = '#E3F1FB';
  const FONT = "'Hiragino Sans', 'Hiragino Kaku Gothic ProN', sans-serif";
  const IMG = {
    '弁護士くん': { '表情A': 'bengoshi_A', '表情B': 'bengoshi_B', '表情C': 'bengoshi_C', '表情E': 'bengoshi_E', '表情F': 'bengoshi_F' },
    '依頼者ちゃん': { '表情A': 'irai_A', '表情B': 'irai_B', '表情C': 'irai_C' },
    '助手くん': { '分析モード': 'joshu_bunseki', '驚き': 'joshu_odoroki', '困り顔': 'joshu_komari', 'うれしい・喜び': 'joshu_ureshii', '平常時': 'joshu_heijo' },
    '社長くん': { '悩み（マーク付き）': 'shacho_nayami', 'なるほど': 'shacho_naruhodo', '慌てる（マーク付き）': 'shacho_awateru', '決意': 'shacho_ketsui', 'ふむふむ': 'shacho_fumufumu', '通常時': 'shacho_tsujo' },
  };
  const cache = {};
  const load = (src) => cache[src] || (cache[src] = new Promise((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ng; i.src = src; }));
  const chara = (who, face) => load(`img/${(IMG[who] || {})[face]}.png`);

  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  // 日本語の折り返し（行の頭に「、。」などが来ないように。英数字はひとかたまり）
  const NG_HEAD = '、。，．・：；？！）」』】〕〉》ー…～ぁぃぅぇぉっゃゅょァィゥェォッャュョ％';
  function wrap(c, text, maxW) {
    const out = [];
    for (const para of String(text || '').split('\n')) {
      let line = '';
      for (const tok of para.match(/[A-Za-z0-9.,:%／/]+|./gu) || []) {
        if (line && c.measureText(line + tok).width > maxW && !NG_HEAD.includes(tok[0])) { out.push(line); line = tok; }
        else line += tok;
      }
      out.push(line);
    }
    return out;
  }
  function text(c, lines, x, y, size, weight, color, lh, mark) {
    c.font = `${weight} ${size}px ${FONT}`; c.textBaseline = 'top';
    lines.forEach((l, i) => {
      if (mark && i === lines.length - 1) { const w = c.measureText(l).width; c.fillStyle = YEL; rr(c, x - 6, y + size * 0.62, w + 12, size * 0.42, 8); c.fill(); }
      c.fillStyle = color; c.fillText(l, x, y); y += size * lh;
    });
    return y;
  }
  function fitSize(c, lines, maxW, size, min, weight) {
    const w = () => { c.font = `${weight} ${size}px ${FONT}`; return Math.max(...lines.map((l) => c.measureText(l).width)); };
    while (w() > maxW && size > min) size -= 2;
    return size;
  }
  async function drawChara(c, who, face, right, bottom, h) {
    try { const im = await chara(who, face); const s = h / im.height; c.drawImage(im, right - im.width * s, bottom - h, im.width * s, h); } catch (_) {}
  }
  // どの画像にも共通の外わく（水色の背景・白いパネル・上の札・下のロゴとページ）
  async function frame(c, page, total) {
    c.fillStyle = BG; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,0.45)';
    for (const [x, y, r] of [[985, 95, 160], [60, 1285, 140], [640, 1320, 60]]) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
    c.save(); c.shadowColor = 'rgba(30,53,80,0.15)'; c.shadowBlur = 30; c.shadowOffsetY = 8;
    c.fillStyle = '#fff'; rr(c, 60, 150, 960, 1040, 44); c.fill(); c.restore();
    c.font = `800 36px ${FONT}`; const label = '助手くんの3つのポイント'; const lw = c.measureText(label).width;
    c.fillStyle = '#fff'; rr(c, 60, 56, lw + 56, 64, 32); c.fill();
    c.fillStyle = ACC; c.textBaseline = 'top'; c.fillText(label, 88, 70);
    try { const lg = await load('img/logo.png'); c.drawImage(lg, 70, 1206, lg.width * 72 / lg.height, 72); } catch (_) {}
    c.font = `700 34px ${FONT}`; c.fillStyle = INK; c.textAlign = 'right'; c.fillText(`${page} / ${total}`, 1008, 1226); c.textAlign = 'left';
  }

  async function cover(c, d) {
    const t = d['表紙'];
    c.font = `700 34px ${FONT}`; const cw = c.measureText(t['カテゴリー']).width;
    rr(c, 120, 218, cw + 48, 60, 30); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 4; c.strokeStyle = ACC; c.stroke();
    c.fillStyle = ACC; c.textBaseline = 'top'; c.fillText(t['カテゴリー'], 144, 230);
    const lines = String(t['文字']).split('\n');
    const size = fitSize(c, lines, 840, 92, 56, 800);
    text(c, lines, 120, 320, size, 800, INK, 1.32, true);
    await drawChara(c, t['キャラ'], t['表情'], 990, 1190, 520);
    c.fillStyle = ACC; rr(c, 120, 1070, 300, 70, 35); c.fill();
    c.font = `800 34px ${FONT}`; c.fillStyle = '#fff'; c.fillText('スワイプで読む ›', 146, 1088);
  }
  async function conclusion(c, d) {
    text(c, ['まず結論'], 120, 222, 56, 800, ACC, 1.3, false);
    c.font = `700 54px ${FONT}`; const lines = wrap(c, d['結論'], 760);
    const h = lines.length * 54 * 1.55 + 70;
    c.fillStyle = PALE; rr(c, 120, 330, 840, h, 36); c.fill();
    c.beginPath(); c.moveTo(300, 330 + h); c.lineTo(330, 330 + h + 50); c.lineTo(370, 330 + h); c.closePath(); c.fill();
    text(c, lines, 160, 365, 54, 700, INK, 1.55, false);
    await drawChara(c, '弁護士くん', '表情A', 470, 1190, Math.min(470, 1190 - (330 + h + 60)));
    c.font = `700 32px ${FONT}`; c.fillStyle = SUB; c.fillText('弁護士くん', 520, 1120);
  }
  const POINT_FACE = ['分析モード', '平常時', 'うれしい・喜び'];
  async function point(c, d, i) {
    const p = d['ポイント'][i];
    c.fillStyle = ACC; c.beginPath(); c.arc(200, 300, 72, 0, Math.PI * 2); c.fill();
    c.font = `800 86px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), 200, 306);
    c.textAlign = 'left'; c.textBaseline = 'top';
    text(c, ['ポイント'], 296, 270, 44, 800, ACC, 1.2, false);
    await drawChara(c, '助手くん', POINT_FACE[i], 1000, 470, 290);
    c.font = `800 76px ${FONT}`; const hl = wrap(c, p['見出し'], 820);
    c.font = `500 52px ${FONT}`; const dl = wrap(c, p['説明'], 820);
    const blockH = hl.length * 76 * 1.35 + 40 + 4 + 44 + dl.length * 52 * 1.65;
    let y = Math.max(500, 490 + (620 - blockH) / 2);
    y = text(c, hl, 120, y, 76, 800, INK, 1.35, true) + 40;
    c.fillStyle = '#DCE7F0'; c.fillRect(120, y, 840, 4); y += 44;
    text(c, dl, 120, y, 52, 500, SUB, 1.65, false);
    for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(500 + k * 40, 1140, 11, 0, Math.PI * 2); c.fillStyle = k === i ? ACC : '#DCE7F0'; c.fill(); }
  }
  async function summary(c, d) {
    text(c, ['まとめ'], 120, 222, 56, 800, ACC, 1.3, false);
    c.font = `700 52px ${FONT}`;
    let y = text(c, wrap(c, d['まとめ'], 820), 120, 320, 52, 700, INK, 1.55, false) + 40;
    c.font = `700 36px ${FONT}`; const tl = wrap(c, `「${d['記事タイトル']}」`, 760);
    const h = 70 + 50 + tl.length * 36 * 1.5 + 70;
    c.fillStyle = '#FFF7D1'; rr(c, 120, y, 840, h, 32); c.fill(); c.lineWidth = 4; c.strokeStyle = '#FFDA55'; c.stroke();
    let yy = text(c, ['くわしくは、ブログの記事で'], 160, y + 36, 40, 800, INK, 1.4, false) + 6;
    yy = text(c, tl, 160, yy, 36, 700, SUB, 1.5, false) + 10;
    text(c, ['プロフィールのリンク → bengoshikun.jp'], 160, yy, 36, 800, ACC, 1.4, false);
    await drawChara(c, '弁護士くん', '表情B', 1000, 1190, Math.max(200, Math.min(300, 1190 - (y + h + 20))));
    text(c, ['監修：弁護士 立花玄成（福岡県弁護士会）', '※一般的な情報です。個別のご相談には', '　SNSではお答えできません。'], 120, 1060, 30, 500, SUB, 1.4, false);
  }

  // 6枚の画像（canvas）をつくる
  async function drawSlides(d) {
    const out = [];
    const steps = [(c) => cover(c, d), (c) => conclusion(c, d), (c) => point(c, d, 0), (c) => point(c, d, 1), (c) => point(c, d, 2), (c) => summary(c, d)];
    for (let i = 0; i < steps.length; i++) {
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const c = cv.getContext('2d');
      await frame(c, i + 1, steps.length);
      await steps[i](c);
      out.push(cv);
    }
    return out;
  }

  // Xの文字数（日本語・絵文字は2、URLは23。280まで）
  const ONE = [[0, 4351], [8192, 8205], [8208, 8223], [8242, 8247]];
  const URL_RE = /https?:\/\/[^\s　]+/g;
  function xLength(t) {
    const s = String(t || ''); let n = (s.match(URL_RE) || []).length * 23;
    for (const ch of s.replace(URL_RE, '')) { const cp = ch.codePointAt(0); n += ONE.some(([a, b]) => cp >= a && cp <= b) ? 1 : 2; }
    return n;
  }

  window.SNSDraw = { drawSlides, xLength, W, H };
})();
