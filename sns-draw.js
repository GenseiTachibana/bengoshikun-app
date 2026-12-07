// たすけて！弁護士くん：Instagramの画像を、このiPhoneで描く部品
// ・クラウドが書いた文字（SNS/予定/日付.json の「画像」）から、1080×1350（縦4:5）の画像をつくる
// ・「あるある」があれば「マンガ×図解」の型（2026-12-07 先生が選んだ型）：
//     表紙・会話（2コマ）・ポイント3つ・ここに注意（◯✕。「注意」があるときだけ）・保存用の1枚・お願い → 8枚（注意がなければ7枚）
//   なければ前の6枚の型（すでに作った下書きのため残す）
// ・キャラは、表情の画像（img/）と、先生が合格させたAIの素材（img/assets/index.json）から選ぶ。左右の反転はしない
// ・吹き出しは顔に重ねず（腕や肩に少しかかるのはよい）、しっぽは口へ向けて顔の輪郭で止める
//   （口の位置は MOUTH、顔の範囲は FACE。素材集の新しい絵は index.json の「口」「顔」）
(function () {
  const W = 1080, H = 1350;
  const FONT = "'Hiragino Sans', 'Hiragino Kaku Gothic ProN', sans-serif";
  const IMG = {
    '弁護士くん': { '表情A': 'bengoshi_A', '表情B': 'bengoshi_B', '表情C': 'bengoshi_C', '表情E': 'bengoshi_E', '表情F': 'bengoshi_F' },
    '依頼者ちゃん': { '表情A': 'irai_A', '表情B': 'irai_B', '表情C': 'irai_C' },
    '助手くん': { '分析モード': 'joshu_bunseki', '驚き': 'joshu_odoroki', '困り顔': 'joshu_komari', 'うれしい・喜び': 'joshu_ureshii', '平常時': 'joshu_heijo' },
    '社長くん': { '悩み（マーク付き）': 'shacho_nayami', 'なるほど': 'shacho_naruhodo', '慌てる（マーク付き）': 'shacho_awateru', '決意': 'shacho_ketsui', 'ふむふむ': 'shacho_fumufumu', '通常時': 'shacho_tsujo' },
    'ふたり': { '手をつなぐ': 'duo_cta', 'そろって': 'duo_fv' },
  };
  // 絵ごとの口の位置（絵の幅・高さに対する割合。左上が 0,0）。2026-12-07 に1枚ずつ測った
  const MOUTH = {
    bengoshi_A: [0.57, 0.58], bengoshi_B: [0.46, 0.59], bengoshi_C: [0.55, 0.60], bengoshi_E: [0.36, 0.59], bengoshi_F: [0.60, 0.60],
    irai_A: [0.41, 0.40], irai_B: [0.42, 0.39], irai_C: [0.42, 0.40],
    joshu_bunseki: [0.47, 0.45], joshu_heijo: [0.48, 0.46], joshu_komari: [0.43, 0.44], joshu_odoroki: [0.50, 0.45], joshu_ureshii: [0.48, 0.37],
    shacho_awateru: [0.47, 0.31], shacho_fumufumu: [0.45, 0.30], shacho_ketsui: [0.46, 0.30], shacho_naruhodo: [0.46, 0.30], shacho_nayami: [0.59, 0.31], shacho_tsujo: [0.45, 0.30],
    duo_cta: [0.36, 0.59], duo_fv: [0.35, 0.60],
    'assets/bengoshi_calendar': [0.41, 0.60], 'assets/bengoshi_hon_1': [0.59, 0.59], 'assets/bengoshi_kangaeru_2': [0.58, 0.58], 'assets/bengoshi_mune_1': [0.60, 0.58], 'assets/bengoshi_three': [0.35, 0.60],
    'assets/duo_setsumei': [0.34, 0.59], 'assets/duo_yorokobu': [0.33, 0.61],
    'assets/irai_atama_1': [0.45, 0.43], 'assets/irai_hotto_1': [0.45, 0.40], 'assets/irai_sumaho_2': [0.53, 0.44],
    'assets/joshu_check_2': [0.48, 0.34], 'assets/joshu_hatena': [0.38, 0.57], 'assets/joshu_hirameki_bunseki': [0.45, 0.57], 'assets/joshu_ojigi_2': [0.41, 0.47], 'assets/joshu_sashibou_2': [0.54, 0.44],
    'assets/shacho_denwa_2': [0.44, 0.27], 'assets/shacho_shorui_2': [0.54, 0.30],
  };
  // 絵ごとの顔の範囲 [左, 上, 右, 下]（割合）。吹き出しは顔に重ねない・しっぽは顔の輪郭で止める（2026-12-07 先生のご指示）
  // ふたりの絵は顔を2つ書く（2つ目には口の位置も足す。吹き出しに近いほうが話す）。測っていない絵は、口のまわりを顔とみなす
  const FACE = {
    bengoshi_A: [0.25, 0.33, 0.89, 0.67], bengoshi_B: [0.21, 0.32, 0.78, 0.65], bengoshi_C: [0.24, 0.32, 0.85, 0.67], bengoshi_E: [0.16, 0.33, 0.56, 0.66], bengoshi_F: [0.25, 0.32, 0.91, 0.67],
    irai_A: [0.07, 0.20, 0.72, 0.45], irai_B: [0.05, 0.20, 0.79, 0.45], irai_C: [0.05, 0.20, 0.78, 0.45],
    joshu_bunseki: [0.12, 0.20, 0.70, 0.49], joshu_heijo: [0.26, 0.21, 0.70, 0.50], joshu_komari: [0.22, 0.19, 0.71, 0.49], joshu_odoroki: [0.32, 0.14, 0.70, 0.49], joshu_ureshii: [0.22, 0.20, 0.74, 0.41],
    shacho_awateru: [0.17, 0.10, 0.79, 0.33], shacho_fumufumu: [0.09, 0.08, 0.92, 0.33], shacho_ketsui: [0.09, 0.09, 0.92, 0.33], shacho_naruhodo: [0.09, 0.09, 0.92, 0.33], shacho_nayami: [0.32, 0.10, 0.92, 0.34], shacho_tsujo: [0.09, 0.09, 0.91, 0.33],
    duo_cta: [[0.16, 0.34, 0.58, 0.68], [0.65, 0.56, 0.88, 0.73, 0.75, 0.70]], duo_fv: [[0.18, 0.33, 0.56, 0.68], [0.65, 0.57, 0.85, 0.73, 0.75, 0.70]],
    'assets/bengoshi_calendar': [0.16, 0.33, 0.57, 0.67], 'assets/bengoshi_hon_1': [0.22, 0.31, 0.90, 0.66], 'assets/bengoshi_kangaeru_2': [0.21, 0.31, 0.91, 0.66], 'assets/bengoshi_mune_1': [0.22, 0.32, 0.90, 0.67], 'assets/bengoshi_three': [0.15, 0.33, 0.55, 0.66],
    'assets/duo_setsumei': [[0.13, 0.33, 0.47, 0.66], [0.59, 0.51, 0.90, 0.71, 0.75, 0.68]], 'assets/duo_yorokobu': [[0.13, 0.33, 0.53, 0.67], [0.69, 0.48, 0.91, 0.64, 0.81, 0.62]],
    'assets/irai_atama_1': [0.15, 0.20, 0.78, 0.45], 'assets/irai_hotto_1': [0.18, 0.20, 0.85, 0.45], 'assets/irai_sumaho_2': [0.21, 0.22, 0.85, 0.45],
    'assets/joshu_check_2': [0.27, 0.17, 0.76, 0.37], 'assets/joshu_hatena': [0.19, 0.37, 0.60, 0.60], 'assets/joshu_hirameki_bunseki': [0.22, 0.40, 0.70, 0.61], 'assets/joshu_ojigi_2': [0.14, 0.30, 0.72, 0.52], 'assets/joshu_sashibou_2': [0.33, 0.21, 0.77, 0.48],
    'assets/shacho_denwa_2': [0.18, 0.09, 0.79, 0.33], 'assets/shacho_shorui_2': [0.30, 0.10, 0.89, 0.33],
  };
  // 顔の一覧 [{b: [左, 上, 右, 下], m: 口}]（1つ目の口は MOUTH。2つ目以降は5・6番目の数があれば口）
  const faceList = (v, m) => {
    if (!v) v = [Math.max(0, m[0] - 0.22), Math.max(0, m[1] - 0.22), Math.min(1, m[0] + 0.22), Math.min(1, m[1] + 0.05)];
    return (Array.isArray(v[0]) ? v : [v]).map((f, i) => ({ b: f.slice(0, 4), m: i === 0 ? m : (f.length >= 6 ? f.slice(4, 6) : null) }));
  };
  const cache = {};
  const load = (src) => cache[src] || (cache[src] = new Promise((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ng; i.src = src; }));
  let assetIndex = null;
  async function assets() {
    if (assetIndex) return assetIndex;
    try { const r = await fetch('img/assets/index.json', { cache: 'no-store' }); assetIndex = r.ok ? await r.json() : []; } catch (_) { assetIndex = []; }
    return assetIndex;
  }
  // キャラの絵と、その口の位置・顔の範囲
  async function charaInfo(who, face) {
    const id = (IMG[who] || {})[face];
    if (id) { const mouth = MOUTH[id] || [0.5, 0.35]; return { im: await load(`img/${id}.png`), mouth, faces: faceList(FACE[id], mouth) }; }
    const a = (await assets()).find((x) => x['キャラ'] === who && x['名前'] === face);
    if (a) {
      const key = String(a['ファイル']).replace(/\.png$/, ''); const mouth = a['口'] || MOUTH[key] || [0.5, 0.35];
      return { im: await load(`img/${a['ファイル']}`), mouth, faces: faceList(a['顔'] || FACE[key], mouth) };
    }
    throw new Error('no chara');
  }
  async function chara(who, face) { return (await charaInfo(who, face)).im; }

  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  const NG_HEAD = '、。，．・：；？！）」』】〕〉》ー…～ぁぃぅぇぉっゃゅょァィゥェォッャュョ％';
  const NG_TAIL = '「『（【〔〈《';
  const SEG = (typeof Intl !== 'undefined' && Intl.Segmenter) ? new Intl.Segmenter('ja', { granularity: 'word' }) : null;
  // 折り返し：言葉の切れ目で折る（行頭に「、。」などを置かない）。最後の行が1〜2字だけにならないようにする
  // 数字と、そのすぐあとの単位（7日・14日・3か月・10万円・2026年）と、漢字の言葉（市区町村）は、行をまたがせない（2026-12-07）
  function tokens(para) {
    const raw = SEG ? [...SEG.segment(para)].map((x) => x.segment) : (para.match(/[A-Za-z0-9.,:%／/]+|./gu) || []);
    const toks = [];
    for (const t of raw) {
      const p = toks[toks.length - 1];
      if (p && /[0-9０-９][万億千百かヶカヵ]?$/.test(p) && /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}%％]/u.test(t)) toks[toks.length - 1] = p + t;
      // 漢字だけの言葉がつづくとき（市区＋町村、届出＋人）は、8字までひとつの言葉として折らない
      else if (p && /^[\p{Script=Han}々]+$/u.test(p) && /^[\p{Script=Han}々]+$/u.test(t) && [...p + t].length <= 8) toks[toks.length - 1] = p + t;
      else toks.push(t);
    }
    return toks;
  }
  // 行の頭に置かない言葉（助詞や「ます」「ない」など）
  const NB = new Set(['は', 'が', 'を', 'に', 'で', 'と', 'も', 'の', 'へ', 'や', 'ね', 'よ', 'て', 'た', 'だ', 'ば', 'ず', 'ん', 'し', 'う',
    'から', 'まで', 'より', 'など', 'には', 'では', 'とは', 'って', 'ます', 'です', 'ません', 'せん', 'ない', 'なく', 'なら', 'たら', 'ても', 'でも',
    'ので', 'のに', 'けど', 'ながら', 'たり', 'れる', 'られる', 'せる', 'させる', 'よう', 'そう', 'ませ', 'まし', 'でし', 'だっ', 'なっ', 'いま',
    // 「〜て」のあとの補助の動詞（借りて／いる を避ける）
    'いる', 'います', 'いた', 'いない', 'ください', 'おく', 'しまう', 'みる']);
  // 助詞（このあとは折ってよい切れ目）
  const PART = new Set(['は', 'が', 'を', 'に', 'で', 'と', 'も', 'の', 'へ', 'や', 'て', 'から', 'まで', 'より', 'など', 'には', 'では', 'とは', 'って',
    'ても', 'でも', 'ので', 'のに', 'けど', 'ながら']);
  const isHan = (x) => /^[\p{Script=Han}々]+$/u.test(x), isKata = (x) => /^[\p{Script=Katakana}ー]+$/u.test(x), isHira = (x) => /^[\p{Script=Hiragana}]+$/u.test(x);
  // a と b のあいだで折るときの「折りにくさ」（0＝自然な切れ目。大きいほど避ける）
  // 行頭の「、」「を」や言葉の途中の折り返しは、1行ふやすより重く数える（LINE＝1行ふやす重さ）
  const LINE = 30;
  function penalty(a, b) {
    if (NG_HEAD.includes(b[0]) || NG_TAIL.includes(a.slice(-1))) return 1000;
    if (/[、。！？!?…]$/.test(a)) return 0;
    const part = NB.has(b) || (isHira(b) && [...b].length === 1);
    // 閉じかっこのあと：助詞が続くなら折らない（「（3か月）／や」「」／と」を避ける）
    if (/[）」』】]$/.test(a)) return part ? 50 : 0;
    if (NG_TAIL.includes(b[0])) return 1;
    if (part) return 50;
    // 漢字のすぐあとのひらがな（避／けて・残／したい）は、送りがなの途中なので折らない
    if (/[\p{Script=Han}々]$/u.test(a) && /^[\p{Script=Hiragana}]/u.test(b)) return 40;
    if ((isHan(a) && isHan(b)) || (isKata(a) && isKata(b))) return 30;
    // 助詞のあと：漢字・カタカナ・数字で始まるなら自然な切れ目。ひらがな（と／する）は少し避ける
    if (PART.has(a)) return /^[\p{Script=Hiragana}]/u.test(b) ? 8 : 1;
    if (isHira(a.slice(-1)) && isHira(b[0])) return 10;
    return 3;
  }
  // 1段落の折り返し：自然な切れ目で折り、行数は少なく、行の長さもそろえる（2026-12-07）。
  // 行頭の禁則（、。」など）は決して破らない。言葉の途中で折るくらいなら1行ふやす
  function breakPara(c, toks, maxW) {
    // 1語で幅を超える言葉は、字ごとに分けておく
    const t = [];
    for (const x of toks) { if (c.measureText(x).width > maxW) t.push(...x); else t.push(x); }
    const n = t.length; if (!n) return [''];
    const P = [0]; for (const x of t) P.push(P[P.length - 1] + c.measureText(x).width);
    // かっこの中（「記事名」や（7日以内））では、なるべく折らない
    const inq = [0]; let dep = 0;
    for (const x of t) { for (const ch of x) { if ('「『（【'.includes(ch)) dep++; else if ('」』）】'.includes(ch)) dep = Math.max(0, dep - 1); } inq.push(dep > 0 ? 10 : 0); }
    const best = [{ lines: 0, cost: 0, from: -1 }];
    for (let i = 1; i <= n; i++) {
      let b = null;
      for (let j = i - 1; j >= 0; j--) {
        const w = P[i] - P[j];
        if (w > maxW && i - j > 1) break;
        const prev = best[j]; if (!prev) continue;
        const slack = Math.max(0, (maxW - w) / maxW);
        const cost = prev.cost + LINE + (j > 0 ? penalty(t[j - 1], t[j]) + inq[j] : 0) + slack * slack * 8 + (i === n && w < maxW * 0.3 && j > 0 ? 6 : 0);
        const cand = { lines: prev.lines + 1, cost, from: j };
        if (!b || cand.cost < b.cost) b = cand;
      }
      best.push(b);
    }
    const lines = [];
    for (let i = n; i > 0; i = best[i].from) lines.unshift(t.slice(best[i].from, i).join(''));
    return lines;
  }
  function wrap(c, text, maxW) {
    const out = [];
    for (const para of String(text || '').split('\n')) out.push(...breakPara(c, tokens(para), maxW));
    return out;
  }
  function fitSize(c, lines, maxW, size, min, weight) {
    const w = () => { c.font = `${weight} ${size}px ${FONT}`; return Math.max(...lines.map((l) => c.measureText(l).width)); };
    while (w() > maxW && size > min) size -= 2;
    return size;
  }
  // 前の型のために入れた改行（文の途中の \n）は外す。文の終わり（。！？）の改行だけ残す
  const flow = (t) => String(t || '').replace(/([^。！？!?])\n/g, '$1');
  // 短い文：改行（\n）のとおりの行のまま、幅 maxW に収まる大きさを探す（min まで下げても収まらなければ null）
  function fitLines(c, text, maxW, size, min, weight) {
    const ls = String(text || '').split('\n');
    for (; size >= min; size -= 2) { c.font = `${weight} ${size}px ${FONT}`; if (Math.max(...ls.map((l) => c.measureText(l).width)) <= maxW) return { size, lines: ls }; }
    return null;
  }
  // 箱に収まる大きさで折り返す（幅 maxW・高さ maxH）
  function fitWrap(c, text, maxW, maxH, size, min, weight, lh) {
    for (;;) {
      c.font = `${weight} ${size}px ${FONT}`;
      const ls = wrap(c, text, maxW);
      if (ls.length * size * lh <= maxH || size <= min) return { size, lines: ls };
      size -= 2;
    }
  }

  // ================= マンガ×図解の型（2026-12-07） =================
  const K = { navy: '#1F2A4A', sub: '#46526B', yel: '#FFD43B', yelL: '#FFF1B8', cream: '#FFF8E7', orange: '#FF6B35', red: '#EF4B4B', redL: '#FFE4E1', green: '#1FA463', greenL: '#DDF5E7', white: '#fff' };
  const F = (w, s) => `${w} ${s}px ${FONT}`;
  // 漫画ふうの箱：紺の太い線＋ずらした影（キャラの手描きの線に合わせる）
  function box(c, x, y, w, h, o = {}) {
    const r = o.r ?? 36, sh = o.sh ?? 12, lw = o.lw ?? 7;
    if (sh) { c.fillStyle = K.navy; rr(c, x + sh, y + sh, w, h, r); c.fill(); }
    c.fillStyle = o.fill || K.white; rr(c, x, y, w, h, r); c.fill();
    if (lw) { c.lineWidth = lw; c.strokeStyle = K.navy; c.lineJoin = 'round'; c.stroke(); }
  }
  function bubblePath(c, x, y, w, h, r, side, base, tip, tw) {
    c.beginPath(); c.moveTo(x + r, y);
    if (side === 'top') { c.lineTo(base - tw, y); c.lineTo(tip[0], tip[1]); c.lineTo(base + tw, y); }
    c.lineTo(x + w - r, y); c.arcTo(x + w, y, x + w, y + r, r);
    if (side === 'right') { c.lineTo(x + w, base - tw); c.lineTo(tip[0], tip[1]); c.lineTo(x + w, base + tw); }
    c.lineTo(x + w, y + h - r); c.arcTo(x + w, y + h, x + w - r, y + h, r);
    if (side === 'bottom') { c.lineTo(base + tw, y + h); c.lineTo(tip[0], tip[1]); c.lineTo(base - tw, y + h); }
    c.lineTo(x + r, y + h); c.arcTo(x, y + h, x, y + h - r, r);
    if (side === 'left') { c.lineTo(x, base + tw); c.lineTo(tip[0], tip[1]); c.lineTo(x, base - tw); }
    c.lineTo(x, y + r); c.arcTo(x, y, x + r, y, r); c.closePath();
  }
  // 顔の形（顔の範囲に収まる、角の丸い楕円）の内側か
  function inFace(f, px, py) {
    const rx = (f.x1 - f.x0) / 2, ry = (f.y1 - f.y0) / 2;
    return Math.pow(Math.abs(px - f.x0 - rx) / rx, 2.5) + Math.pow(Math.abs(py - f.y0 - ry) / ry, 2.5) <= 1;
  }
  // しっぽの先：口へ向かう線が、顔の輪郭に届く所で止める（顔を隠さない）
  function tailTip(bx, by, mx, my, face, gap) {
    const dx = mx - bx, dy = my - by, d = Math.hypot(dx, dy) || 1;
    if (face && inFace(face, mx, my) && !inFace(face, bx, by)) {
      let lo = 0, hi = 1;
      for (let k = 0; k < 30; k++) { const t = (lo + hi) / 2; if (inFace(face, bx + dx * t, by + dy * t)) hi = t; else lo = t; }
      const t = Math.max(0, lo - 4 / d);
      return [bx + dx * t, by + dy * t];
    }
    const g = Math.min(gap, d * 0.4);
    return [mx - dx / d * g, my - dy / d * g];
  }
  // 吹き出し。who（charaAt の結果か、口の位置）があれば、しっぽを口へ向け、顔の輪郭で止める
  function bubble(c, x, y, w, h, who, o = {}) {
    const r = o.r ?? 44, tw = o.tw ?? 28, sh = o.sh ?? 10;
    const mouth = Array.isArray(who) ? who : who && who.mouth, face = who && who.faces ? who.faces[0] : null;
    let side = null, base = 0, tip = null;
    if (mouth) {
      const [mx, my] = mouth;
      if (mx > x + w) side = 'right'; else if (mx < x) side = 'left'; else side = my > y + h / 2 ? 'bottom' : 'top';
      const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
      const bx = side === 'left' ? x : side === 'right' ? x + w : clamp(mx, x + r + tw, x + w - r - tw);
      const by = side === 'top' ? y : side === 'bottom' ? y + h : clamp(my, y + r + tw, y + h - r - tw);
      base = side === 'left' || side === 'right' ? by : bx;
      tip = tailTip(bx, by, mx, my, face, o.gap ?? 26);
    }
    const path = () => (side ? bubblePath(c, x, y, w, h, r, side, base, tip, tw) : rr(c, x, y, w, h, r));
    if (sh) { c.save(); c.translate(sh, sh); path(); c.fillStyle = K.navy; c.fill(); c.restore(); }
    path(); c.fillStyle = o.fill || K.white; c.fill();
    c.lineWidth = o.lw ?? 7; c.strokeStyle = K.navy; c.lineJoin = 'round'; c.stroke();
  }
  // 数字（期限・金額・数）だけをオレンジで書く
  const NUM = /([0-9０-９]+(?:[.,．][0-9０-９]+)?(?:か月|ヶ月|カ月|年|日|万円|円|%|％|つ|回|人|時間|週間|歳|社|割|倍)?)/;
  function rich(c, line, x, y, base, hi) {
    let cx = x;
    for (const seg of line.split(NUM)) { if (!seg) continue; c.fillStyle = (hi && NUM.test(seg)) ? hi : base; c.fillText(seg, cx, y); cx += c.measureText(seg).width; }
  }
  function lines(c, ls, x, y, size, weight, color, lh, o = {}) {
    c.font = F(weight, size); c.textBaseline = 'top';
    for (const l of ls) {
      const w = c.measureText(l).width; const lx = o.align === 'center' ? x - w / 2 : x;
      if (o.marker) { c.fillStyle = o.marker; c.fillRect(lx - 6, y + size * 0.55, w + 12, size * 0.42); }
      rich(c, l, lx, y, color, o.hi);
      y += size * lh;
    }
    return y;
  }
  // キャラを、中心x・足もとy・高さで描く（候補を順に試す）。描いた範囲・口の位置・顔の範囲を返す。描けなければ null
  async function charaAt(c, list, cx, bottom, h, maxW) {
    for (const [who, face] of list) {
      if (!who) continue;
      try {
        const { im, mouth, faces } = await charaInfo(who, face);
        let s = h / im.height; if (maxW && im.width * s > maxW) s = maxW / im.width;
        const w = im.width * s, hh = im.height * s, x = cx - w / 2, y = bottom - hh;
        c.drawImage(im, x, y, w, hh);
        return { x, y, w, h: hh, mouth: [x + w * mouth[0], y + hh * mouth[1]], faces: faces.map((f) => ({ x0: x + w * f.b[0], y0: y + hh * f.b[1], x1: x + w * f.b[2], y1: y + hh * f.b[3], mouth: f.m ? [x + w * f.m[0], y + hh * f.m[1]] : null })) };
      } catch (_) { /* 次の候補へ */ }
    }
    return null;
  }
  // 吹き出しの置き場所（2026-12-07 先生のご指示：顔は隠さない。腕や肩に少しかかるのはよい。しっぽは口から）
  // r＝charaAt の結果、side＝キャラの左右どちらに置くか、area＝置いてよい範囲
  // fit(最大の幅) → {w, h, …}：その幅までで文を収めたときの吹き出しの大きさ
  // 1) 顔の横（口の高さ）に置く。2) 横に場所がなければ、顔の下（肩や胸）に置いて、しっぽを上へ
  function placeBubble(r, side, area, fit, o = {}) {
    const M = o.margin ?? 34, sh = 10, minW = o.minW ?? 320, vy = o.vy ?? 0.5, maxW = o.maxW ?? 9999;
    const faces = r ? r.faces : [];
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    // 話す人：ふたりの絵では、吹き出しに近いほうの顔
    const talk = faces.filter((f) => f.mouth);
    const sp = !talk.length ? null : talk.reduce((a, b) => (side === 'left' ? (b.x0 < a.x0 ? b : a) : (b.x1 > a.x1 ? b : a)));
    const who = sp ? { mouth: sp.mouth, faces: [sp] } : null;
    const my = sp ? sp.mouth[1] : (area.y0 + area.y1) / 2;
    const near = side === 'left' ? Math.min(area.x1, ...faces.map((f) => f.x0 - M - sh)) : Math.max(area.x0, ...faces.map((f) => f.x1 + M));
    const availW = side === 'left' ? near - area.x0 : area.x1 - near;
    const beside = (s) => ({ ...s, who, x: side === 'left' ? area.x0 : Math.max(area.x0, Math.min(area.x1 - s.w, Math.max(near, o.prefX ?? near))), y: clamp(my - s.h * vy, area.y0, area.y1 - s.h) });
    if (availW >= minW || !sp) return beside(fit(Math.min(maxW, availW)));
    const s = fit(Math.min(maxW, area.x1 - area.x0)), y = Math.max(area.y0, Math.max(...faces.map((f) => f.y1)) + M);
    if (y + s.h <= area.y1) return { ...s, who, x: side === 'left' ? area.x0 : area.x1 - s.w, y };
    return beside(fit(Math.max(minW, availW)));
  }
  function halftone(c, x0, y0, x1, y1, color, corner) {
    c.fillStyle = color;
    for (let y = y0; y < y1; y += 34) for (let x = x0; x < x1; x += 34) {
      const r = Math.max(0, 13 - Math.hypot(x - corner[0], y - corner[1]) / 40);
      if (r > 0.8) { c.beginPath(); c.arc(x + ((y / 34) % 2) * 17, y, r, 0, Math.PI * 2); c.fill(); }
    }
  }
  function dots(c, page, total, y) {
    const g = 28, x0 = W / 2 - (total - 1) * g / 2;
    for (let k = 0; k < total; k++) { c.beginPath(); c.arc(x0 + k * g, y, k === page - 1 ? 9 : 6.5, 0, Math.PI * 2); c.fillStyle = k === page - 1 ? K.navy : 'rgba(31,42,74,0.22)'; c.fill(); }
  }
  async function logo(c, x, y, h) { try { const lg = await load('img/logo.png'); c.drawImage(lg, x, y, lg.width * h / lg.height, h); } catch (_) {} }
  function chip(c, text, x, y, size, fill, color, align) {
    c.font = F(800, size); const w = c.measureText(text).width + size * 1.3, h = size * 1.7; const lx = align === 'right' ? x - w : x;
    c.fillStyle = fill; rr(c, lx, y, w, h, h / 2); c.fill(); c.fillStyle = color; c.textBaseline = 'middle'; c.fillText(text, lx + size * 0.65, y + h / 2 + 1); c.textBaseline = 'top';
    return w;
  }
  function icoBookmark(c, x, y, s, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * 0.8, y); c.lineTo(x + s * 0.8, y + s); c.lineTo(x + s * 0.4, y + s * 0.72); c.lineTo(x, y + s); c.closePath(); c.fill(); }
  function icoPlane(c, x, y, s, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x, y + s * 0.45); c.lineTo(x + s, y); c.lineTo(x + s * 0.62, y + s); c.lineTo(x + s * 0.45, y + s * 0.58); c.closePath(); c.fill(); }

  // 場面ごとのキャラ：下書きの「場面のキャラ」に書いてあればそれ、無ければ決まった絵（無ければ、いつもの表情の絵）
  const SCENE = {
    '結論': [['弁護士くん', '表情A']],
    'ポイント': [
      [['助手くん', '指し棒で説明する（分析モード）'], ['助手くん', '分析モード']],
      [['弁護士くん', '本を開いて説明する'], ['弁護士くん', '表情A']],
      [['助手くん', 'ひらめく（分析モード）'], ['助手くん', 'うれしい・喜び']],
    ],
    'まとめ': [['助手くん', 'チェックリストを持って喜ぶ'], ['助手くん', 'うれしい・喜び']],
  };
  function scene(d, key, i) {
    const s = (d['場面のキャラ'] || {})[key]; const v = Array.isArray(s) ? s[i] : s;
    const own = v && v['キャラ'] ? [[v['キャラ'], v['表情']]] : [];
    const def = key === 'ポイント' ? SCENE['ポイント'][i] : (SCENE[key] || []);
    return own.concat(def);
  }

  async function frame3(c, page, total) {
    c.fillStyle = K.cream; c.fillRect(0, 0, W, H);
    await logo(c, 52, 40, 54);
    c.font = F(800, 30); c.fillStyle = K.sub; c.textAlign = 'right'; c.textBaseline = 'top'; c.fillText(`${page} / ${total}`, W - 56, 54); c.textAlign = 'left';
    dots(c, page, total, 1306);
  }
  // 1枚目：表紙（黄色の地・大きな文字・大きなキャラ・口から出るひとこと）
  async function cover3(c, d) {
    const t = d['表紙'];
    c.fillStyle = K.yel; c.fillRect(0, 0, W, H);
    halftone(c, 560, 0, W + 40, 560, 'rgba(255,255,255,0.55)', [W, 0]);
    halftone(c, 0, 1000, 520, H + 40, 'rgba(255,170,0,0.35)', [0, H]);
    await logo(c, 52, 44, 66);
    if (t['カテゴリー']) chip(c, t['カテゴリー'], W - 52, 50, 34, K.navy, K.white, 'right');
    // テーマの帯：何の記事の投稿かが、1枚目でひと目で分かるように（2026-12-08 先生のご指示）
    let y = 168;
    if (t['テーマ']) {
      const ts = fitSize(c, [String(t['テーマ'])], W - 104 - 150, 52, 36, 900);
      c.font = F(900, ts); const tw = c.measureText(t['テーマ']).width;
      const bh = ts + 40, bw = tw + 150, by = 140;
      c.fillStyle = K.navy; rr(c, 52, by, bw, bh, 16); c.fill();
      c.fillStyle = K.orange; rr(c, 52, by, 112, bh, 16); c.fill(); c.fillRect(52 + 96, by, 16, bh);
      c.textBaseline = 'middle';
      c.font = F(900, 30); c.fillStyle = K.white; c.textAlign = 'center'; c.fillText('テーマ', 52 + 56, by + bh / 2 + 1); c.textAlign = 'left';
      c.font = F(900, ts); c.fillStyle = K.white; c.fillText(t['テーマ'], 52 + 134, by + bh / 2 + 1);
      c.textBaseline = 'top';
      y = by + bh + 36;
    }
    const ls = String(t['文字']).split('\n');
    const size = fitSize(c, ls, 966, t['テーマ'] ? 150 : 168, 90, 900);
    ls.forEach((l, i) => {
      c.font = F(900, size); c.textBaseline = 'top';
      if (i === ls.length - 1) {
        const w = c.measureText(l).width;
        c.save(); c.translate(52, y); c.rotate(-0.025); box(c, -10, size * 0.02, w + 44, size * 1.12, { r: 18, sh: 10, lw: 7 }); rich(c, l, 12, size * 0.1, K.navy, K.orange); c.restore();
      } else rich(c, l, 52, y, K.navy, K.orange);
      y += size * 1.22;
    });
    const top = y + 24;
    const r = await charaAt(c, [[t['キャラ'], t['表情']]], 800, H + 60, Math.min(900, H + 60 - top), 660);
    if (t['ひとこと'] && r) {
      const P = placeBubble(r, 'left', { x0: 52, y0: top + 30, x1: W - 52, y1: 1170 }, (mw) => {
        const f = fitLines(c, t['ひとこと'], mw - 84, 62, 46, 900) || fitWrap(c, t['ひとこと'], mw - 84, 260, 62, 44, 900, 1.3);
        c.font = F(900, f.size); return { f, w: Math.max(...f.lines.map((l) => c.measureText(l).width)) + 84, h: f.lines.length * f.size * 1.3 + 64 };
      }, { maxW: 560, minW: 300, vy: 0.55 });
      bubble(c, P.x, P.y, P.w, P.h, P.who);
      lines(c, P.f.lines, P.x + 42, P.y + 34, P.f.size, 900, K.navy, 1.3, { hi: K.orange });
    }
    c.fillStyle = K.navy; rr(c, 52, 1206, 330, 84, 42); c.fill();
    c.font = F(900, 38); c.fillStyle = K.yel; c.textBaseline = 'middle'; c.fillText('スワイプ →', 92, 1249); c.textBaseline = 'top';
  }
  // 2枚目：会話（上のコマ＝悩み、下のコマ＝弁護士くんの結論）
  async function talk3(c, d) {
    const q = d['あるある'];
    // 1コマ目
    c.save(); box(c, 40, 120, 1000, 560, { r: 10, sh: 0, lw: 8 }); rr(c, 40, 120, 1000, 560, 10); c.clip();
    halftone(c, 40, 120, 1040, 680, 'rgba(31,42,74,0.07)', [40, 680]);
    const r1 = await charaAt(c, [[q['キャラ'], q['表情']]], 240, 700, 540, 380);
    c.restore();
    c.lineWidth = 8; c.strokeStyle = K.navy; rr(c, 40, 120, 1000, 560, 10); c.stroke();
    const P1 = placeBubble(r1, 'right', { x0: 70, y0: 150, x1: 1010, y1: 650 }, (mw) => {
      const f = fitWrap(c, flow(q['文字']), mw - 80, 400, 52, 38, 800, 1.45);
      c.font = F(800, f.size); return { f, w: Math.max(...f.lines.map((l) => c.measureText(l).width)) + 80, h: f.lines.length * f.size * 1.45 + 72 };
    }, { maxW: 580, minW: 380, vy: 0.45, prefX: r1 ? r1.x + r1.w + 16 : 450 });
    bubble(c, P1.x, P1.y, P1.w, P1.h, P1.who);
    lines(c, P1.f.lines, P1.x + 40, P1.y + 38, P1.f.size, 800, K.navy, 1.45, { hi: K.orange });
    // 2コマ目
    c.save(); box(c, 40, 712, 1000, 560, { r: 10, sh: 0, lw: 8, fill: '#FFFDF6' }); rr(c, 40, 712, 1000, 560, 10); c.clip();
    c.fillStyle = K.yelL;
    for (let a = 0; a < 18; a++) { const t0 = a * Math.PI / 9, t1 = t0 + Math.PI / 18; c.beginPath(); c.moveTo(850, 1000); c.lineTo(850 + 1200 * Math.cos(t0), 1000 + 1200 * Math.sin(t0)); c.lineTo(850 + 1200 * Math.cos(t1), 1000 + 1200 * Math.sin(t1)); c.fill(); }
    const r2 = await charaAt(c, scene(d, '結論'), 860, 1292, 540, 360);
    c.restore();
    c.lineWidth = 8; c.strokeStyle = K.navy; rr(c, 40, 712, 1000, 560, 10); c.stroke();
    const P2 = placeBubble(r2, 'left', { x0: 70, y0: 742, x1: 1010, y1: 1242 }, (mw) => {
      const f = fitWrap(c, flow(d['結論']), mw - 80, 380, 50, 36, 900, 1.45);
      c.font = F(900, f.size); return { f, w: Math.min(mw, Math.max(400, Math.max(...f.lines.map((l) => c.measureText(l).width)) + 80)), h: f.lines.length * f.size * 1.45 + 124 };
    }, { maxW: 610, minW: 420, vy: 0.45 });
    bubble(c, P2.x, P2.y, P2.w, P2.h, P2.who);
    chip(c, '結論', P2.x + 38, P2.y + 30, 30, K.orange, K.white);
    lines(c, P2.f.lines, P2.x + 40, P2.y + 98, P2.f.size, 900, K.navy, 1.45, { hi: K.orange });
  }
  // 3〜5枚目：ポイント
  async function point3(c, d, i, nextLabel) {
    const p = d['ポイント'][i];
    c.save(); c.translate(150, 230); c.rotate(-0.06); box(c, -95, -95, 190, 190, { r: 95, sh: 10, fill: K.yel });
    c.font = F(900, 150); c.fillStyle = K.navy; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), 0, 8); c.restore();
    c.textAlign = 'left'; c.textBaseline = 'top';
    lines(c, ['ポイント'], 272, 168, 44, 900, K.orange, 1.2);
    for (let k = 0; k < 3; k++) { c.fillStyle = k === i ? K.navy : 'rgba(31,42,74,0.18)'; rr(c, 274 + k * 76, 236, 64, 16, 8); c.fill(); }
    box(c, 52, 360, 976, 600, { r: 40 });
    const hs = d._hs || 92; c.font = F(900, hs); const hl = wrap(c, p['見出し'], 880);
    let y = lines(c, hl, 100, 410, hs, 900, K.navy, 1.28, { marker: K.yel }) + 28;
    c.setLineDash([14, 12]); c.strokeStyle = 'rgba(31,42,74,0.35)'; c.lineWidth = 5; c.beginPath(); c.moveTo(100, y); c.lineTo(980, y); c.stroke(); c.setLineDash([]); y += 38;
    const f = fitWrap(c, p['説明'], 880, 880 - y, 58, 38, 700, 1.55);
    lines(c, f.lines, 100, y, f.size, 700, K.sub, 1.55, { hi: K.orange });
    await charaAt(c, scene(d, 'ポイント', i), 840, 1290, 400, 400);
    lines(c, ['つぎは'], 64, 1040, 34, 800, K.orange, 1.2);
    const nf = fitWrap(c, nextLabel, 520, 130, 44, 32, 900, 1.3);
    const ny = lines(c, nf.lines, 64, 1090, nf.size, 900, K.navy, 1.3);
    c.font = F(900, nf.size); const lw = c.measureText(nf.lines[nf.lines.length - 1]).width;
    lines(c, ['→'], 76 + lw, ny - nf.size * 1.3, nf.size, 900, K.orange, 1.3);
  }
  // 6枚目：ここに注意（✕ よくある思いこみ → ◯ 正しくは）
  async function caution3(c, d) {
    const n = d['注意'];
    chip(c, '！ ここに注意', 52, 130, 44, K.red, K.white);
    box(c, 52, 250, 976, 330, { r: 36, fill: K.redL });
    c.lineWidth = 22; c.strokeStyle = K.red; c.lineCap = 'round'; c.beginPath(); c.moveTo(108, 345); c.lineTo(208, 445); c.moveTo(208, 345); c.lineTo(108, 445); c.stroke(); c.lineCap = 'butt';
    const fw = fitWrap(c, n['誤解'], 700, 240, 56, 40, 900, 1.4);
    const wy = 290 + Math.max(0, (250 - fw.lines.length * fw.size * 1.4) / 2);
    lines(c, fw.lines, 262, wy, fw.size, 900, K.navy, 1.4);
    c.strokeStyle = 'rgba(239,75,75,0.75)'; c.lineWidth = 8; c.font = F(900, fw.size);
    fw.lines.forEach((l, k) => { const w = c.measureText(l).width, ly = wy + k * fw.size * 1.4 + fw.size * 0.55; c.beginPath(); c.moveTo(256, ly); c.lineTo(268 + w, ly); c.stroke(); });
    c.fillStyle = K.navy; c.beginPath(); c.moveTo(500, 612); c.lineTo(580, 612); c.lineTo(580, 650); c.lineTo(622, 650); c.lineTo(540, 722); c.lineTo(458, 650); c.lineTo(500, 650); c.closePath(); c.fill();
    box(c, 52, 750, 976, 300, { r: 36, fill: K.greenL });
    c.lineWidth = 22; c.strokeStyle = K.green; c.beginPath(); c.arc(158, 900, 56, 0, Math.PI * 2); c.stroke();
    const ft = fitWrap(c, n['正しくは'], 700, 220, 60, 42, 900, 1.4);
    lines(c, ft.lines, 262, 790 + Math.max(0, (220 - ft.lines.length * ft.size * 1.4) / 2), ft.size, 900, K.navy, 1.4, { hi: K.green, marker: 'rgba(31,164,99,0.18)' });
    await charaAt(c, [['助手くん', 'はてなで困る'], ['助手くん', '困り顔']], 880, 268, 176, 170);
    await charaAt(c, [['弁護士くん', '表情B']], 900, 1295, 240, 240);
  }
  // 7枚目：保存用の1枚（表紙の文字・3つの見出し・まとめ）
  async function sheet3(c, d) {
    chip(c, '保存用', 52, 122, 34, K.orange, K.white);
    // 表紙の2行をつなぐ。1行目が名詞で終わるとき（「その契約書」「押印して…」）は読点でつなぐ（2026-12-07）
    const tl = String(d['表紙']['文字']).replace(/([\p{Script=Han}\p{Script=Katakana}ー])\n(?=[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}])/gu, '$1、').replace(/\n/g, '');
    const ts = fitSize(c, [tl], 976, 64, 40, 900); lines(c, [tl], 52, 196, ts, 900, K.navy, 1.2, { hi: K.orange });
    box(c, 52, 300, 976, 570, { r: 40 });
    let y = 326;
    d['ポイント'].forEach((p, k) => {
      c.fillStyle = K.yel; c.beginPath(); c.arc(130, y + 62, 46, 0, Math.PI * 2); c.fill(); c.lineWidth = 6; c.strokeStyle = K.navy; c.stroke();
      c.font = F(900, 58); c.fillStyle = K.navy; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(k + 1), 130, y + 66); c.textAlign = 'left';
      const f = fitWrap(c, p['見出し'], 790, 140, 52, 38, 900, 1.25);
      c.textBaseline = 'top'; lines(c, f.lines, 200, y + 64 - f.lines.length * f.size * 1.25 / 2 + 4, f.size, 900, K.navy, 1.25, { hi: K.orange });
      if (k < 2) { c.setLineDash([10, 10]); c.strokeStyle = 'rgba(31,42,74,0.3)'; c.lineWidth = 4; c.beginPath(); c.moveTo(96, y + 150); c.lineTo(984, y + 150); c.stroke(); c.setLineDash([]); }
      y += 178;
    });
    // キャラを先に描き、吹き出しを上に重ねる（腕や体に少しかかってもよい。顔にはかけない）
    const r = await charaAt(c, scene(d, 'まとめ'), 880, 1290, 340, 330);
    const P = placeBubble(r, 'left', { x0: 52, y0: 915, x1: W - 52, y1: 1270 }, (mw) => {
      const f = fitWrap(c, flow(d['まとめ']), mw - 80, 300, 48, 34, 800, 1.45);
      c.font = F(800, f.size); return { f, w: Math.min(mw, Math.max(...f.lines.map((l) => c.measureText(l).width)) + 80), h: f.lines.length * f.size * 1.45 + 72 };
    }, { maxW: 700, minW: 400, vy: 0.5 });
    bubble(c, P.x, P.y, P.w, P.h, P.who, { fill: K.yelL });
    lines(c, P.f.lines, P.x + 40, P.y + 38, P.f.size, 800, K.navy, 1.45, { hi: K.orange });
  }
  // 最後：お願い（保存・シェア・記事への案内・監修者の表示）
  async function cta3(c, d) {
    c.fillStyle = K.yel; c.fillRect(0, 0, W, H);
    halftone(c, 560, 0, W + 40, 560, 'rgba(255,255,255,0.55)', [W, 0]);
    await logo(c, 52, 40, 54);
    lines(c, ['いざというときのために'], W / 2, 150, 54, 900, K.navy, 1.2, { align: 'center' });
    c.font = F(900, 96); const w1 = c.measureText('保存しておこう').width;
    c.save(); c.translate(W / 2, 290); c.rotate(-0.02); box(c, -w1 / 2 - 34, -14, w1 + 68, 140, { r: 22, sh: 12 });
    c.fillStyle = K.navy; c.textBaseline = 'top'; c.textAlign = 'center'; c.fillText('保存しておこう', 0, 8); c.restore(); c.textAlign = 'left';
    // ボタン：絵と文字をまとめてボタンの真ん中に置き、左右に十分な余白を残す（2026-12-07 先生のご指示。
    // 「家族に送る」は送る相手を家族に限るので「シェア」に。iPhone の字は Mac より幅が広いことがあるので、余白は広めに）
    const BW = 360, PAD = 56, GAP = 20;
    const bs = Math.min(fitSize(c, ['保存'], BW - PAD * 2 - 52 - GAP, 54, 30, 900), fitSize(c, ['シェア'], BW - PAD * 2 - 64 - GAP, 54, 30, 900));
    const pill = (x, icon, iw, label) => {
      box(c, x, 500, BW, 120, { r: 60, sh: 8 });
      c.font = F(900, bs); const tw = c.measureText(label).width, gx = x + (BW - (iw + GAP + tw)) / 2;
      icon(c, gx, 528, 64, K.navy);
      lines(c, [label], gx + iw + GAP, 561 - bs / 2, bs, 900, K.navy, 1.2);
    };
    pill(150, icoBookmark, 52, '保存');
    pill(570, icoPlane, 64, 'シェア');
    const own = scene(d, 'お願い').filter((x) => x[0]);
    let drawn = false;
    if (!own.length) {
      const ok = await Promise.all([chara('弁護士くん', '胸に手を当てて安心させる'), chara('助手くん', 'ぺこりとおじぎ')].map((p) => p.then(() => true, () => false)));
      if (ok[0] && ok[1]) {
        await charaAt(c, [['弁護士くん', '胸に手を当てて安心させる']], 400, 1060, 400, 300);
        await charaAt(c, [['助手くん', 'ぺこりとおじぎ']], 700, 1060, 300, 280);
        drawn = true;
      }
    }
    if (!drawn) await charaAt(c, own.concat([['ふたり', '手をつなぐ']]), W / 2, 1060, 400, 460);
    // 記事名が長いときは2行にして、箱を上にのばす
    const tf = fitWrap(c, `くわしくはブログ「${d['記事タイトル']}」`, 900, 38 * 1.3 * 2, 38, 30, 800, 1.3);
    const extra = (tf.lines.length - 1) * tf.size * 1.3;
    box(c, 52, 1080 - extra, 976, 190 + extra, { r: 30, sh: 10 });
    lines(c, tf.lines, W / 2, 1108 - extra, tf.size, 800, K.navy, 1.3, { align: 'center' });
    lines(c, ['プロフィールのリンクから → bengoshikun.jp'], W / 2, 1162, 38, 900, K.orange, 1.3, { align: 'center' });
    lines(c, ['監修：弁護士 立花玄成（福岡県弁護士会）※一般的な情報です'], W / 2, 1220, 26, 600, K.sub, 1.3, { align: 'center' });
  }

  // ---------- 前の6枚の型（「あるある」が無い下書き用。すでに作った下書きのため残す） ----------
  const BG = '#BFE3F9', INK = '#1E3550', SUB = '#3A4F66', ACC = '#2E8BC9', YEL = '#FFE27A', PALE = '#E3F1FB', CREAM = '#FFF7D1';
  function text(c, ls, x, y, size, weight, color, lh, mark, align) {
    c.font = `${weight} ${size}px ${FONT}`; c.textBaseline = 'top'; c.textAlign = align || 'left';
    ls.forEach((l, i) => {
      if (mark && (mark === 'all' || i === ls.length - 1)) {
        const w = c.measureText(l).width, x0 = align === 'center' ? x - w / 2 : x;
        c.fillStyle = YEL; rr(c, x0 - 8, y + size * 0.6, w + 16, size * 0.44, 10); c.fill();
      }
      c.fillStyle = color; c.fillText(l, x, y); y += size * lh;
    });
    c.textAlign = 'left';
    return y;
  }
  async function drawChara(c, who, face, right, bottom, h, maxW) {
    try {
      const im = await chara(who, face);
      let s = h / im.height; if (maxW && im.width * s > maxW) s = maxW / im.width;
      c.drawImage(im, right - im.width * s, bottom - im.height * s, im.width * s, im.height * s);
      return im.width * s;
    } catch (_) { return 0; }
  }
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
    const ls = String(t['文字']).split('\n');
    const size = fitSize(c, ls, 840, 92, 56, 800);
    text(c, ls, 120, 320, size, 800, INK, 1.32, 'last');
    await drawChara(c, t['キャラ'], t['表情'], 990, 1190, 520);
    c.fillStyle = ACC; rr(c, 120, 1070, 300, 70, 35); c.fill();
    c.font = `800 34px ${FONT}`; c.fillStyle = '#fff'; c.fillText('スワイプで読む ›', 146, 1088);
  }
  async function conclusion(c, d) {
    text(c, ['まず結論'], 120, 222, 56, 800, ACC, 1.3);
    c.font = `700 54px ${FONT}`; const ls = wrap(c, d['結論'], 760);
    const h = ls.length * 54 * 1.55 + 70;
    c.fillStyle = PALE; rr(c, 120, 330, 840, h, 36); c.fill();
    c.beginPath(); c.moveTo(300, 330 + h); c.lineTo(330, 330 + h + 50); c.lineTo(370, 330 + h); c.closePath(); c.fill();
    text(c, ls, 160, 365, 54, 700, INK, 1.55);
    await drawChara(c, '弁護士くん', '表情A', 470, 1190, Math.min(470, 1190 - (330 + h + 60)));
    c.font = `700 32px ${FONT}`; c.fillStyle = SUB; c.fillText('弁護士くん', 520, 1120);
  }
  const POINT_FACE = ['分析モード', '平常時', 'うれしい・喜び'];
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

  // ポイント1〜3の見出しを、同じ大きさで描くための大きさ（3つとも1行に収まる最大。最小64）
  function pointHeadingSize(d) {
    const c = document.createElement('canvas').getContext('2d');
    return fitSize(c, d['ポイント'].map((p) => p['見出し']), 880, 92, 64, 900);
  }
  async function drawSlides(d) {
    const out = [];
    const isNew = !!d['あるある'];
    let steps;
    if (isNew) {
      d = { ...d, _hs: pointHeadingSize(d) };
      const caution = d['注意'] && d['注意']['誤解'] && d['注意']['正しくは'];
      const after = caution ? 'ここに注意' : 'まとめ';
      steps = [(c) => cover3(c, d), (c) => talk3(c, d),
        (c) => point3(c, d, 0, d['ポイント'][1]['見出し']), (c) => point3(c, d, 1, d['ポイント'][2]['見出し']), (c) => point3(c, d, 2, after)];
      if (caution) steps.push((c) => caution3(c, d));
      steps.push((c) => sheet3(c, d), (c) => cta3(c, d));
    } else {
      steps = [(c) => cover(c, d), (c) => conclusion(c, d), (c) => point(c, d, 0), (c) => point(c, d, 1), (c) => point(c, d, 2), (c) => summary(c, d)];
    }
    for (let i = 0; i < steps.length; i++) {
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const c = cv.getContext('2d');
      const own = isNew && (i === 0 || i === steps.length - 1);
      if (isNew) { if (!own) await frame3(c, i + 1, steps.length); } else await frame(c, i + 1, steps.length);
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
