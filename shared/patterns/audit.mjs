// 作品非依存の汎用診断・構造検査・判定パーサー
// 特定作品の固有名詞・禁止語チェックは一切持たず、因果・動機・バランス・表現を構造で検査する
import { CURVE_SHAPES, getStoryScaleTier } from './catalog.mjs';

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

function checkSynergyStages(text = '') {
  const body = String(text || '').replace(/^#{1,2}\s+.*$/gm, '');
  const checks = [
    { key: 'motif', label: '共通モチーフ', re: /(核|共通モチーフ|具体物|象徴)/ },
    { key: 'oppression', label: '世界観の抑圧', re: /(世界観|抑圧|閉塞|格差|理不尽|寂れ|衰退|構造)/ },
    { key: 'wound', label: '傷と反動', re: /(傷|反動|喪失|負い目|思い込み|反発|執着|恐れ|拒絶)/ },
    { key: 'limit', label: '自力の限界・葛藤', re: /(限界|自力|葛藤|板挟み|救えない|失敗|破綻|手放す|通じない|生焼け)/ },
    { key: 'payoffRelease', label: '期待達成（反転）と期待超え（解放）', test: (s) => /(反転|期待達成|真相)/.test(s) && /(期待超え|解放|解き放|未来へ|絶景|視界|報われ)/.test(s) },
  ];
  const passed = [];
  const missing = [];
  for (const c of checks) {
    const ok = c.test ? c.test(body) : c.re.test(body);
    if (ok) passed.push(c.label);
    else missing.push(c.label);
  }
  return { passed, missing };
}

/**
 * 本文の語彙意味論（逆接「のに」の対象ズレ・感情の直説明による修辞不足）を汎用検査する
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
  anchorMotif = '',
  length = '',
  hasSubplot = false,
} = {}) {
  const tier = getStoryScaleTier(length);
  if (tier.plotDepth === 'simple') {
    return { tier, warnings: [], ok: true, motifTokens: [], passedStages: [], missingStages: [] };
  }

  const warnings = [];
  let passedStages = [];
  let missingStages = [];

  if (String(spineText || '').trim()) {
    const stageRes = checkSynergyStages(spineText);
    passedStages = stageRes.passed;
    missingStages = stageRes.missing;
    if (missingStages.length > 0) {
      warnings.push(
        `【仕掛け結束の欠損】因果骨格の結束チェーンに「${missingStages.join('・')}」が不足しています。世界観→傷→限界→反転達成→同じモチーフでの期待超え解放までを1本でつないでください。`,
      );
    }
  }

  if (String(blueprintText || '').trim()) {
    if (hasSubplot && !/(合流|結びつ|連動|貫く|一本|重な|回収|同じ)/.test(blueprintText)) {
      warnings.push(
        '【仕掛け結束の分断】サブプロットや裏事情が本筋の反転・期待超えと合流する設計が見当たりません。',
      );
    }
    const hasPayoff = /(反転|期待達成|真相)/.test(blueprintText);
    const hasRelease = /(期待超え|解放|解き放|未来へ|絶景|視界|報われ)/.test(blueprintText);
    if (!hasPayoff || !hasRelease) {
      warnings.push(
        `【構成の結束不足】プロット上に「${[!hasPayoff ? '反転による期待達成' : '', !hasRelease ? '期待超えと世界観の解放' : ''].filter(Boolean).join('・')}」の場面配置が見当たりません。`,
      );
    }
  }

  // サブプロットの2段目のWhy検査（deepWhy が指定されているか、または大人向け設計テキストに合理的根拠があるか）
  if (hasSubplot && (subplotParams || (spineText && blueprintText))) {
    const whyCorpus = `${subplotParams?.deepWhy || ''}\n${spineText || ''}\n${blueprintText || ''}`;
    if (!/(2段目|二段目|合理|再現|属人|続かない|守るため|却下|信用|なぜなら|でしか)/.test(whyCorpus)) {
      warnings.push(
        '【サブプロットの2段目のWhy不足】当事者がなぜそのやり方や主張を合理的に信じるのか（もう一段深いWhy）と、それに対する反転応答が見当たりません。',
      );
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
    const stageRes = checkSynergyStages(raw);
    if (stageRes.passed.length < 4) {
      warnings.push(
        `【仕掛け結束の不足】結束チェーン5段階のうち ${stageRes.passed.length}/5 しか確認できません（不足: ${stageRes.missing.join('・')}）。世界観の抑圧・傷と反動・自力の限界・反転達成・期待超え解放を1つの核へ結びつけてください。`,
      );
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

  if (opts.medium === '短編小説' && /^#{1,4}\s*S[1-9]\b/m.test(bodyOnly)) {
    warnings.push('小説本文の見出しに構成コード（S1〜S4等）が漏れています。物語として自然な区切りへ直してください。');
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
