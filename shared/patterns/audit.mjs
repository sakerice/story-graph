// 作品非依存の汎用診断・構造検査・判定パーサー
// 特定作品の固有名詞・禁止語チェックは一切持たず、因果・動機・バランス・表現を構造で検査する
import { CURVE_SHAPES, getStoryScaleTier, AI_SLOP_POISON_PATTERNS } from './catalog.mjs';

function labelOf(list, id) {
  return list.find((x) => x.id === id)?.label || id || '未設定';
}

/**
 * 場面ごとの感情トーン（hope/loss）と強度（1〜5）を機械検査する
 */
export function validateEmotionCurve(beats = [], params = {}) {
  const errors = [];
  if (!Array.isArray(beats) || beats.length < 3) return errors;
  const val = (b) => (b.tone === 'hope' ? 1 : -1) * Number(b.intensity || 1);

  if (params.forbidFlatRun !== false) {
    for (let i = 2; i < beats.length; i++) {
      const [a, b, c] = [beats[i - 2], beats[i - 1], beats[i]];
      if (a.tone === b.tone && b.tone === c.tone) {
        errors.push(`感情の向き（${a.tone === 'hope' ? '希望' : '喪失'}）が ${a.id}・${b.id}・${c.id} で3段連続しています。どれかを反転させて落差を作ってください。`);
        break;
      }
    }
  }

  if (params.midpointFlip !== false && beats.length >= 4) {
    const mid = Math.floor(beats.length / 2);
    if (beats[mid].tone === beats[mid - 1].tone) {
      errors.push(`中間点（${beats[mid].id}）で感情の向きが前段（${beats[mid - 1].id}）から反転していません。`);
    }
  }

  const targetClimax = Number(params.climaxIntensity ?? 5);
  const climaxBeat = beats[beats.length - 1];
  const peak = Math.max(...beats.map((b) => Number(b.intensity || 1)));
  if (peak < targetClimax) {
    errors.push(`山場の最大強度が ${peak}/5 に留まっています（目標 ${targetClimax}/5）。`);
  }

  const shape = params.curveShape || 'man_in_hole';
  const minVal = Math.min(...beats.map(val));
  if (shape === 'man_in_hole' || shape === 'cinderella') {
    if (val(climaxBeat) <= val(beats[0]) && climaxBeat.tone !== 'hope') {
      errors.push(`曲線「${labelOf(CURVE_SHAPES, shape)}」では終盤を希望または上昇方向にしてカタルシスを成立させてください。`);
    }
    if (minVal > -3) {
      errors.push(`曲線「${labelOf(CURVE_SHAPES, shape)}」の最底辺が浅すぎます（現在 ${minVal}）。失う痛みと壁の圧力を -4〜-5 まで下げてください。`);
    }
  }
  if (shape === 'tragedy' && val(climaxBeat) >= val(beats[0])) {
    errors.push('曲線「悲劇」では結末の感情値を冒頭より低くしてください。');
  }

  return errors;
}

/**
 * 初見読者のわかりやすさ・設定語過密・裏設定メモ漏洩を検査する
 */
