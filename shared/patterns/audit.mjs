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
    const withoutTitle = raw.replace(/^#{1,2}\s+.*$/gm, '');
    if (!/(仕掛け結束|結束マップ|共通モチーフ|感情の核|世界観の抑圧|反動|連動|絡み|貫く)/.test(withoutTitle)) {
      warnings.push('【仕掛け結束の不足】世界観の抑圧・傷と目的・葛藤・期待超えの小道具を1つの核／共通モチーフへ結びつける「仕掛け結束マップ」が見当たりません。');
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
