// ゼロ消費・即応デモジェネレーター（Node / ブラウザ両対応）
// 接続された企画・面白さパターン・因果の背骨・キャラ・世界観・往復照会の全パラメータを反映

import { buildConceptSvg, svgToDataUri } from './svg-art.mjs';
import {
  SYNERGY_MODES,
  ART_STYLES,
  CHAR_ARCHETYPE_PATTERNS,
  SHAPE_LANGUAGES,
  WORLD_DESIGN_PATTERNS,
  LIGHTING_SCRIPTS,
  HOOK_TYPES,
  FULFILLMENT_MODES,
  BEYOND_PATTERNS,
  CRAFT_TECHNIQUES,
  RHETORIC_DEVICES,
  PACING_CURVES,
  ENDING_TYPES,
  CURVE_SHAPES,
  validateEmotionCurve,
  auditWorldClarity,
  auditSynergyChain,
  getStoryScaleTier,
  auditStorySpine,
  auditBlueprintStructure,
  auditProseCraft,
  auditProseSemantics,
} from './story-patterns.mjs';

const findLabel = (list, id) => list.find((x) => x.id === id)?.label || id || '';

export async function demoGenerate(compiled) {
  const { nodeType, medium, imageSlot, context } = compiled;
  const seed = context.seedData || {};
  const nodeParams = context.nodeParams || {};
  const patterns = context.patterns || [];
  const synergy = patterns.find((p) => p.category === 'synergy')?.params || {};
  const opening = patterns.find((p) => p.category === 'opening')?.params || {};
  const beyond = patterns.find((p) => p.category === 'promiseBeyond')?.params || {};
  const conflict = patterns.find((p) => p.category === 'conflict')?.params || {};
  const craft = patterns.find((p) => p.category === 'craft')?.params || {};
  const stressArc = patterns.find((p) => p.category === 'stressArc')?.params || {};
  const twist = patterns.find((p) => p.category === 'twistReversal')?.params || {};
  const emotion = patterns.find((p) => p.category === 'emotionCurve')?.params || {};
  const subplot = patterns.find((p) => p.category === 'subplot')?.params || {};
  const charPersona = patterns.find((p) => p.category === 'charPersona')?.params || {};
  const charArtDir = patterns.find((p) => p.category === 'charArtDir')?.params || {};
  const worldDesign = patterns.find((p) => p.category === 'worldDesign')?.params || {};
  const worldArtDir = patterns.find((p) => p.category === 'worldArtDir')?.params || {};
  const hasFeedback = (context.importedEditions || []).some((e) => e.kind === 'scenario');
  const charEdition = (context.importedEditions || []).find((e) => e.kind === 'character');
  const worldEdition = (context.importedEditions || []).find((e) => e.kind === 'world');
  const priorEdition = (context.importedEditions || []).find((e) => e.kind === 'scenario');
  const title = seed.title || seed.name || seed.worldName || context.projectTitle || '無題の物語';

  // 画像ノード：動的 SVG 設定画・コンセプトアート
  if (medium === 'image') {
    const slot = imageSlot || 'scene-art';
    const isChar = ['turnaround', 'expressions', 'costume'].includes(slot);
    const charName = seed.name || charEdition?.title || title;
    const worldName = seed.worldName || worldEdition?.title || title;
    const badge = hasFeedback ? '往復改稿済み' : 'デモ即生成';
    const activeArtId = (isChar ? charArtDir.artMovement : worldArtDir.artMovement) || 'analog-watercolor-sketch';
    const artLabel = findLabel(ART_STYLES, activeArtId);
    const paletteMap = {
      'risograph-ukiyoe': { hue: 222, primary: '#1E3A5F', secondary: '#C99A2E', accent: '#C83E2B', skyTop: '#EAE1CC', skyBot: '#F7F1E1' },
      'bande-dessinee-arch': { hue: 204, primary: '#0F766E', secondary: '#C89B3C', accent: '#DC2626', skyTop: '#7DD3FC', skyBot: '#E0F2FE' },
      'swiss-noir-minimal': { hue: 215, primary: '#334155', secondary: '#94A3B8', accent: '#2563EB', skyTop: '#E2E8F0', skyBot: '#F8FAFC' },
      'papercut-diorama': { hue: 40, primary: '#EAB308', secondary: '#EF4444', accent: '#0EA5E9', skyTop: '#BAE6FD', skyBot: '#FEF9C3' },
      'cinema-35mm-matte': { hue: 210, primary: '#0F172A', secondary: '#F97316', accent: '#38BDF8', skyTop: '#1E293B', skyBot: '#475569' },
      'analog-watercolor-sketch': { hue: 32, primary: '#1E3A5F', secondary: '#B45309', accent: '#D97706', skyTop: '#CBD5E1', skyBot: '#FEF3C7' },
    };
    const svg = buildConceptSvg(slot, {
      ...(paletteMap[activeArtId] || {}),
      name: isChar ? charName : worldName,
      subtitle: isChar
        ? `${seed.role || '主要人物'} / ${artLabel}`
        : `${artLabel} / ${nodeParams.weatherTime || nodeParams.shotMood || 'コンセプトアート'}${hasFeedback ? '（物語照会反映）' : ''}`,
      emotions: nodeParams.emotions,
      weatherTime: nodeParams.weatherTime,
      season: nodeParams.season,
      badge,
    });
    const caption = hasFeedback
      ? `【往復ブラッシュアップ反映】${isChar ? charName : worldName}の${compiled.nodeLabel}（${artLabel}）。`
      : `【デモ生成】${isChar ? charName : worldName}の${compiled.nodeLabel}（${artLabel}）。外部画像ツールで生成したJPGを差し替えできます。`;
    return { value: caption, image: svgToDataUri(svg), origin: 'デモ即生成' };
  }

  // 多案コンペ
  if (nodeType === 'scenario-contest') {
    const endLabel = findLabel(ENDING_TYPES, stressArc.endingType) || '解放（カタルシス）';
    const curveLabel = findLabel(CURVE_SHAPES, emotion.curveShape) || '穴に落ちて出る';
    const out = [
      `## 多案コンペ＆辛口選考｜${title}`,
      `*案数: ${nodeParams.candidateCount || '3案から厳選'} ／ 最重視軸: ${nodeParams.rubricFocus || '引力と反転'} ／ 優等生却下: ${nodeParams.rejectSafeSlop !== false ? 'ON' : 'OFF'}*`,
      '',
      '### 独立3案',
      `- **案A（無難な協力案）**: 期限内に協力して無事に問題を解決する。→ *落差不足*`,
      `- **案B（仕掛け結束・落差＋反転案）**: 「${synergy.worldOppression || stressArc.structuralWall || conflict.pressure || '構造的な壁'}」の中で、${synergy.selfLimitConflict || stressArc.costlyStep || '大切な一歩を選ぶ'}直後に「${synergy.expectationPayoff || twist.hiddenTruth || '表の読みが反転する真相'}」が判明し、同じ核（${synergy.anchorMotif || twist.anchorObject || '共通モチーフ'}）で${endLabel}へ着地する。`,
      `- **案C（衝撃優先案）**: 終盤に別事件や独立した小道具を足して驚きを狙う。→ *仕掛け結束・公平な手掛かり不足*`,
      '',
      '### 辛口編集者採点（1〜5点）',
      '| 案 | 目的対立 | 正当な代償 | 仕掛け結束 | 意味反転 | 泣き所 | 判定 |',
      '| --- | --- | --- | --- | --- | --- | --- |',
      '| 案A | 2 | 1 | 1 | 1 | 2 | 却下 |',
      '| **案B** | **5** | **5** | **5** | **5** | **5** | **採用** |',
      '| 案C | 3 | 3 | 1 | 2 | 2 | 却下 |',
      '',
      `### 採用の決め手`,
      `- 感情カーブ「${curveLabel}」に沿って、**${stressArc.treasure || '温かさ'} → ${stressArc.loss || '痛み'} → ${stressArc.structuralWall || '壁'} → ${stressArc.costlyStep || '選択'} → ${stressArc.release || '解放'}** の落差が明確。`,
    ].join('\n');
    return { value: out, origin: 'デモ即生成' };
  }

  // 因果の背骨（構成より手前の時系列・既知/未知・物理検算・引き算）
  if (nodeType === 'story-spine') {
    const scaleTier = getStoryScaleTier(seed.length);
    const light = String(nodeParams.spineDepth || '').includes('軽め') || scaleTier.plotDepth === 'simple';
    const out = light
      ? [
          `## 因果の背骨（3ビート因果・引き算）｜${title}`,
          `*規模: ${scaleTier.workLevel} ／ 骨格厳密度: 軽め（絵本・掌編向け）*`,
          '',
          '### ① 時系列・因果チェーン',
          `- ビート1 → ${opening.problem || seed.logline || '身近な楽しみと小さな迷いが見つかる'}`,
          `- ビート2 → ${conflict.dilemmaA || 'そのまま大切にしたい気持ち'} と ${conflict.dilemmaB || '踏み出してみたい好奇心'} で一拍迷う`,
          `- ビート3 → 勇気を出して一歩踏み出した結果、${twist.hiddenTruth || '思いがけない発見'} に出会って笑顔になる`,
          '',
          '### ② 引き算の設計',
          '- 幼児絵本・掌編サイズのため、重い過去事情・サブプロット・複雑な時間検算は入れない。',
          nodeParams.extraNote ? `\n> 根本再構築メモ反映: ${nodeParams.extraNote}` : '',
        ].filter(Boolean).join('\n')
      : [
          `## 因果の背骨（時系列・既知・物理・引き算）｜${title}`,
          `*規模: ${scaleTier.workLevel} ／ 骨格厳密度: ${nodeParams.spineDepth || '作品レベルに合わせて自動調整'}*`,
          '',
          '### ① 時系列・因果チェーン（原因→結果）',
          `1. 発端（過去） → ${opening.rootCause || subplot.parallelThread || '現在の制約や関係を生んだ出来事'}`,
          `2. 現在（着手） → ${opening.problem || seed.logline || '期限のある問題が発生し、主人公が動く'}`,
          `3. 制約・決断 → ${stressArc.structuralWall || conflict.pressure || '時間と物理の壁'} の中で ${stressArc.costlyStep || '大切な一歩を選ぶ'}`,
          `4. 反転・合流 → ${twist.hiddenTruth || '事前に置いた手掛かりが意味を反転し、裏の事情と合流する'}`,
          '',
          '### ② 人物別の既知・未知表（情報漏れ防止）',
          '| 人物 | 序盤で知っていること | 序盤で知らないこと（未知） | 知るタイミング |',
          '| --- | --- | --- | --- |',
          `| 主人公 | ${opening.problem || '目の前の課題と期限'} | ${twist.hiddenTruth || '相手の真意・裏の備え'} | 終盤の開示場面 |`,
          `| 相手・協力者 | ${subplot.parallelThread || '過去の経緯と準備'} | 主人公が今どこまで気づいたか | 決断後の合流時 |`,
          '',
          '### ③ 時刻・距離・物理の検算',
          `- 舞台配置: ${seed.settingSummary || '主要地点は2〜3箇所に限定'}`,
          `- 時間・条件検算: ${conflict.pressure || subplot.urgencyBackstory || '開始時刻→作業・移動所要時間→締切時刻の順で矛盾なく収まることを確認'}`,
          '',
          '### ④ 引き算の設計（描かない・削る要素）',
          '- 作品規模に対して過剰なサブキャラ・説明セリフ・第2の事件は入れず、1つの因果線と反転へ焦点を絞る。',
          '',
          '### ⑤ 仕掛け結束マップ（感情の核・共通モチーフ）',
          `- 展開構造の型: ${SYNERGY_MODES.find((m) => m.id === synergy.synergyMode)?.label || synergy.synergyMode || '抑圧→解放・継承型'}（\`${synergy.synergyMode || 'oppression-release'}\`）`,
          `- 核・共通モチーフ: **${synergy.anchorMotif || seed.coreAnchor || twist.anchorObject || beyond.foreshadowItem || '物語全体を貫くひとつの具体物'}**`,
          `- ① 世界観の抑圧 → ${synergy.worldOppression || stressArc.structuralWall || seed.settingSummary || '主人公が息苦しさを感じる環境・制度'}`,
          `- ② 主人公の傷と反動 → ${synergy.woundAndReaction || opening.personalStake || conflict.dilemmaA || '過去の喪失や思い込みから生まれる譲れないルール'}`,
          `- ③ 共感できる目的・期待の誘導 → ${synergy.empathyGoal || opening.problem || seed.logline || '大切な相手や約束を守る明確な目的'}`,
          `- ④ 自力の限界と葛藤 → ${synergy.selfLimitConflict || conflict.dilemmaB || '規則や自分のやり方だけでは大切な相手を救えない瞬間'}`,
          `- ⑤ 期待の達成（意味反転） → ${synergy.expectationPayoff || twist.hiddenTruth || '嫌っていた・避けていた痕跡が本当の救いだったと判明'}`,
          `- ⑥ 期待超えと世界観の解放 → ${synergy.beyondAndRelease || beyond.reframedMeaning || stressArc.release || '同じ共通モチーフが世界観の息苦しさまで解き放つ'}`,
          `- ⑦ サブプロット・裏事情の結束先 → ${synergy.subplotBinding || subplot.mergeBeat || '裏の事情もすべて同じ共通モチーフへ合流させる'}`,
          subplot.deepWhy ? `- ⑧ サブプロットの2段目のWhy → ${subplot.deepWhy}（棄却した代替案：${subplot.rejectedAlternative || '安易な直接解決では再発・破綻する'} ／ 反転の応答：${subplot.whyPayoffLink || '相手の裏の行動が正面から応える'}）` : '',
          subplot.groundedFacts ? `- ⑨ 確定事実境界（未設定主張の禁止） → ${subplot.groundedFacts}` : '',
          '',
          '### ⑥ 視点（POV）＆人称・口調ロック表',
          `- 視点モード: ${nodeParams.povMode || 'third-limited'}`,
          '| 人物 | 一人称 | 二人称・呼称 | 口調・語尾 | 切替条件 |',
          '| --- | --- | --- | --- | --- |',
          `| ${seed.protagonistSummary?.split('（')[0] || '主人公'} | 私 | あなた | 標準 | 固定 |`,
          nodeParams.voiceLedger ? `- 補足ロック: ${nodeParams.voiceLedger}` : '',
          '',
          '### ⑦ 相手役（対立者・相棒）の行動原理と関係変化',
          `- 相手役の信念と変化: ${charPersona.counterpartCore || conflict.dilemmaB || '相手側にも守るべき正当な価値観がある'} → ${charPersona.arcShift || '物語の選択を通じて認識が変化する'}`,
          nodeParams.extraNote ? `\n> 根本再構築メモ反映: ${nodeParams.extraNote}` : '',
        ].filter(Boolean).join('\n');
    return { value: out, origin: 'デモ即生成' };
  }

  // 場面構成
  if (nodeType === 'story-blueprint') {
    const hook = findLabel(HOOK_TYPES, opening.hookType) || '標準導入';
    const fulfill = findLabel(FULFILLMENT_MODES, beyond.fulfillmentMode) || '王道決着';
    const bMode = findLabel(BEYOND_PATTERNS, beyond.beyondPattern) || '余韻追加';
    const pace = findLabel(PACING_CURVES, craft.pacingCurve) || '序破急';
    const techNames = (craft.techniques || [])
      .map((id) => CRAFT_TECHNIQUES.find((t) => t.id === id)?.name)
      .filter(Boolean);
    const rhetNames = (craft.rhetoricDevices || [])
      .map((id) => RHETORIC_DEVICES.find((r) => r.id === id)?.name)
      .filter(Boolean);
    const scaleTier = getStoryScaleTier(seed.length);

    const out = scaleTier.plotDepth === 'simple'
      ? [
          `## 場面構成｜${title}`,
          `- 作品レベル・規模: **${scaleTier.label}**`,
          '',
          '### S1 出発とお気に入りの物',
          `- ${opening.problem || seed.logline || 'お気に入りの持ち物と小さな発見から始まる'}`,
          '### S2 くり返しと小さな迷い',
          `- 同じリズムで少しずつ大きくなり、最後の前で一拍だけ迷う`,
          '### S3 勇気の一歩と発見',
          `- 踏み出した瞬間に、${twist.hiddenTruth || beyond.reframedMeaning || 'うれしい発見'} がきらめく`,
          nodeParams.extraNote ? `\n> 構成改修メモ反映: ${nodeParams.extraNote}` : '',
        ].filter(Boolean).join('\n')
      : [
          `## 場面構成＆仕込み設計｜${title}`,
          `- 作品レベル・規模: **${scaleTier.label}**（${scaleTier.desc}）`,
          `- 適用パターン: 導入「${hook}」→ 葛藤「${conflict.storyArchetype || '自由'}」→ 回収「${fulfill}」＋ 期待超え「${bMode}」`,
          `- 緩急カーブ: ${pace}${techNames.length ? `／演出: ${techNames.join('・')}` : ''}`,
          `- すべての核（共通モチーフ）: **${synergy.anchorMotif || seed.coreAnchor || twist.anchorObject || beyond.foreshadowItem || '物語を貫く具体物'}**`,
          charEdition ? `- 連携キャラ版: ${charEdition.title} v${charEdition.number}` : '',
          worldEdition ? `- 連携世界観版: ${worldEdition.title} v${worldEdition.number}` : '',
          '',
          `### S1 世界観の抑圧・傷と反動・導入の約束`,
          `- 世界観の抑圧: ${synergy.worldOppression || stressArc.treasure || seed.settingSummary || '主人公が息苦しさを感じる環境'}`,
          `- 傷と反動（事前共感）: ${synergy.woundAndReaction || `「${conflict.dilemmaA || '守ってきた価値'}」の重みを日常の具体物や過去の記憶で体験させる`}`,
          `- 共感できる目的・動機制約: ${synergy.empathyGoal || opening.problem || '今動く理由'}（聞けない理由「${subplot.whyCantJustAsk || '立場や距離の制約'}」／期限「${subplot.urgencyBackstory || '今を逃せない時間制約'}」）`,
          `- 表の読みと共通モチーフ先置き: ${twist.surfaceReading || '最初は見慣れた頼みごとや邪魔なものに見える'}`,
          '',
          `### S2 公平な手掛かりと自力の限界への追い込み`,
          `- 失う痛み: ${stressArc.loss || opening.rootCause || '通常のやり方では進めない制約が判明する'}`,
          `- 公平な手掛かり: ${twist.fairClue || '読者にも見える位置に後の反転の根拠（同じ共通モチーフ）を配置'}`,
          '',
          `### S3 自力の破綻・葛藤の決断・サブプロット合流`,
          `- 構造的な壁と自力の限界: ${synergy.selfLimitConflict || stressArc.structuralWall || conflict.pressure || '迫る期限と物理条件'}`,
          `- 対立の天秤: 「${conflict.dilemmaA || '価値A'}」vs「${conflict.dilemmaB || '価値B'}」`,
          `- 重い一歩と期待達成（反転）: ${synergy.expectationPayoff || twist.hiddenTruth || '裏の事情と手掛かりが1つに合流して意味が反転する'}`,
          `- サブプロット結束: ${synergy.subplotBinding || subplot.mergeBeat || '裏の事情が同じ共通モチーフへ合流する'}`,
          '',
          `### S4 同じモチーフによる期待超え＆世界観の解放（${bMode}）`,
          `- 期待超え・意味反転: ${synergy.beyondAndRelease || twist.reversedMeaning || beyond.reframedMeaning || '同じ共通モチーフが世界観の息苦しさまで解き放つ'}`,
          `- 読後の解放: ${stressArc.release || beyond.aftertaste || seed.audienceFeeling || '確かなカタルシスと余韻'}`,
          nodeParams.extraNote ? `\n> 構成改修メモ反映: ${nodeParams.extraNote}` : '',
        ].filter(Boolean).join('\n');
    return { value: out, origin: 'デモ即生成' };
  }

  // 執筆前ゲート（因果の背骨＋場面構成の審査）
  if (nodeType === 'blueprint-critic') {
    const spineText = (context.upstreamTexts || []).find((u) => u.type === 'story-spine')?.text || '';
    const bpText = (context.upstreamTexts || []).find((u) => u.type === 'story-blueprint')?.text || '';
    const hasSpine = Boolean(spineText.trim());
    const spineAudit = hasSpine ? auditStorySpine(spineText, { length: seed.length }) : { ok: true, warnings: [], tier: getStoryScaleTier(seed.length) };
    const hasSubplot = Boolean(subplot.parallelThread || subplot.whyCantJustAsk);
    const bpAudit = auditBlueprintStructure(bpText, {
      length: seed.length,
      hasConflict: Boolean(conflict.dilemmaA || stressArc.structuralWall),
      hasSubplot,
      strictness: nodeParams.strictness,
    });
    const synergyAudit = auditSynergyChain({
      spineText,
      blueprintText: bpText,
      synergyParams: synergy,
      anchorMotif: synergy.anchorMotif || seed.coreAnchor || '',
      length: seed.length,
      hasSubplot,
    });
    const spineOk = spineAudit.ok && !synergyAudit.warnings.some((w) => w.includes('仕掛け結束の欠損'));
    const bpOk = bpAudit.ok && !synergyAudit.warnings.some((w) => w.includes('仕掛け結束の分断') || w.includes('構成の結束不足'));
    const allOk = spineOk && bpOk;
    const out = [
      `## プロット審査（執筆前ゲート・汎用5軸）｜${title}`,
      `- 因果の背骨段階: **${hasSpine ? (spineOk ? '合格' : '要修正') : '合格（未接続・構成優先）'}** — ${!hasSpine ? '因果骨格ノードをつなぐと時系列・既知/未知・物理・仕掛け結束の検査も実行できます。' : spineOk ? '時系列・既知/未知・検算・引き算・5段階結束チェーンを満たしています。' : [...spineAudit.warnings, ...synergyAudit.warnings.filter((w) => w.includes('欠損'))].join(' / ')}`,
      `- 構成（プロット）段階: **${bpOk ? '合格' : '要修正'}** — ${bpOk ? '作品規模に合った構成密度・動機制約・サブプロット合流・期待超え接続が整っています。' : [...bpAudit.warnings, ...synergyAudit.warnings.filter((w) => w.includes('分断') || w.includes('構成の結束不足'))].join(' / ')}`,
      `- 判定: **${allOk ? '合格（執筆へ進んでOK）' : !spineOk ? '要修正（因果設計・結束から作り直し）' : '要修正（プロットから見直し）'}**`,
      '',
      `### 作品規模×バランス判定`,
      `- 選択規模: **${bpAudit.tier.workLevel}**（対象: ${bpAudit.tier.targetAudience}）`,
      `- 基準: ${bpAudit.tier.desc}`,
      '',
      `### 執筆ノードへの引き継ぎ指示`,
      allOk
        ? '- 因果・結束・構成の土台は過不足なく合格です。本文では共通モチーフを前半と後半の両方で描き、世界観の抑圧から解放への落差を五感と動作で届けてください。'
        : !spineOk
          ? '- 執筆や構成修正より先に、「因果設計・仕掛け結束」ノードから全体を作り直してください。'
          : '- 執筆へ進む前に「プロット（場面構成・S1〜S4）」の合流・結束を見直してください。',
    ].join('\n');
    return { value: out, origin: 'デモ即生成' };
  }

  // 本文執筆・改稿
  if (nodeType === 'scenario-draft') {
    const versionLabel = priorEdition || charEdition || worldEdition ? `（往復改稿反映版）` : `（初稿・デモ生成）`;
    const hook = findLabel(HOOK_TYPES, opening.hookType) || '目の前の事件';
    const bMode = findLabel(BEYOND_PATTERNS, beyond.beyondPattern) || '同じひと言の意味反転';
    const techNames = (craft.techniques || [])
      .map((id) => CRAFT_TECHNIQUES.find((t) => t.id === id)?.name)
      .filter(Boolean);
    const rhetNames = (craft.rhetoricDevices || [])
      .map((id) => RHETORIC_DEVICES.find((r) => r.id === id)?.name)
      .filter(Boolean);
    const mediumLabel = seed.medium || '短編小説';
    const motif = synergy.anchorMotif || beyond.foreshadowItem || twist.anchorObject || '小さな目印';
    const out = [
      `## ${title} ${versionLabel}`,
      `*形式: ${mediumLabel} ／ 導入: ${hook} ／ 期待超え: ${bMode}*`,
      '',
      `${synergy.worldOppression ? `${synergy.worldOppression}。` : ''}${seed.settingSummary || '見慣れた場所'}で、その日の出来事が静かに動き出した。`,
      `${synergy.woundAndReaction ? `${synergy.woundAndReaction}。` : ''}${opening.emotionalVoice || '「今すぐ動かないと間に合わない」'}`,
      `${synergy.empathyGoal || opening.problem || seed.logline || '大切なものを守るための一歩が始まる'}。`,
      '',
      `主人公の前には、ずっと避けてきた「${motif}」がある。`,
      subplot.whyCantJustAsk ? `直接確かめることはできなかった。${subplot.whyCantJustAsk}。しかも${subplot.urgencyBackstory || '今を逃すわけにはいかない事情'}が迫っていた。` : '',
      subplot.deepWhy ? `さらにその奥には理由がある。${subplot.deepWhy}。${subplot.rejectedAlternative ? `${subplot.rejectedAlternative}。` : ''}${subplot.whyDraftEvidence ? `（手掛かり・描写：${subplot.whyDraftEvidence}）` : ''}` : '',
      `やがて${synergy.selfLimitConflict || conflict.pressure || '制限時間'}が迫り、${conflict.dilemmaA || '守ってきた価値'}と${conflict.dilemmaB || '目の前の選択'}の間で自力のやり方が限界を迎える。`,
      `主人公は一瞬だけ呼吸を整え、拒絶してきた${motif}へ自分の手で向き合った。`,
      '',
      `その瞬間、冒頭に見えていた${motif}の意味が静かに反転する。`,
      `${synergy.expectationPayoff || beyond.reframedMeaning || '思いがけない温かな答えが手元に残った'}。`,
      synergy.beyondAndRelease ? `そして同じ${motif}が、${synergy.beyondAndRelease}。` : '',
      '',
      '---',
      '## 制作メモ',
      `- **共通モチーフ（核）**: ${motif}`,
      `- **導入の約束**: ${synergy.empathyGoal || opening.problem || seed.logline || '最初の異変'}`,
      `- **自力の限界と葛藤**: ${synergy.selfLimitConflict || `${conflict.dilemmaA || '価値A'} と ${conflict.dilemmaB || '価値B'} の選択`}`,
      `- **反転と期待超え**: ${synergy.beyondAndRelease || beyond.reframedMeaning || '意味反転'}`,
      nodeParams.extraNote ? `- **改修メモ反映**: ${nodeParams.extraNote}` : '',
      techNames.length ? `- **適用演出**: ${techNames.join('、')}` : '',
      rhetNames.length ? `- **適用修辞法**: ${rhetNames.join('、')}` : '',
      craft.signatureLinePlan ? `- **決め台詞設計**: ${craft.signatureLinePlan}` : '',
      subplot.deepWhy ? `- **2段目のWhy**: ${subplot.deepWhy}` : '',
    ].filter(Boolean).join('\n');
    return { value: out, origin: 'デモ即生成' };
  }

  // 最終診断（3段階切り分け＋汎用4軸）
  if (nodeType === 'story-critic-feedback') {
    const sampleBeats = [
      { id: 'S1', tone: 'hope', intensity: 2 },
      { id: 'S2', tone: 'loss', intensity: 3 },
      { id: 'S3', tone: 'loss', intensity: 5 },
      { id: 'S4', tone: stressArc.endingType === 'bad' ? 'loss' : 'hope', intensity: Number(emotion.climaxIntensity ?? 5) },
    ];
    const curveIssues = validateEmotionCurve(sampleBeats, emotion);
    const upstreamSpine = (context.upstreamTexts || []).find((u) => u.type === 'story-spine')?.text || '';
    const upstreamBp = (context.upstreamTexts || []).find((u) => u.type === 'story-blueprint')?.text || '';
    const upstreamStory = (context.upstreamTexts || []).find((u) => u.type === 'scenario-draft')?.text || '';

    const hasSubplot = Boolean(subplot.parallelThread || subplot.whyCantJustAsk);
    const spineAudit = upstreamSpine ? auditStorySpine(upstreamSpine, { length: seed.length }) : { ok: true, warnings: [], tier: getStoryScaleTier(seed.length) };
    const bpAudit = upstreamBp ? auditBlueprintStructure(upstreamBp, { length: seed.length, hasConflict: Boolean(conflict.dilemmaA || stressArc.structuralWall), hasSubplot }) : { ok: true, warnings: [], tier: getStoryScaleTier(seed.length) };
    const synergyAudit = auditSynergyChain({
      spineText: upstreamSpine,
      blueprintText: upstreamBp,
      draftText: upstreamStory,
      synergyParams: synergy,
      subplotParams: subplot,
      anchorMotif: synergy.anchorMotif || seed.coreAnchor || '',
      length: seed.length,
      hasSubplot,
    });
    const clarityWarnings = upstreamStory ? auditWorldClarity(upstreamStory) : [];
    const craftWarnings = upstreamStory ? auditProseCraft(upstreamStory, { medium: seed.medium, length: seed.length }) : [];
    const semanticWarnings = upstreamStory ? auditProseSemantics(upstreamStory, { spineText: upstreamSpine, medium: seed.medium }) : [];
    const motifWarnings = synergyAudit.warnings.filter((w) => w.includes('モチーフ未貫通') || w.includes('2段目のWhy本文未貫通'));
    const spineSynergyWarnings = synergyAudit.warnings.filter((w) => w.includes('欠損') || w.includes('2段目のWhy不足') || w.includes('2段目のWhy空洞表現'));
    const bpSynergyWarnings = synergyAudit.warnings.filter((w) => w.includes('分断') || w.includes('構成の結束不足'));
    const proseWarnings = [...clarityWarnings, ...craftWarnings, ...semanticWarnings, ...motifWarnings];

    const spineOk = spineAudit.ok && spineSynergyWarnings.length === 0;
    const bpOk = bpAudit.ok && bpSynergyWarnings.length === 0;
    const spineStatus = !upstreamSpine ? '合格（未接続）' : spineOk ? '合格' : '要修正';
    const plotStatus = !upstreamBp ? '合格（未接続）' : bpOk ? '合格' : '要修正';
    const proseStatus = proseWarnings.length ? '要調整' : '合格';
    const nextAction = !spineOk
      ? '先に「因果設計・仕掛け結束」から全体を作り直してください。'
      : !bpOk
        ? '先に「プロット（場面構成・S1〜S4）」の合流・結束を見直してください。'
        : proseWarnings.length
          ? '構成は合格のため、「完成本文（執筆・改稿）」の表現・モチーフ貫通を整えてください。'
          : '因果・結束・構成・表現のすべてが合格です。';

    const out = [
      `## 最終診断（3段階切り分け＋汎用5軸）｜${title}`,
      `*重点チェック: ${nodeParams.focus || '3段階切り分け＋汎用5軸（標準）'} ／ 作品レベル: ${bpAudit.tier.workLevel}*`,
      '',
      `### ① 3段階の原因切り分け診断`,
      `- **因果の背骨段階**: **${spineStatus}** — ${!upstreamSpine ? '接続すると時系列・既知/未知・物理検算・仕掛け結束も自動検証されます。' : spineOk ? '時系列・既知/未知・物理検算・引き算・5段階結束連鎖が整合しています。' : [...spineAudit.warnings, ...spineSynergyWarnings].join(' / ')}`,
      `- **構成（プロット）段階**: **${plotStatus}** — ${!upstreamBp ? '接続すると構成密度・動機制約・合流設計も検証されます。' : bpOk ? '作品規模と仕掛け結束の配置が適切です。' : [...bpAudit.warnings, ...bpSynergyWarnings].join(' / ')}`,
      `- **言葉・表現（執筆）段階**: **${proseStatus}** — ${proseWarnings.length ? proseWarnings.join(' / ') : '自然な語り口で共通モチーフの貫通とメタ表現防止も合格です。'}`,
      `- **直し先の判定**: ${nextAction}`,
      '',
      `### ② 汎用5軸チェック`,
      `- **整合（因果・既知・物理）**: ${spineAudit.ok ? '合格' : '要再構築'}`,
      `- **動機（必然性）**: ${bpAudit.ok ? '合格' : '要補強'}`,
      `- **結束（核・期待の誘導）**: ${synergyAudit.ok ? '合格' : '要結束'}`,
      `- **バランス（引き算）**: ${bpAudit.warnings.some((w) => w.includes('バランス過多')) ? '要整理' : '合格'}`,
      `- **表現（語感・具体性）**: ${proseWarnings.length ? '要調整' : '合格'}${curveIssues.length ? `（感情曲線注記: ${curveIssues.join(' / ')}）` : ''}`,
      '',
      `### ③ キャラクター版への往復照会`,
      `- **C-Q1**: 決断や発見の瞬間を象徴する持ち物・左右の識別点を多面図と衣装画で揃えてください。`,
      `- **C-Q2**: 導入・迷い・決断・安堵の4段階で温度差が出る表情シートを整えてください。`,
      '',
      `### ④ 世界観版への往復照会`,
      `- **W-Q1**: 空間の位置関係が1枚で伝わる地域コンセプトアートを確認してください。`,
      `- **W-Q2**: 氷山フィルタで本文に出すルールを最小限に保ってください。`,
    ].join('\n');
    return { value: out, origin: 'デモ即生成' };
  }

  if (nodeType === 'char-profile') {
    const out = [
      `## 人物設定・継続性資料｜${seed.name || title}`,
      hasFeedback ? '*🔁 シナリオからの往復照会を反映済み*' : '*初版デモ生成*',
      '',
      `### 人物像と魅力パターン`,
      `- 役割: ${seed.role || '主要キャラクター'}`,
      charPersona.archetypePattern ? `- 魅力パターン: ${findLabel(CHAR_ARCHETYPE_PATTERNS, charPersona.archetypePattern)}` : '',
      charPersona.surfaceVsInner ? `- 二面性ギャップ: ${charPersona.surfaceVsInner}` : '',
      charPersona.habitOrTic ? `- 身体の癖・所作: ${charPersona.habitOrTic}` : '',
      charPersona.voiceSignature ? `- 一人称・口調ロック: ${charPersona.voiceSignature}` : '',
      charPersona.counterpartCore ? `- 相手役の行動原理・信念: ${charPersona.counterpartCore}` : '',
      charPersona.arcShift ? `- 関係性・認識の変化: ${charPersona.arcShift}` : '',
      `- 望みと恐れ: ${seed.desireAndFear || '大切なものを守りたいが、失敗を恐れている'}`,
      `- 代表セリフ: ${seed.speechSample || '「まず確かめよう」'}`,
      '',
      `### 造形・画風・60-30-10配色`,
      charPersona.shapeLanguage ? `- シェイプランゲージ: ${findLabel(SHAPE_LANGUAGES, charPersona.shapeLanguage)}` : '',
      charPersona.silhouetteKey ? `- 黒塗りシルエット3点: ${charPersona.silhouetteKey}` : '',
      charArtDir.artMovement ? `- 画風ムーブメント: ${findLabel(ART_STYLES, charArtDir.artMovement)}` : '',
      charArtDir.colorRatio ? `- 60-30-10配色: ${charArtDir.colorRatio}` : `- テーマ配色: ${seed.palette || '明るく整理された3色'}`,
      `- 年齢感・体格: ${seed.ageLook || '均整の取れた体格'}`,
      `- 左右固定の識別点: ${seed.signatureMark || '右側の携行品'}`,
    ].filter(Boolean).join('\n');
    return { value: out, origin: 'デモ即生成' };
  }

  if (nodeType === 'world-culture') {
    const out = [
      `## 世俗文化・暮らし・習慣資料｜${seed.worldName || title}`,
      `*掘り下げ軸: ${nodeParams.depth || '生活リズムと仕事'} ／ 本文上限: ${nodeParams.maxReaderTerms || '1〜2個'}*`,
      worldDesign.worldPattern ? `*世界設計メソッド: ${findLabel(WORLD_DESIGN_PATTERNS, worldDesign.worldPattern)}*` : '',
      '',
      `### 【表のルール（本文に出してよい・最大2つ）】`,
      `- ${seed.coreRule || '読者に伝える唯一の約束事'}`,
      seed.spatialMap ? `- 位置関係: ${seed.spatialMap}` : '',
      '',
      `### 【氷山の水面下（五感・環境ストーリーテリング）】`,
      worldDesign.sensoryAnchor ? `- 五感アンカー: ${worldDesign.sensoryAnchor}` : '',
      worldDesign.envStorytelling ? `- 環境ストーリーテリング: ${worldDesign.envStorytelling}` : '',
      worldDesign.socialRuleDetail ? `- 社会の空気・暗黙ルール: ${worldDesign.socialRuleDetail}` : '',
      `- 一日の暮らし: ${seed.dailyLife || '生活のリズムと道具の使い方'}`,
      `- 習慣・食文化: ${seed.customsAndFood || '地域の小さな習慣'}`,
      '',
      `### 【動作で見せる演出メモ】`,
      worldArtDir.artMovement ? `- 画風＆光: ${findLabel(ART_STYLES, worldArtDir.artMovement)} × ${findLabel(LIGHTING_SCRIPTS, worldArtDir.lightingScript)}` : '- 説明セリフを避け、手元の動作・光・音だけで伝える。',
    ].filter(Boolean).join('\n');
    return { value: out, origin: 'デモ即生成' };
  }

  if (nodeType === 'world-language') {
    const out = [
      `## 言語体系・呼称・方言資料｜${seed.worldName || title}`,
      `*特徴づけ: ${nodeParams.dialectFocus || '暮らしの合図・口癖'}*`,
      '',
      `### 本文で使う表現（1〜2個だけ）`,
      `- ${seed.languageRule || '自然な日常会話そのまま'}`,
    ].join('\n');
    return { value: out, origin: 'デモ即生成' };
  }

  if (nodeType === 'world-story-brief') {
    const out = [
      `## 氷山フィルタ（本文への露出ガイド）｜${seed.worldName || title}`,
      `*予算: ${nodeParams.exposureBudget || '超すっきり'} ／ 説明セリフ禁止: ${nodeParams.showDontTell !== false ? 'ON' : 'OFF'}*`,
      '',
      `### ① 10秒で絵が浮かぶ前提`,
      `${seed.oneLinePicture || seed.coreRule || '情景が一目で浮かぶ舞台'}`,
      '',
      `### ② 位置関係ミニ地図`,
      `${seed.spatialMap || '地点A ━━ 地点B ━━ 地点C'}`,
      '',
      `### ③ 本文に出す固有語・ルール（予算内のみ）`,
      `- ${seed.coreRule || '1つだけに絞る'}`,
      '',
      `### ④ 水面下に隠す裏設定`,
      '- 細かな習慣や経緯は背景と動作だけで示し、セリフで解説しない。',
    ].join('\n');
    return { value: out, origin: 'デモ即生成' };
  }

  return {
    value: `## ${compiled.nodeLabel}\n\n${title} のパラメータをもとにデモ出力を作成しました。`,
    origin: 'デモ即生成',
  };
}
