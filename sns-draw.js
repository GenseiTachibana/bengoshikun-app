// たすけて！弁護士くん：Instagramの画像を、このiPhoneで描く部品
// ・クラウドが書いた文字（SNS/予定/日付.json の「画像」）から、1080×1350（縦4:5）の画像をつくる
// ・「あるある」があれば新しい8枚の型（表紙・あるある・結論・ポイント3つ・まとめ・お願い）、なければ前の6枚の型
// ・キャラは、表情の画像（img/）と、先生が合格させたAIの素材（img/assets/index.json）から選ぶ
(function () {
  const W = 1080, H = 1350;
  const BG = '#BFE3F9', INK = '#1E3550', SUB = '#3A4F66', ACC = '#2E8BC9', YEL = '#FFE27A', PALE = '#E3F1FB', GRN = '#A7D37B', CREAM = '#FFF7D1';
  const FONT = "'Hiragino Sans', 'Hiragino Kaku Gothic ProN', sans-serif";
  const IMG = {
    '弁護士くん': { '表情A': 'bengoshi_A', '表情B': 'bengoshi_B', '表情C': 'bengoshi_C', '表情E': 'bengoshi_E', '表情F': 'bengoshi_F' },
    '依頼者ちゃん': { '表情A': 'irai_A', '表情B': 'irai_B', '表情C': 'irai_C' },
    '助手くん': { '分析モード': 'joshu_bunseki', '驚き': 'joshu_odoroki', '困り顔': 'joshu_komari', 'うれしい・喜び': 'joshu_ureshii', '平常時': 'joshu_heijo' },
    '社長くん': { '悩み（マーク付き）': 'shacho_nayami', 'なるほど': 'shacho_naruhodo', '慌てる（マーク付き）': 'shacho_awateru', '決意': 'shacho_ketsui', 'ふむふむ': 'shacho_fumufumu', '通常時': 'shacho_tsujo' },
    'ふたり': { '手をつなぐ': 'duo_cta', 'そろって': 'duo_fv' },
  };
  const cache = {};
  const load = (src) => cache[src] || (cache[src] = new Promise((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ng; i.src = src; }));
  let assetIndex = null;
  async function assets() {
    if (assetIndex) return assetIndex;
    try { const r = await fetch('img/assets/index.json', { cache: 'no-store' }); assetIndex = r.ok ? await r.json() : []; } catch (_) { assetIndex = []; }
    return assetIndex;
  }
  async function chara(who, face) {
    const id = (IMG[who] || {})[face];
    if (id) return load(`img/${id}.png`);
    const a = (await assets()).find((x) => x['キャラ'] === who && x['名前'] === face);
    if (a) return load(`img/${a['ファイル']}`);
    throw new Error('no chara');
  }

  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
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
  function text(c, lines, x, y, size, weight, color, lh, mark, align) {
    c.font = `${weight} ${size}px ${FONT}`; c.textBaseline = 'top'; c.textAlign = align || 'left';
    lines.forEach((l, i) => {
      if (mark && (mark === 'all' || i === lines.length - 1)) {
        const w = c.measureText(l).width, x0 = align === 'center' ? x - w / 2 : x;
        c.fillStyle = YEL; rr(c, x0 - 8, y + size * 0.6, w + 16, size * 0.44, 10); c.fill();
      }
      c.fillStyle = color; c.fillText(l, x, y); y += size * lh;
    });
    c.textAlign = 'left';
    return y;
  }
  function fitSize(c, lines, maxW, size, min, weight) {
    const w = () => { c.font = `${weight} ${size}px ${FONT}`; return Math.max(...lines.map((l) => c.measureText(l).width)); };
    while (w() > maxW && size > min) size -= 2;
    return size;
  }
  async function drawChara(c, who, face, right, bottom, h, maxW) {
    try {
      const im = await chara(who, face);
      let s = h / im.height; if (maxW && im.width * s > maxW) s = maxW / im.width;
      c.drawImage(im, right - im.width * s, bottom - im.height * s, im.width * s, im.height * s);
      return im.width * s;
    } catch (_) { return 0; }
  }
  // キャラを候補の順に試して描く（素材集の絵が無ければ、次の候補＝いつもの表情の絵）
  async function drawCharaAny(c, list, right, bottom, h, maxW) {
    for (const [who, face] of list) { if (!who) continue; const w = await drawChara(c, who, face, right, bottom, h, maxW); if (w) return w; }
    return 0;
  }
  // 3〜8枚目のキャラ：下書きの「場面のキャラ」に書いてあればそれ、無ければ素材集の絵（先生が合格させた絵）を主役に
  const SCENE = {
    '結論': [['弁護士くん', '本を開いて説明する'], ['弁護士くん', '表情A']],
    'ポイント': [
      [['助手くん', '指し棒で説明する（分析モード）'], ['助手くん', '分析モード']],
      [['助手くん', '分析モード']],
      [['助手くん', 'うれしい・喜び']],
    ],
    'まとめ': [['助手くん', 'チェックリストを持って喜ぶ'], ['弁護士くん', '表情B']],
  };
  function scene(d, key, i) {
    const s = (d['場面のキャラ'] || {})[key]; const v = Array.isArray(s) ? s[i] : s;
    const own = v && v['キャラ'] ? [[v['キャラ'], v['表情']]] : [];
    const def = key === 'ポイント' ? SCENE['ポイント'][i] : (SCENE[key] || []);
    return own.concat(def);
  }
  function bubble(c, x, y, w, h, tailX, tailDir, fill) {
    c.fillStyle = fill || '#fff'; rr(c, x, y, w, h, 36); c.fill();
    c.beginPath();
    if (tailDir === 'down') { c.moveTo(tailX - 26, y + h - 2); c.lineTo(tailX + 4, y + h + 46); c.lineTo(tailX + 30, y + h - 2); }
    else { c.moveTo(tailX - 26, y + 2); c.lineTo(tailX + 4, y - 46); c.lineTo(tailX + 30, y + 2); }
    c.closePath(); c.fill();
  }
  function dots(c, page, total, y) {
    const gap = 30, x0 = W / 2 - (total - 1) * gap / 2;
    for (let k = 0; k < total; k++) { c.beginPath(); c.arc(x0 + k * gap, y, k === page - 1 ? 9 : 7, 0, Math.PI * 2); c.fillStyle = k === page - 1 ? ACC : 'rgba(30,53,80,0.18)'; c.fill(); }
  }

  // ---------- 新しい8枚の型 ----------
  async function frame2(c, page, total, opt = {}) {
    c.fillStyle = opt.bg || BG; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,0.45)';
    for (const [x, y, r] of [[1000, 70, 170], [40, 1300, 150], [700, 1340, 70]]) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
    if (!opt.noPanel) {
      c.save(); c.shadowColor = 'rgba(30,53,80,0.14)'; c.shadowBlur = 30; c.shadowOffsetY = 8;
      c.fillStyle = '#fff'; rr(c, 48, 132, 984, 1080, 48); c.fill(); c.restore();
    }
    try { const lg = await load('img/logo.png'); c.drawImage(lg, 56, 38, lg.width * 70 / lg.height, 70); } catch (_) {}
    c.font = `800 30px ${FONT}`; const lab = `${page} / ${total}`; const lw = c.measureText(lab).width;
    c.fillStyle = 'rgba(255,255,255,0.9)'; rr(c, W - 56 - lw - 40, 52, lw + 40, 48, 24); c.fill();
    c.fillStyle = INK; c.textBaseline = 'top'; c.fillText(lab, W - 56 - lw - 20, 61);
    dots(c, page, total, 1268);
  }
  async function cover2(c, d) {
    const t = d['表紙'], type = t['型'] || '数字';
    // カテゴリーの札
    c.font = `800 36px ${FONT}`; const cw = c.measureText(t['カテゴリー']).width;
    c.fillStyle = ACC; rr(c, 96, 168, cw + 56, 66, 33); c.fill();
    c.fillStyle = '#fff'; c.textBaseline = 'top'; c.fillText(t['カテゴリー'], 124, 182);
    // 型ごとの大きな薄い記号（数字型＝3、疑問型＝？、損しない型＝！、あるある型＝…）
    const mark = { '数字': '3', '疑問': '？', '損しない': '！', 'あるある': '…' }[type] || '3';
    c.font = `900 500px ${FONT}`; c.fillStyle = 'rgba(46,139,201,0.10)'; c.textBaseline = 'alphabetic'; c.fillText(mark, 80, 1090); c.textBaseline = 'top';
    // キャラが主役：大きく、右下から（表情で気持ちを伝える）
    await drawChara(c, t['キャラ'], t['表情'], 1040, 1212, 690, 560);
    // 大きな文字（本題だけ。2行がいちばん読みやすい）
    const lines = String(t['文字']).split('\n');
    const size = fitSize(c, lines, 888, lines.length <= 2 ? 124 : 104, 64, 900);
    text(c, lines, 96, 262, size, 900, INK, 1.2, 'last');
    // 続きがあることを示す
    c.fillStyle = INK; rr(c, 96, 1112, 340, 76, 38); c.fill();
    c.font = `800 36px ${FONT}`; c.fillStyle = '#fff'; c.fillText('スワイプで読む ›', 124, 1132);
  }
  async function aruaru(c, d) {
    const a = d['あるある'];
    c.font = `800 64px ${FONT}`; const lines = wrap(c, a['文字'], 800);
    const h = lines.length * 64 * 1.5 + 96;
    bubble(c, 96, 190, 888, h, 360, 'down', PALE);
    text(c, lines, 140, 238, 64, 800, INK, 1.5);
    // 話している人を大きく
    await drawChara(c, a['キャラ'], a['表情'], 700, 1212, Math.min(720, 1212 - (190 + h + 66)), 560);
  }
  async function conclusion2(c, d) {
    text(c, ['結論'], 96, 180, 72, 900, ACC, 1.2);
    c.font = `900 64px ${FONT}`; const lines = wrap(c, d['結論'], 810);
    const h = lines.length * 64 * 1.5 + 90;
    c.fillStyle = CREAM; rr(c, 96, 290, 888, h, 40); c.fill(); c.lineWidth = 6; c.strokeStyle = '#FFDA55'; c.stroke();
    text(c, lines, 136, 335, 64, 900, INK, 1.5);
    // 弁護士くんを大きく
    await drawCharaAny(c, scene(d, '結論'), 1000, 1212, Math.min(620, 1212 - (290 + h + 40)), 520);
  }
  const POINT_FACE = ['分析モード', '平常時', 'うれしい・喜び'];
  async function point2(c, d, i) {
    const p = d['ポイント'][i];
    c.fillStyle = ACC; c.beginPath(); c.arc(200, 290, 86, 0, Math.PI * 2); c.fill();
    c.font = `900 104px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), 200, 298);
    c.textAlign = 'left'; c.textBaseline = 'top';
    text(c, ['ポイント'], 310, 230, 52, 900, ACC, 1.2);
    await drawCharaAny(c, scene(d, 'ポイント', i), 1010, 480, 330, 320);
    // 見出しの文字の大きさは、ポイント1〜3でそろえる（d._hs：3つとも1行に収まる大きさ。収まらなければ同じ大きさで折り返す）
    const hs = d._hs || 84; c.font = `900 ${hs}px ${FONT}`; const hl = wrap(c, p['見出し'], 860);
    c.font = `700 56px ${FONT}`; const dl = wrap(c, p['説明'], 860);
    // 見出しの位置も、ポイント1〜3でそろえる
    let y = 560;
    y = text(c, hl, 96, y, hs, 900, INK, 1.3, 'last') + 44;
    c.fillStyle = '#DCE7F0'; c.fillRect(96, y, 888, 6); y += 44;
    text(c, dl, 96, y, 56, 700, SUB, 1.6);
  }
  async function summary2(c, d) {
    text(c, ['まとめ'], 96, 186, 64, 900, ACC, 1.2);
    let y = 290;
    d['ポイント'].forEach((p, k) => {
      c.fillStyle = PALE; rr(c, 96, y, 888, 120, 30); c.fill();
      c.fillStyle = GRN; c.beginPath(); c.arc(160, y + 60, 34, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 9; c.beginPath(); c.moveTo(143, y + 60); c.lineTo(157, y + 75); c.lineTo(180, y + 46); c.stroke();
      c.font = `800 50px ${FONT}`; c.fillStyle = INK; c.textBaseline = 'middle';
      const l = wrap(c, p['見出し'], 760)[0]; c.fillText(l, 220, y + 62); c.textBaseline = 'top';
      y += 140;
    });
    c.font = `700 50px ${FONT}`; const ml = wrap(c, d['まとめ'], 600);
    text(c, ml, 96, y + 30, 50, 700, SUB, 1.55);
    await drawCharaAny(c, scene(d, 'まとめ'), 1010, 1212, 1212 - (y + 10), 330);
  }
  async function cta2(c, d) {
    text(c, ['保存して、', '必要なときに見返してね'], W / 2, 200, 66, 900, INK, 1.3, 'all', 'center');
    // 保存マーク
    c.save(); c.translate(W / 2 - 40, 400); c.fillStyle = ACC; c.beginPath(); c.moveTo(0, 0); c.lineTo(80, 0); c.lineTo(80, 100); c.lineTo(40, 70); c.lineTo(0, 100); c.closePath(); c.fill(); c.restore();
    text(c, ['大切な人にも、送ってあげてください'], W / 2, 540, 48, 800, ACC, 1.3, false, 'center');
    // ふたりで「お願い」：弁護士くん（胸に手）と助手くん（おじぎ）。下書きで指定があればそのキャラ、絵が無ければ手をつなぐふたり
    const own = scene(d, 'お願い').filter((x) => x[0]);
    let drawn = 0;
    if (!own.length) {
      const ok = await Promise.all([chara('弁護士くん', '胸に手を当てて安心させる'), chara('助手くん', 'ぺこりとおじぎ')].map((p) => p.then(() => true, () => false)));
      if (ok[0] && ok[1]) {
        await drawChara(c, '弁護士くん', '胸に手を当てて安心させる', 545, 1010, 420, 320);
        await drawChara(c, '助手くん', 'ぺこりとおじぎ', 850, 1010, 320, 290);
        drawn = 1;
      }
    }
    if (!drawn) await drawCharaAny(c, own.concat([['ふたり', '手をつなぐ']]), 780, 1010, 400, 460);
    c.fillStyle = CREAM; rr(c, 96, 1030, 888, 160, 36); c.fill();
    c.font = `800 38px ${FONT}`; const tl = `くわしくはブログ「${d['記事タイトル']}」で`;
    const ts = fitSize(c, [tl], 840, 38, 28, 800);
    text(c, [tl], W / 2, 1056, ts, 800, INK, 1.3, false, 'center');
    text(c, ['プロフィールのリンク → bengoshikun.jp'], W / 2, 1116, 40, 900, ACC, 1.3, false, 'center');
    text(c, ['監修：弁護士 立花玄成（福岡県弁護士会）　※一般的な情報です'], W / 2, 1214, 26, 600, SUB, 1.3, false, 'center');
  }

  // ---------- 前の6枚の型（「あるある」が無い下書き用。すでに作った下書きのため残す） ----------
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
    text(c, lines, 120, 320, size, 800, INK, 1.32, 'last');
    await drawChara(c, t['キャラ'], t['表情'], 990, 1190, 520);
    c.fillStyle = ACC; rr(c, 120, 1070, 300, 70, 35); c.fill();
    c.font = `800 34px ${FONT}`; c.fillStyle = '#fff'; c.fillText('スワイプで読む ›', 146, 1088);
  }
  async function conclusion(c, d) {
    text(c, ['まず結論'], 120, 222, 56, 800, ACC, 1.3);
    c.font = `700 54px ${FONT}`; const lines = wrap(c, d['結論'], 760);
    const h = lines.length * 54 * 1.55 + 70;
    c.fillStyle = PALE; rr(c, 120, 330, 840, h, 36); c.fill();
    c.beginPath(); c.moveTo(300, 330 + h); c.lineTo(330, 330 + h + 50); c.lineTo(370, 330 + h); c.closePath(); c.fill();
    text(c, lines, 160, 365, 54, 700, INK, 1.55);
    await drawChara(c, '弁護士くん', '表情A', 470, 1190, Math.min(470, 1190 - (330 + h + 60)));
    c.font = `700 32px ${FONT}`; c.fillStyle = SUB; c.fillText('弁護士くん', 520, 1120);
  }
  async function point(c, d, i) {
    const p = d['ポイント'][i];
    c.fillStyle = ACC; c.beginPath(); c.arc(200, 300, 72, 0, Math.PI * 2); c.fill();
    c.font = `800 86px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), 200, 306);
    c.textAlign = 'left'; c.textBaseline = 'top';
    text(c, ['ポイント'], 296, 270, 44, 800, ACC, 1.2);
    await drawChara(c, '助手くん', POINT_FACE[i], 1000, 470, 290);
    c.font = `800 76px ${FONT}`; const hl = wrap(c, p['見出し'], 820);
    c.font = `500 52px ${FONT}`; const dl = wrap(c, p['説明'], 820);
    const blockH = hl.length * 76 * 1.35 + 40 + 4 + 44 + dl.length * 52 * 1.65;
    let y = Math.max(500, 490 + (620 - blockH) / 2);
    y = text(c, hl, 120, y, 76, 800, INK, 1.35, 'last') + 40;
    c.fillStyle = '#DCE7F0'; c.fillRect(120, y, 840, 4); y += 44;
    text(c, dl, 120, y, 52, 500, SUB, 1.65);
    for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(500 + k * 40, 1140, 11, 0, Math.PI * 2); c.fillStyle = k === i ? ACC : '#DCE7F0'; c.fill(); }
  }
  async function summary(c, d) {
    text(c, ['まとめ'], 120, 222, 56, 800, ACC, 1.3);
    c.font = `700 52px ${FONT}`;
    let y = text(c, wrap(c, d['まとめ'], 820), 120, 320, 52, 700, INK, 1.55) + 40;
    c.font = `700 36px ${FONT}`; const tl = wrap(c, `「${d['記事タイトル']}」`, 760);
    const h = 70 + 50 + tl.length * 36 * 1.5 + 70;
    c.fillStyle = CREAM; rr(c, 120, y, 840, h, 32); c.fill(); c.lineWidth = 4; c.strokeStyle = '#FFDA55'; c.stroke();
    let yy = text(c, ['くわしくは、ブログの記事で'], 160, y + 36, 40, 800, INK, 1.4) + 6;
    yy = text(c, tl, 160, yy, 36, 700, SUB, 1.5) + 10;
    text(c, ['プロフィールのリンク → bengoshikun.jp'], 160, yy, 36, 800, ACC, 1.4);
    await drawChara(c, '弁護士くん', '表情B', 1000, 1190, Math.max(200, Math.min(300, 1190 - (y + h + 20))));
    text(c, ['監修：弁護士 立花玄成（福岡県弁護士会）', '※一般的な情報です。個別のご相談には', '　SNSではお答えできません。'], 120, 1060, 30, 500, SUB, 1.4);
  }

  // ポイント1〜3の見出しを、同じ大きさで描くための大きさ（3つとも1行に収まる最大。最小66）
  function pointHeadingSize(d) {
    const cv = document.createElement('canvas'); const c = cv.getContext('2d');
    return fitSize(c, d['ポイント'].map((p) => p['見出し']), 860, 84, 66, 900);
  }
  async function drawSlides(d) {
    const out = [];
    const isNew = !!d['あるある'];
    if (isNew) d = { ...d, _hs: pointHeadingSize(d) };
    const steps = isNew
      ? [(c) => cover2(c, d), (c) => aruaru(c, d), (c) => conclusion2(c, d), (c) => point2(c, d, 0), (c) => point2(c, d, 1), (c) => point2(c, d, 2), (c) => summary2(c, d), (c) => cta2(c, d)]
      : [(c) => cover(c, d), (c) => conclusion(c, d), (c) => point(c, d, 0), (c) => point(c, d, 1), (c) => point(c, d, 2), (c) => summary(c, d)];
    for (let i = 0; i < steps.length; i++) {
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const c = cv.getContext('2d');
      if (isNew) await frame2(c, i + 1, steps.length); else await frame(c, i + 1, steps.length);
      await steps[i](c);
      out.push(cv);
    }
    return out;
  }

  const ONE = [[0, 4351], [8192, 8205], [8208, 8223], [8242, 8247]];
  const URL_RE = /https?:\/\/[^\s　]+/g;
  function xLength(t) {
    const s = String(t || ''); let n = (s.match(URL_RE) || []).length * 23;
    for (const ch of s.replace(URL_RE, '')) { const cp = ch.codePointAt(0); n += ONE.some(([a, b]) => cp >= a && cp <= b) ? 1 : 2; }
    return n;
  }

  window.SNSDraw = { drawSlides, xLength, W, H };
})();