export function auditWorldClarity(text = '', opts = {}) {
  const warnings = [];
  const raw = String(text || '').trim();
  const minLength = Number(opts.minLength ?? 220);
  const maxQuotedTerms = Number(opts.maxQuotedTerms ?? 5);

  const body = raw.replace(/^#+\s+.*\n+/gm, '').trim();
  if (body.length < minLength) {
    warnings.push(`本文が短く（${body.length}字）、情景や位置関係が伝わりきっていない可能性があります。`);
  }

  const opening = body.slice(0, 400);
  const bracketMatches = [...opening.matchAll(/[「『]([^」』]{1,10})[」』]/g)].map((m) => m[1]);
  const uniqueTerms = [...new Set(bracketMatches.filter((t) => !/[。！？!?、]/.test(t)))];
  if (uniqueTerms.length > maxQuotedTerms) {
    warnings.push(
      `冒頭400字に括弧付きの固有語・特殊語が多すぎます（${uniqueTerms.length}個 / 上限${maxQuotedTerms}個: ${uniqueTerms.slice(0, 6).join('・')}）。氷山フィルタで本文に出す語を絞ってください。`,
    );
  }

  if (/^\s*[-*]\s*\*{0,2}(W\d{2}|設定|用語|条件)\b/m.test(body)) {
    warnings.push('本文中に裏設定資料の箇条書き・識別子（W01等）が漏れています。制作メモへ分離してください。');
  }

  return warnings;
}

const MOTIF_STOPWORDS = new Set([
  '共通', 'モチーフ', '具体物', '象徴', '全体', '物語', 'すべて', '同じ', '一つ', 'ひとつ',
  '貫く', '前半', '後半', '道具', '場面', '要素', '設定', '意味', '反転', '解放', '期待',
  '外れない', 'ぐちゃぐちゃな', '古い', '小さな', '大きな', '毎日', '書き継がれた', '固定された',
]);

function extractMotifTokens(raw = '') {
  const cleaned = String(raw || '')
    .replace(/\*{1,2}/g, '')
    .replace(/[「『（(）)』」・×,:：/／]/g, ' ');
  const out = new Set();
  for (const chunk of cleaned.split(/\s+/)) {
    const subCountBefore = out.size;
    // 漢字連続・カタカナ連続・英数字語を抽出
    for (const m of chunk.matchAll(/([\u4E00-\u9FFF]{2,}|[\u30A1-\u30FA\u30FC]{2,}|[A-Za-z0-9]{2,})/g)) {
      const tok = m[1];
      if (!MOTIF_STOPWORDS.has(tok) && tok.length >= 2) out.add(tok);
    }
    // 「青い鍵」のように形容詞＋1文字名詞で2文字連続漢字にならなかった短い具体句も補完
    if (out.size === subCountBefore) {
      const phrase = chunk.replace(/(と|の|を|に|で|が|は|へ|や|も|から|まで)$/g, '').trim();
      if (phrase.length >= 2 && phrase.length <= 10 && /[\u4E00-\u9FFF\u30A1-\u30FA]/.test(phrase) && !MOTIF_STOPWORDS.has(phrase)) {
        out.add(phrase);
      }
    }
  }
  return [...out];
}

function inferSynergyMode(mode = '', text = '') {
  if (mode && ['oppression-release', 'comedy-escalation', 'heist-outwit', 'ironic-twist', 'simple-joy'].includes(mode)) {
    return mode;
  }
  const s = String(text || '');
  if (/comedy-escalation|喜劇エスカレーション|大オチ/.test(s)) return 'comedy-escalation';
  if (/heist-outwit|ルール逆手どり|奇策/.test(s)) return 'heist-outwit';
  if (/ironic-twist|ビター反転|皮肉な真相/.test(s)) return 'ironic-twist';
  if (/simple-joy|3拍子発見/.test(s)) return 'simple-joy';
  return 'oppression-release';
}

const SYNERGY_STAGE_DEFS = {
  'oppression-release': [
    { key: 'motif', label: '共通モチーフ', re: /(核|共通モチーフ|具体物|象徴)/ },
    { key: 'setup', label: '世界観の抑圧', re: /(世界観|抑圧|閉塞|格差|理不尽|寂れ|衰退|構造)/ },
    { key: 'engine', label: '傷と反動', re: /(傷|反動|喪失|負い目|思い込み|反発|執着|恐れ|拒絶)/ },
    { key: 'turn', label: '自力の限界・葛藤', re: /(限界|自力|葛藤|板挟み|救えない|失敗|破綻|手放す|通じない|生焼け)/ },
    { key: 'ending', label: '期待達成（反転）と期待超え（解放）', test: (s) => /(反転|期待達成|真相)/.test(s) && /(期待超え|解放|解き放|未来へ|絶景|視界|報われ)/.test(s) },
  ],
  'comedy-escalation': [
    { key: 'motif', label: '共通モチーフ', re: /(核|共通モチーフ|小道具|合図|具体物)/ },
    { key: 'setup', label: 'ズレ・企み', re: /(ズレ|企み|詐欺|勘違い|嘘|芝居|噛み合わ)/ },
    { key: 'engine', label: 'ペース握り・とぼけ', re: /(とぼけ|ペース|主導権|誘導|乗せ|掛け合い|落語|笑顔)/ },
    { key: 'turn', label: '連鎖エスカレーション', re: /(加速|膨ら|雪だるま|墓穴|ボロ|焦|限界|エスカレーション)/ },
    { key: 'ending', label: '逆転オチ・爆笑', test: (s) => /(反転|お見通し|罠|逆転|オチ)/.test(s) && /(爆笑|笑い|オチ|爽快|スッキリ|自白)/.test(s) },
  ],
  'heist-outwit': [
    { key: 'motif', label: '共通モチーフ', re: /(核|共通モチーフ|天秤|計測|具体物|一点)/ },
    { key: 'setup', label: '圧倒的ルール・権威', re: /(ルール|契約|条文|権威|税|無理難題|2倍|二倍|条件)/ },
    { key: 'engine', label: '観察と挑戦', re: /(観察|企む|退屈|盲点|帳簿|算盤|計算|機転)/ },
    { key: 'turn', label: '正面突破の失敗', re: /(失敗|弾かれ|足りない|限界|不可能|破綻|通じない)/ },
    { key: 'ending', label: '穴を突く奇策・勝利', test: (s) => /(逆手|穴|定義|奇策|反転)/.test(s) && /(勝利|勝つ|痛快|笑い|弾ける|解放|覆す)/.test(s) },
  ],
  'ironic-twist': [
    { key: 'motif', label: '共通モチーフ', re: /(核|共通モチーフ|印|星|花|象徴|具体物)/ },
    { key: 'setup', label: '善意の秩序・制度', re: /(善意|秩序|合理|制度|清潔|システム|確信|業務|救う)/ },
    { key: 'engine', label: '微かな違和感・盲点', re: /(違和感|既視感|盲点|疑問|欠落|記録|不思議)/ },
    { key: 'turn', label: '遂行・完遂と裂け目', re: /(遂行|完了|完遂|開いた|判明|直視|モニター|限界)/ },
    { key: 'ending', label: '皮肉な反転・ビター余韻', test: (s) => /(反転|皮肉|自分自身|ループ|同じ)/.test(s) && /(戦慄|ビター|冷た|静か|余韻|メリーバッド|悲劇|諦観|繰り返)/.test(s) },
  ],
};

function checkSynergyStages(text = '', mode = '') {
  const body = String(text || '').replace(/^#{1,2}\s+.*$/gm, '');
  const resolved = inferSynergyMode(mode, text);
  if (resolved === 'simple-joy') return { mode: resolved, passed: [], missing: [] };
  const checks = SYNERGY_STAGE_DEFS[resolved] || SYNERGY_STAGE_DEFS['oppression-release'];
  const passed = [];
  const missing = [];
  for (const c of checks) {
    const ok = c.test ? c.test(body) : c.re.test(body);
    if (ok) passed.push(c.label);
    else missing.push(c.label);
  }
  return { mode: resolved, passed, missing };
}

const HOLLOW_PHRASE_RE = /(ある出来事|何らかの理由|さまざまな事情|いろいろな経緯|とある理由|諸事情)/;
const WHY_STOPWORDS = new Set([
  '会話', '描写', '具体', '小道具', '行動', '理由', '合理', '信念', '当事者', '相手',
  '自分', '手段', '根拠', '準備', '本文', '実在', '台詞', '証拠', '場面', '事実',
  '状況', '問題', '解決', '結果', '過去', '記録', '設定', '表現', '変化', '感情',
  '関係', '選択', 'ため', 'から', 'だけ', 'こと', 'もの', 'ない', 'ある', 'いる',
]);

/**
 * story-spine 内の「視点・人称・口調ロック表」を解析する
 */
export function parseVoiceLedger(spineText = '') {
  const raw = String(spineText || '');
  const lines = raw.split(/\r?\n/);
  const speakers = [];
  let inTable = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('|')) {
      if (inTable && trimmed !== '') inTable = false;
      continue;
    }
    const cells = trimmed.split('|').slice(1, -1).map((c) => c.replace(/\*{1,2}/g, '').trim());
    if (cells.length < 3) continue;
    if (cells.every((c) => /^[-:ー\s]+$/.test(c))) continue;
    if (cells[0] === '人物' || cells[1].includes('一人称')) {
      inTable = true;
      continue;
    }
    if (!inTable) continue;
    const [name, fpRaw = '', spRaw = '', , shiftRaw = ''] = cells;
    if (!name || name === '人物') continue;
    const firstPersons = [...new Set(
      fpRaw.split(/[・/／、,\s→]+/).map((t) => t.trim()).filter((t) => /^(僕|俺|私|あたし|わたし|わし|自分|うち|おいら)$/.test(t)),
    )];
    const secondPersons = [...new Set(
      spRaw.split(/[・/／、,\s→]+/).map((t) => t.trim()).filter((t) => t.length >= 2 && !/^(—|-|なし|未設定|固定)$/.test(t)),
    )];
    const hasShift = Boolean(shiftRaw && !/^(—|-|なし|固定|変更なし|不変|一貫|変化なし)$/.test(shiftRaw));
    speakers.push({ name, firstPersons, secondPersons, shiftRule: shiftRaw, hasShift });
  }

  return { speakers };
}

function normalizeFpGroup(fp) {
  if (fp === '俺') return 'ore';
  if (fp === '僕') return 'boku';
  if (fp === '私' || fp === 'わたし') return 'watashi';
  if (fp === 'あたし') return 'atashi';
  return fp;
}

function detectFirstPersonsInQuote(quote = '') {
  const hits = new Set();
  const re = /(?:^|[^\u4E00-\u9FFF])(俺|僕|私|わたし|あたし)(?=[はがをにでとのもへや、。！？!?…\s」』]|$)/g;
  for (const m of String(quote).matchAll(re)) {
    hits.add(m[1]);
  }
  return [...hits];
}

function extractDialoguePairs(body = '') {
  const pairs = [];
  for (const line of String(body).split(/\r?\n/)) {
    const m = /^([ァ-ヶー一-龥A-Za-z0-9]{1,8})(?:（[^）]{0,18}）)?\s*「([^」]+)」/.exec(line.trim());
    if (m) pairs.push({ speaker: m[1], quote: m[2] });
  }
  return pairs;
}

/**
 * 本文の語彙意味論（逆接「のに」の対象ズレ・感情の直説明・人称/呼称ブレ）を汎用検査する
 * 物語固有の固有名詞や禁止語は一切ハードコードしない
 */
export function auditProseSemantics(text = '', opts = {}) {
  const warnings = [];
  const bodyOnly = String(text || '')
    .split(/\n---+\n/)[0]
    .replace(/^#+\s+.*$/gm, '')
    .replace(/^>.*$/gm, '')
    .trim();

  if (!bodyOnly) return warnings;

  // 1) 逆接「のに」の対象ズレ（同極性の不満同士を逆接で結ぶミス）を検査
  const segments = bodyOnly.split(/(?<=[。！？!?」』])\s*|\n+/).map((s) => s.replace(/^[「『\s]+|[」』\s]+$/g, '').trim()).filter(Boolean);
  const complaintLeadRe = /(なんで|なぜ|どうして|いつも.{0,12}ない|誰も.{0,12}ない|見向きもしない|分かってもらえない|報われない)/;
  const contrastActionRe = /(ため|働|守|支|尽く|頑張|作|届|命|掛|張|耐|続け|積|払|背負|貢献|努力|一生懸命|やっ|従|合わせ|計算|測|直|試|確か|通|調べ)/;

  for (let i = 1; i < segments.length; i++) {
    const prev = segments[i - 1];
    const curr = segments[i];
    if (curr.length <= 28 && /のに[。！？!?…]*$/.test(curr) && complaintLeadRe.test(prev) && !contrastActionRe.test(curr)) {
      warnings.push(
        `【語彙意味論・逆接の対象ズレ】「${prev.slice(0, 22)}… ${curr}」では逆接「のに」の対比対象（努力・貢献・相手のため等）が省略され、意味が噛み合っていません。対比する行動を補うか倒置法で強調語を前に出してください。`,
      );
      break;
    }
  }

  // 2) 感情の直説明（修辞法・動作描写への置換推奨）
  const tellyMatch = bodyOnly.match(/(悲しかったのだ|嬉しくなったのだ|感動したのだった|悔しかったのだ|許したのだった|怒っていたのだ)/);
  if (tellyMatch) {
    warnings.push(
      `【修辞・表現の余地】感情を直接説明した「${tellyMatch[1]}」があります。倒置法・体言止め・省略や具体的な動作描写に置き換えると余韻が強まります。`,
    );
  }

  // 3) 一人称・二人称ロック整合検査（脚本・小説両対応）
  const ledger = opts.spineText ? parseVoiceLedger(opts.spineText) : { speakers: [] };
  const scriptPairs = extractDialoguePairs(bodyOnly);
  if (scriptPairs.length > 0) {
    const bySpeaker = new Map();
    for (const p of scriptPairs) {
      if (!bySpeaker.has(p.speaker)) bySpeaker.set(p.speaker, []);
      bySpeaker.get(p.speaker).push(p.quote);
    }
    for (const [speaker, quotes] of bySpeaker.entries()) {
      const rule = ledger.speakers.find((s) => s.name.includes(speaker) || speaker.includes(s.name));
      if (rule?.hasShift) continue;
      const seenGroups = new Map();
      for (const q of quotes) {
        for (const fp of detectFirstPersonsInQuote(q)) {
          const g = normalizeFpGroup(fp);
          if (!seenGroups.has(g)) seenGroups.set(g, fp);
        }
      }
      if (seenGroups.has('ore') && seenGroups.has('boku')) {
        warnings.push(`【一人称ブレ】${speaker}の台詞内で「俺」と「僕」が意図なく混在しています。`);
        break;
      }
      if (rule && rule.firstPersons.length === 1) {
        const lockedG = normalizeFpGroup(rule.firstPersons[0]);
        for (const [g, fp] of seenGroups.entries()) {
          if (g !== lockedG && ['ore', 'boku', 'watashi', 'atashi'].includes(g) && !(lockedG === 'atashi' && g === 'watashi')) {
            warnings.push(`【一人称ブレ】${speaker}は「${rule.firstPersons[0]}」固定ですが、台詞に「${fp}」が混入しています。`);
            break;
          }
        }
      }
    }
  } else if (ledger.speakers.length > 0) {
    // 小説本文：ロック表にある人物が直前で主語として話した台詞の一人称・二人称ブレを検出
    const paragraphs = bodyOnly.split(/\n+/);
    for (const para of paragraphs) {
      for (const qMatch of para.matchAll(/「([^」]+)」/g)) {
        const quote = qMatch[1];
        const idx = qMatch.index || 0;
        const before = para.slice(Math.max(0, idx - 32), idx);
        const after = para.slice(idx + qMatch[0].length, idx + qMatch[0].length + 24);
        let speaker = null;
        let bestDist = Infinity;
        for (const rule of ledger.speakers) {
          const bIdx = before.lastIndexOf(rule.name);
          if (bIdx >= 0) {
            const dist = before.length - bIdx;
            if (dist < bestDist) {
              bestDist = dist;
              speaker = rule;
            }
          }
          if (!speaker && after.startsWith(rule.name) || new RegExp(`^と${rule.name}(?:は|が)`).test(after)) {
            speaker = rule;
          }
        }
        if (!speaker || speaker.hasShift) continue;
        if (speaker.firstPersons.length === 1) {
          const lockedG = normalizeFpGroup(speaker.firstPersons[0]);
          for (const fp of detectFirstPersonsInQuote(quote)) {
            const g = normalizeFpGroup(fp);
            if (g !== lockedG && ['ore', 'boku', 'watashi', 'atashi'].includes(g) && !(lockedG === 'atashi' && g === 'watashi')) {
              warnings.push(`【人称・呼称ブレ】${speaker.name}は「${speaker.firstPersons[0]}」固定ですが、台詞に「${fp}」が混入しています（${quote.slice(0, 20)}）。`);
              break;
            }
          }
        }
        if (speaker.secondPersons.length > 0 && !speaker.secondPersons.some((t) => t.includes('あなた'))) {
          if (/あなた(?:の|は|が|を|に|へ|と|こそ)/.test(quote) && speaker.secondPersons.some((t) => /(小娘|お前|あんた|貴様|君|そなた)/.test(t))) {
            warnings.push(`【人称・呼称ブレ】${speaker.name}の呼称ロック（${speaker.secondPersons.join('／')}）に対し、台詞で「あなた」へ急変しています（${quote.slice(0, 22)}）。`);
          }
        }
      }
    }
  }

  return warnings;
}

/**
 * 仕掛け結束・期待の連鎖を構造で監査する（特定作品の固有名詞は一切使わない）
 */
export function auditSynergyChain({
  spineText = '',
  blueprintText = '',
  draftText = '',
  synergyParams = null,
  subplotParams = null,
  synergyMode = '',
  anchorMotif = '',
  length = '',
  hasSubplot = false,
} = {}) {
  const tier = getStoryScaleTier(length);
  const mode = inferSynergyMode(synergyMode || synergyParams?.synergyMode, `${spineText}\n${blueprintText}`);
  if (tier.plotDepth === 'simple' || mode === 'simple-joy') {
    return { tier, mode, warnings: [], ok: true, motifTokens: [], passedStages: [], missingStages: [] };
  }

  const warnings = [];
  let passedStages = [];
  let missingStages = [];

  if (String(spineText || '').trim()) {
    const stageRes = checkSynergyStages(spineText, mode);
    passedStages = stageRes.passed;
    missingStages = stageRes.missing;
    if (missingStages.length > 0) {
      warnings.push(
        `【仕掛け結束の欠損】展開型「${mode}」の結束チェーンに「${missingStages.join('・')}」が不足しています。全要素を1本の核へつないでください。`,
      );
    }
  }

  if (String(blueprintText || '').trim()) {
    if (hasSubplot && !/(合流|結びつ|連動|貫く|一本|重な|回収|同じ|収束)/.test(blueprintText)) {
      warnings.push(
        '【仕掛け結束の分断】サブプロットや裏事情が本筋の反転・期待超えと合流する設計が見当たりません。',
      );
    }
    const endReByMode = {
      'oppression-release': [/(反転|期待達成|真相)/, /(期待超え|解放|解き放|未来へ|絶景|視界|報われ)/],
      'comedy-escalation': [/(反転|お見通し|罠|逆転|オチ)/, /(爆笑|笑い|オチ|爽快|スッキリ|自白)/],
      'heist-outwit': [/(逆手|穴|定義|奇策|反転)/, /(勝利|勝つ|痛快|笑い|弾ける|解放|覆す)/],
      'ironic-twist': [/(反転|皮肉|自分自身|ループ|同じ)/, /(戦慄|ビター|冷た|静か|余韻|メリーバッド|悲劇|諦観|繰り返)/],
    };
    const [payRe, endRe] = endReByMode[mode] || endReByMode['oppression-release'];
    const hasPayoff = payRe.test(blueprintText);
    const hasEnding = endRe.test(blueprintText);
    if (!hasPayoff || !hasEnding) {
      warnings.push(
        `【構成の結束不足】プロット上に展開型「${mode}」にふさわしい「${[!hasPayoff ? '反転／逆転／奇策の場面' : '', !hasEnding ? '結末の余韻／オチ／戦慄' : ''].filter(Boolean).join('・')}」が見当たりません。`,
      );
    }
  }

  // サブプロットの2段目のWhy 3点厳格検証（①空洞表現禁止 ②具体根拠＋代替案棄却 ③本文貫通）
  if (hasSubplot && (subplotParams || (spineText && blueprintText))) {
    const spineWhyMatch = String(spineText || '').match(/2段目のWhy[^\n]*[:：→]\s*([^\n]+)/);
    const deepWhyText = String(subplotParams?.deepWhy || spineWhyMatch?.[1] || '').trim();
    const rejectedAltText = String(subplotParams?.rejectedAlternative || '').trim();
    const evidenceText = String(subplotParams?.whyDraftEvidence || deepWhyText).trim();
    const bodyOnlyForWhy = String(draftText || '').split(/\n---+\n/)[0].replace(/^#+\s+.*$/gm, '').trim();
    const whyCorpus = `${deepWhyText}\n${rejectedAltText}\n${spineText || ''}\n${blueprintText || ''}`;

    const hollowHit = (`${deepWhyText}\n${rejectedAltText}`).match(HOLLOW_PHRASE_RE);
    if (hollowHit) {
      warnings.push(`【2段目のWhy空洞表現】「${hollowHit[1]}」のような曖昧語で動機を省略しています。具体的な出来事・計算・利害を書いてください。`);
    }

    const hasConcreteWhy = deepWhyText.length >= 18;
    const hasRejectedAlt = rejectedAltText.length >= 12 || /(代替|別の手|だけでは|追い返|そのまま|逃げ|頼らず|破綻|却下|解決しない|繰り返す|負ける|耐えられ|通用しない|焼かれ)/.test(whyCorpus);
    if (!hasConcreteWhy || !hasRejectedAlt) {
      warnings.push(
        '【サブプロットの2段目のWhy不足】当事者がそう信じる具体的な根拠（18字以上）と、簡単な代替案を棄却した理由の両方を明記してください。',
      );
    }

    if (bodyOnlyForWhy.length >= 120 && evidenceText.length >= 10) {
      const tokens = extractMotifTokens(evidenceText).filter((t) => !WHY_STOPWORDS.has(t));
      if (tokens.length > 0) {
        const matched = tokens.filter((t) => bodyOnlyForWhy.includes(t));
        const need = Math.min(2, tokens.length);
        if (matched.length < need) {
          warnings.push(
            `【2段目のWhy本文未貫通】設計した2段目のWhyの根拠語（${tokens.slice(0, 5).join('・')}）が物語本文に十分描かれていません（一致${matched.length}/${need}語）。`,
          );
        }
      }
    }
  }

  let motifSource = String(anchorMotif || synergyParams?.anchorMotif || '').trim();
  if (!motifSource && spineText) {
    const m = String(spineText).match(/(?:核・共通モチーフ|共通モチーフ（核）|共通モチーフ)\s*[:：]\s*([^\n]+)/);
    if (m) motifSource = m[1];
  }
  const motifTokens = extractMotifTokens(motifSource);

  if (String(draftText || '').trim() && motifTokens.length > 0) {
    const bodyOnly = String(draftText).split(/\n---+\n/)[0].replace(/^#+\s+.*$/gm, '').trim();
    if (bodyOnly.length >= 120) {
      const split = Math.ceil(bodyOnly.length * 0.55);
      const firstHalf = bodyOnly.slice(0, split);
      const secondHalf = bodyOnly.slice(Math.floor(bodyOnly.length * 0.45));
      const inFirst = motifTokens.some((t) => firstHalf.includes(t));
      const inSecond = motifTokens.some((t) => secondHalf.includes(t));
      if (!inFirst || !inSecond) {
        warnings.push(
          `【モチーフ未貫通】共通モチーフ（${motifTokens.slice(0, 4).join('・')}）が本文の${!inFirst ? '前半（仕込み）' : ''}${!inFirst && !inSecond ? 'と' : ''}${!inSecond ? '後半（反転・解放）' : ''}に見当たりません。前半の違和感と後半の解放を同じ具体物で貫いてください。`,
        );
      }
    }
  }

  return { tier, warnings, ok: warnings.length === 0, motifTokens, passedStages, missingStages };
}

/**
 * 構成より手前の「因果の背骨（story-spine）」を作品規模に応じて汎用検査する
 */
export function auditStorySpine(spineText = '', opts = {}) {
  const warnings = [];
  const raw = String(spineText || '').trim();
  const tier = getStoryScaleTier(opts.length);
  const light = String(opts.spineDepth || '').includes('軽め') || tier.plotDepth === 'simple';

  const minLen = light ? 40 : 60;
  if (raw.length < minLen) {
    warnings.push('因果の背骨の記述が短すぎます。原因→結果の時系列を整理してから構成へ進んでください。');
    return { tier, warnings, ok: false };
  }

  if (!/(時系列|因果|→|前|後|手順|流れ)/.test(raw)) {
    warnings.push('【因果骨格の不足】時系列・因果チェーン（何が原因で何が結果か）が明記されていません。');
  }

  if (!light) {
    if (!/(既知|未知|知らない|知っている|秘密|誤解|情報)/.test(raw)) {
      warnings.push('【因果骨格の不足】人物別の既知・未知（誰が何をどの時点で知っているか）の整理が見当たりません。');
    }
    if (!/(検算|分|時間|距離|物理|制限|回数|条件|個|m|km)/.test(raw)) {
      warnings.push('【因果骨格の不足】時刻・距離・作業時間・物理条件などの検算記述が見当たりません。');
    }
    if (!/(引き算|省|削|絞|出さない|不要|焦点)/.test(raw)) {
      warnings.push('【因果骨格の不足】全体のバランスを保つ「引き算（あえて描かない・削る要素）」が明記されていません。');
    }
    const stageRes = checkSynergyStages(raw, opts.synergyMode);
    if (stageRes.passed.length < 4) {
      warnings.push(
        `【仕掛け結束の不足】展開型「${stageRes.mode}」の結束チェーン5段階のうち ${stageRes.passed.length}/5 しか確認できません（不足: ${stageRes.missing.join('・')}）。`,
      );
    }
    if (!/(視点|人称|一人称|口調)/.test(raw)) {
      warnings.push('【因果骨格の不足】視点（POV）＆人物ごとの一人称・二人称・口調ロック表が見当たりません。');
    }
    if (!/(相手役|対立者|相棒|譲れない|変化|関係性)/.test(raw)) {
      warnings.push('【因果骨格の不足】相手役（対立者・相棒）の行動原理と関係性の変化が明記されていません。');
    }
    const hollow = raw.match(HOLLOW_PHRASE_RE);
    if (hollow) {
      warnings.push(`【因果骨格の空洞表現】「${hollow[1]}」という抽象語で原因をぼかしています。具体的な事実を書いてください。`);
    }
  }

  return { tier, warnings, ok: warnings.length === 0 };
}

/**
 * 執筆前の「場面構成（story-blueprint）」を作品規模に応じて汎用検査する
 */
export function auditBlueprintStructure(blueprintText = '', opts = {}) {
  const warnings = [];
  const raw = String(blueprintText || '').trim();
  const tier = getStoryScaleTier(opts.length);
  const hasConflict = Boolean(opts.hasConflict);
  const hasSubplot = Boolean(opts.hasSubplot);
  const strict = opts.strictness === '厳格（天秤の両側に共感エピソード必須）';
  const light = opts.strictness === '軽め（絵本・掌編向けリズム重視）';

  const minLen = light || tier.plotDepth === 'simple' ? 40 : 80;
  if (raw.length < minLen) {
    warnings.push('構成（プロット）の記述が短すぎます。場面展開と読者に抱かせたい感情を書いてから執筆へ進んでください。');
    return { tier, warnings, ok: false };
  }

  // バランス検査（引き算）：絵本・掌編規模に過大な構成を詰め込んでいないか
  if (tier.plotDepth === 'simple' && raw.length > 1600) {
    warnings.push(`【バランス過多】${tier.workLevel}に対して構成が重すぎます（${raw.length}字）。引き算して1つの約束とリズムに絞ってください。`);
  }

  const requireSetup = !light && (strict || (tier.needsEmpathySetup && hasConflict));
  if (requireSetup) {
    const hasEmpathyCue = /(事前|共感|重み|体験|過去|記憶|日常|守ってきた|だからこそ|根拠|天秤|理由)/.test(raw);
    const hasBothSides = /(vs|対立|板挟み|一方|けれど|しかし|どちら|天秤|葛藤|迷)/i.test(raw);
    if (!hasEmpathyCue) {
      warnings.push(
        `【構成段階の不足】${tier.workLevel}で葛藤・代償を成立させるには、守りたい価値やルールに共感できる根拠・事前エピソードを序盤に配置してください。`,
      );
    }
    if (!hasBothSides) {
      warnings.push(
        '【構成段階の不足】選択の天秤（どちらを選んでも痛い理由）がプロット上で明文化されていません。',
      );
    }
  }

  const requireSubplot = !light && (strict || tier.needsSubplot === true);
  if (requireSubplot) {
    const hasMotivationCue = /(聞けない|話せない|言えない|連絡|期限|時間|間に合わ|引き返せない|待てない|裏の線|サブプロット|水面下|隠|事情|合流)/.test(raw);
    if (!hasMotivationCue) {
      warnings.push(
        '【構成段階の動機穴】「直接聞けば済むのでは？／明日でいいのでは？」を塞ぐ裏事情や時間制約が構成に見当たりません。',
      );
    }
  }

  if (!light && hasSubplot && tier.needsEmpathySetup && !/(合流|結びつ|連動|貫く|一本|重な|回収|同じ)/.test(raw)) {
    warnings.push(
      '【仕掛け結束の分断】サブプロットや裏事情が本筋の反転・期待超えと合流する設計が構成に見当たりません。',
    );
  }

  return { tier, warnings, ok: warnings.length === 0 };
}

/**
 * 執筆本文の汎用表現・メタ漏洩検査（物語固有の単語禁止は一切持たない）
 */
export function auditProseCraft(text = '', opts = {}) {
  const warnings = [];
  const bodyOnly = String(text || '')
    .split(/\n---+\n/)[0]
    .replace(/^>.*$/gm, '')
    .trim();

  const metaMatch = bodyOnly.match(/((?:という|そういう|こういう|ああいう)設定だ|というルールで動いて|設定上は|キャラとして|プロット上|伏線として)/);
  if (metaMatch) {
    warnings.push(`説明調のメタ表現「${metaMatch[1]}」が本文に漏れています。動作や会話で自然に伝えてください。`);
  }

  if (opts.length !== 'picture-book') {
    const hollowMatch = bodyOnly.match(HOLLOW_PHRASE_RE);
    if (hollowMatch) {
      warnings.push(`【具体性不足・空洞表現】「${hollowMatch[1]}」で背景をぼかしています。具体的な出来事・計算・台詞で描いてください。`);
    }
  }

  const narrationOnly = bodyOnly.replace(/[「『][^」』]*[」』]/g, '');
  const prMatch = narrationOnly.match(/当(?:クリニック|社|店|館|院|施設|局)/);
  if (prMatch) {
    warnings.push(`【語りの人称ズレ】地の文に広報的な一人称表現「${prMatch[0]}」が混入しています。視点人物の語りに統一してください。`);
  }

  if (opts.medium === '短編小説') {
    if (/^#{1,4}\s*S[1-9]\b/m.test(bodyOnly)) {
      warnings.push('小説本文の見出しに構成コード（S1〜S4等）が漏れています。物語として自然な区切りへ直してください。');
    }
    if (/^[ァ-ヶー一-龥]{1,6}(?:（[^）]{1,12}）)?「/m.test(bodyOnly)) {
      warnings.push('【媒体形式の混在】短編小説の本文に脚本形式の話者前置（「キャラ名「…」」）が混入しています。');
    }
    if (/^（[^）]{2,45}(?:音|どすん|がこ|ぴ、|時間経過|SE|爆笑|鳴る|フェード)[^）]*）$/m.test(bodyOnly)) {
      warnings.push('【媒体形式の混在】短編小説の本文に独立行の脚本ト書きが混入しています。');
    }
  }

  if (opts.medium === '脚本・台本') {
    for (const line of bodyOnly.split(/\r?\n/)) {
      const t = line.trim();
      if (!t || /^[^\n「]+「/.test(t) || /（M）|（モノローグ）/.test(t)) continue;
      const stripped = t.replace(/[「『][^」』]*[」』]/g, '');
      if (/(?:私|俺|僕)(?:だけは|を置いて|の心は|自身)/.test(stripped)) {
        warnings.push('【脚本の視点混在】ト書き行に一人称の内面語りが混入しています。動作・台詞または明示モノローグ（M）へ分離してください。');
        break;
      }
    }
  }

  if (opts.length) {
    const cleanBody = bodyOnly
      .replace(/^#+\s+.*$/gm, '')
      .replace(/^\*\*[^*]+\*\*[:：].*$/gm, '')
      .replace(/\s+/g, '');
    const charCount = cleanBody.length;
    if (opts.length === 'light-novel' && charCount < 1800) {
      warnings.push(`【規模別密度不足】短編小説・ラノベ規模の本文が ${charCount}字 しかありません（下限1,800字）。ダイジェスト化せず場面・掛け合いを描き込んでください。`);
    } else if (opts.length === 'children-short' && charCount < 900) {
      warnings.push(`【規模別密度不足】児童読み物規模の本文が ${charCount}字 しかありません（下限900字）。`);
    } else if (opts.length === 'novella-script' && charCount < 3500) {
      warnings.push(`【規模別密度不足】中編規模の本文が ${charCount}字 しかありません（下限3,500字）。`);
    } else if (opts.length === 'picture-book' && (charCount < 280 || charCount > 1200)) {
      warnings.push(`【規模別密度不足】幼児絵本規模の本文が ${charCount}字 です（適正280〜1,200字）。`);
    }
  }

  return warnings;
}

/**
 * 構成審査／最終診断テキストから3段階（因果骨格 / 構成 / 表現）の判定ピルと改修フラグを抽出する
 */
export function parseDiagnosisVerdicts(nodeType, text = '') {
  const empty = {
    pills: [],
    nextAction: '',
    spineNeedsFix: false,
    plotNeedsFix: false,
    proseNeedsFix: false,
    spineFixMemo: '',
    plotFixMemo: '',
    proseFixMemo: '',
  };
  const raw = String(text || '');
  if (!raw.trim()) return empty;

  const stripPrefix = (line) =>
    line
      .replace(/^[-*]\s*/, '')
      .replace(/\*{1,2}/g, '')
      .replace(/^(因果の背骨段階|因果骨格段階|構成（プロット）段階|言葉・表現（執筆）段階|直し先の判定|判定)\s*[:：]\s*/, '')
      .trim();

  const judgeLine = (line) => {
    const head = stripPrefix(line).split(/\s*[—―]\s*/)[0].trim();
    if (/^(合格|OK)/.test(head) || (head.includes('合格') && !/^(要修正|要見直し|要調整|NG)/.test(head))) {
      return 'ok';
    }
    if (/(要修正|要見直し|要調整|NG|未達成|不合格|再構築)/.test(head)) return 'warn';
    if (head.includes('不足') && !head.includes('過不足なく') && !head.includes('解消') && !head.includes('改修')) return 'warn';
    return 'info';
  };

  if (nodeType === 'blueprint-critic') {
    const lines = raw.split('\n');
    const spineLine = lines.find((l) => l.includes('因果の背骨段階') || l.includes('因果骨格段階'));
    const plotLine = lines.find((l) => l.includes('構成（プロット）段階'));
    const plain = raw.replace(/\*{1,2}/g, '');
    const judgeMatch = plain.match(/判定\s*[:：]\s*([^\n]+)/);
    const judgeStr = judgeMatch?.[1]?.trim() || '';

    const pills = [];
    let spineNeedsFix = false;
    let spineFixMemo = '';
    if (spineLine) {
      const sStatus = judgeLine(spineLine);
      spineFixMemo = stripPrefix(spineLine);
      spineNeedsFix = sStatus === 'warn';
      pills.push({
        key: 'spine',
        label: '因果骨格',
        fullLabel: '因果の背骨（時系列・既知・物理）',
        status: sStatus,
        summary: spineFixMemo,
      });
    }

    let plotStatus = 'info';
    let plotSummary = '';
    if (plotLine) {
      plotStatus = judgeLine(plotLine);
      plotSummary = stripPrefix(plotLine);
    } else if (judgeStr) {
      plotStatus = /(要修正|NG|不足|再構築)/.test(judgeStr) && !(/旧構成のNG/.test(plain) && /合格/.test(judgeStr))
        ? 'warn'
        : /合格/.test(judgeStr)
          ? 'ok'
          : 'info';
      plotSummary = judgeStr;
    } else {
      plotStatus = judgeLine(plain);
      plotSummary = plotStatus === 'ok' ? '合格' : '要修正';
    }

    const plotNeedsFix = plotStatus === 'warn';
    const warnLine = plain
      .split('\n')
      .find((l) => /構成段階の不足|構成段階の動機穴|バランス過多/.test(l));
    const plotFixMemo = warnLine ? stripPrefix(warnLine) : plotSummary;
    pills.push({
      key: 'plot',
      label: '構成',
      fullLabel: '構成（プロット）',
      status: plotStatus,
      summary: plotSummary,
    });

    const nextAction = spineNeedsFix
      ? '先に「因果の背骨」から全体を作り直してください。'
      : plotNeedsFix
        ? '先に「場面構成＆仕込み設計」を見直してください。'
        : '執筆ノードへ進んで問題ありません。';

    return { pills, nextAction, spineNeedsFix, plotNeedsFix, proseNeedsFix: false, spineFixMemo, plotFixMemo, proseFixMemo: '' };
  }

  if (nodeType === 'story-critic-feedback') {
    const lines = raw.split('\n');
    const spineLine = lines.find((l) => l.includes('因果の背骨段階') || l.includes('因果骨格段階'));
    const plotLine = lines.find((l) => l.includes('構成（プロット）段階'));
    const proseLine = lines.find((l) => l.includes('言葉・表現（執筆）段階'));
    const nextLine = lines.find((l) => l.includes('直し先の判定'));

    const pills = [];
    let spineNeedsFix = false;
    let plotNeedsFix = false;
    let proseNeedsFix = false;
    let spineFixMemo = '';
    let plotFixMemo = '';
    let proseFixMemo = '';

    if (spineLine) {
      const status = judgeLine(spineLine);
      spineFixMemo = stripPrefix(spineLine);
      spineNeedsFix = status === 'warn';
      pills.push({ key: 'spine', label: '因果骨格', fullLabel: '因果の背骨（時系列・既知・物理）', status, summary: spineFixMemo });
    }
    if (plotLine) {
      const status = judgeLine(plotLine);
      plotFixMemo = stripPrefix(plotLine);
      plotNeedsFix = status === 'warn';
      pills.push({ key: 'plot', label: '構成', fullLabel: '構成（プロット）', status, summary: plotFixMemo });
    }
    if (proseLine) {
      const status = judgeLine(proseLine);
      proseFixMemo = stripPrefix(proseLine);
      proseNeedsFix = status === 'warn';
      pills.push({ key: 'prose', label: '表現', fullLabel: '言葉の綴り方（表現）', status, summary: proseFixMemo });
    }

    return {
      pills,
      nextAction: nextLine ? stripPrefix(nextLine) : '',
      spineNeedsFix,
      plotNeedsFix,
      proseNeedsFix,
      spineFixMemo,
      plotFixMemo,
      proseFixMemo,
    };
  }

  return empty;
}

/**
 * 作品ラインナップ全体の多様性（展開構造・結末トーン・定番型の重複）を自己診断する
 */
export function auditPortfolioDiversity(projects = []) {
  const warnings = [];
  const adult = projects.filter((p) => {
    const len = p.boards?.scenario?.nodes?.find((n) => n.type === 'scenario-seed')?.params?.length || '';
    return getStoryScaleTier(len).plotDepth !== 'simple';
  });

  const modeCounts = {};
  const artStyleCounts = {};
  let mentorHeirloomCount = 0;
  const genreSet = new Set();

  for (const p of adult) {
    const nodes = p.boards?.scenario?.nodes || [];
    const syn = nodes.find((n) => n.type === 'pattern-synergy')?.params || {};
    const mode = syn.synergyMode || 'oppression-release';
    modeCounts[mode] = (modeCounts[mode] || 0) + 1;
    if (p.genre) genreSet.add(p.genre);

    const draft = nodes.find((n) => n.type === 'scenario-draft')?.output || '';
    if (/(師匠|先輩|父).{0,40}(亡き|死んだ|遺した|翻訳|補正式)/.test(draft)) {
      mentorHeirloomCount += 1;
    }
  }

  for (const p of projects) {
    const cArt = (p.boards?.character?.nodes || []).find((n) => n.type === 'char-pattern-artdir')?.params?.artMovement;
    const wArt = (p.boards?.world?.nodes || []).find((n) => n.type === 'world-pattern-artdir')?.params?.artMovement;
    const art = wArt || cArt;
    if (art) artStyleCounts[art] = (artStyleCounts[art] || 0) + 1;
  }

  if (adult.length >= 4) {
    for (const [mode, count] of Object.entries(modeCounts)) {
      if (count / adult.length > 0.6) {
        warnings.push(`【展開構造の偏重】大人向け${adult.length}作品のうち${count}作品が「${mode}」型に偏っています。喜劇・奇策・ビター反転など別モードを混ぜてください。`);
      }
    }
    if (mentorHeirloomCount / adult.length > 0.5) {
      warnings.push(`【定型モチーフの重複】大人向け${adult.length}作品中${mentorHeirloomCount}作品が「先人の遺した道具・補正式」型に偏っています。`);
    }
    if (genreSet.size < 3) {
      warnings.push(`【ジャンルの偏り】大人向け${adult.length}作品でジャンルが${genreSet.size}種類しかありません。`);
    }
  }

  const artTotal = Object.values(artStyleCounts).reduce((a, b) => a + b, 0);
  if (artTotal >= 4) {
    if (Object.keys(artStyleCounts).length < 3) {
      warnings.push(`【画風バリエーション不足】${artTotal}作品で画風ムーブメントが${Object.keys(artStyleCounts).length}種類しかありません。浮世絵・バンドデシネ・ミニマルSF・ガッシュ絵本などを織り交ぜてください。`);
    }
    for (const [art, count] of Object.entries(artStyleCounts)) {
      if (count / artTotal > 0.6) {
        warnings.push(`【画風の偏重】${artTotal}作品中${count}作品が「${art}」画風に偏っています。`);
      }
    }
  }

  return {
    adultCount: adult.length,
    modeCounts,
    artStyleCounts,
    mentorHeirloomCount,
    genreCount: genreSet.size,
    warnings,
    ok: warnings.length === 0,
  };
}

/**
 * キャンバスカード上のスニペット用に、見出し記号やメタ行を除いた要点1行を抽出する
 */
export function extractCardSummary(nodeType, text = '') {
  const raw = String(text || '').trim();
  if (!raw) return '';
  if (nodeType === 'blueprint-critic' || nodeType === 'story-critic-feedback') {
    const { nextAction, pills } = parseDiagnosisVerdicts(nodeType, raw);
    if (nextAction) return nextAction;
    if (pills.length) return pills.map((p) => `${p.label}：${p.summary}`).join(' / ');
  }
  const lines = raw
    .split('\n')
    .map((l) => l.replace(/^[#>*\s]+/, '').replace(/\*{1,2}/g, '').trim())
    .filter((l) => l && !l.startsWith('|'));
  return lines[0] || raw.replace(/[#*]/g, '').trim();
}

/**
 * 画風・作画指示文に含まれる「AI生成っぽさ」を誘発する過剰演出・光沢バズワードを検出する
 * 否定文脈（例：「レンズフレアを禁止」「〜なし」「〜回避」）の行・節は誤検知しない
 */
export function auditArtDirection(text = '') {
  const warnings = [];
  const raw = String(text || '').trim();
  if (!raw) return { ok: true, warnings };

  const positiveChunks = raw
    .split(/[\n。；;]/)
    .map((line) => line.trim())
    .filter((line) => {
      if (!line) return false;
      if (/^[-*・\s]*(収束防止の禁止指定|禁止指定|除外|NEGATIVE)/i.test(line)) return false;
      if (/(禁止|不使用|入れない|避ける|なし|使わない|を排す|を排除)\s*$/.test(line)) return false;
      return true;
    })
    .map((line) =>
      line
        .replace(/[（(][^）)]*(禁止|不使用|なし|回避|入れない|使わない|を排す|を排し)[^）)]*[）)]/g, '')
        .replace(/[^、。]*?(を排し|を排す|を排除し|を排除|を避け|を入れず|を入れない|を使わず|を使わない)[、]?/g, ''),
    );

  const positiveText = positiveChunks.join('\n');
  for (const rule of AI_SLOP_POISON_PATTERNS) {
    const match = positiveText.match(rule.pattern);
    if (match) {
      warnings.push(`【脱AIチェック】「${match[0]}」（${rule.label}）が含まれています。マット質感・余白・単一自然光・非対称構図の具体的な指示へ言い換えてください。`);
    }
  }

  return { ok: warnings.length === 0, warnings };
}
