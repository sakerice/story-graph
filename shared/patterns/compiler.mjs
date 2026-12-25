// 面白さデザインパターン・ノードのパラメータをLLMプロンプト向けの設計指示文へ変換
import {
  SYNERGY_MODES,
  ART_STYLES,
  ART_CRAFT_PROFILES,
  CHAR_ARCHETYPE_PATTERNS,
  SHAPE_LANGUAGES,
  WORLD_DESIGN_PATTERNS,
  LIGHTING_SCRIPTS,
  HOOK_TYPES,
  FULFILLMENT_MODES,
  BEYOND_PATTERNS,
  STORY_ARCHETYPES,
  PACING_CURVES,
  CRAFT_TECHNIQUES,
  RHETORIC_DEVICES,
  ENDING_TYPES,
  CURVE_SHAPES,
  SUBPLOT_ROLES,
  REJECT_SLOP_RULE,
} from './catalog.mjs';

function labelOf(list, id) {
  return list.find((x) => x.id === id)?.label || id || '未設定';
}

function descOf(list, id) {
  return list.find((x) => x.id === id)?.desc || '';
}

export function compilePatternDirective(category, params = {}) {
  if (category === 'synergy') {
    const modeObj = SYNERGY_MODES.find((m) => m.id === params.synergyMode) || SYNERGY_MODES[0];
    return [
      `【最優先・仕掛け結束チェーン｜型：${modeObj.label}】`,
      `- 構造方針: ${modeObj.desc}`,
      `- トーン厳守: ${modeObj.toneRule}`,
      params.anchorMotif ? `- 共通モチーフ（核）: ${params.anchorMotif}` : '',
      params.worldOppression ? `- ① 世界観の土台・圧力／ズレ: ${params.worldOppression}` : '',
      params.woundAndReaction ? `- ② 主人公のエンジン（反動・企み・信念）: ${params.woundAndReaction}` : '',
      params.empathyGoal ? `- ③ 共感できる目的・期待の誘導: ${params.empathyGoal}` : '',
      params.selfLimitConflict ? `- ④ 行き詰まり・エスカレーション／違和感: ${params.selfLimitConflict}` : '',
      params.expectationPayoff ? `- ⑤ 達成・反転（真相／逆転／奇策）: ${params.expectationPayoff}` : '',
      params.beyondAndRelease ? `- ⑥ 期待超えの余韻（解放／大オチ／戦慄）: ${params.beyondAndRelease}` : '',
      params.subplotBinding ? `- ⑦ サブプロット・裏事情の結束先: ${params.subplotBinding}` : '',
      '- 結束厳守: サブプロット・期待超えの小道具を独立させず、必ず共通モチーフへ直結させること。選択した展開構造の型に合わない湿っぽい説教や無理なハッピーエンドへ流さないこと。',
    ].filter(Boolean).join('\n');
  }

  if (category === 'opening') {
    const hookLabel = labelOf(HOOK_TYPES, params.hookType);
    const hookDesc = descOf(HOOK_TYPES, params.hookType);
    return [
      `【面白さパターン：導入フック＆動機点火（${hookLabel}）】`,
      hookDesc ? `- 型の方針: ${hookDesc}` : '',
      params.problem ? `- ① 問題（何が困るか）: ${params.problem}` : '',
      params.emotionalVoice ? `- ② 感情で支える声: ${params.emotionalVoice}` : '',
      params.rootCause ? `- ③ 課題（問題のWhy）: ${params.rootCause}` : '',
      params.spark ? `- ④ 乗り出すきっかけ: ${params.spark}` : '',
      params.personalStake ? `- ⑤ 自分ごとにする理由: ${params.personalStake}` : '',
      params.initialGoal ? `- ⑥ 最初の明確な目標: ${params.initialGoal}` : '',
      `- 冒頭の明快さ強度: ${params.promiseClarity ?? 4}/5`,
      params.secretGuard ? '- 秘密保護: 冒頭で結末の真相やオチを言い切らない。表の読みで読者を引く。' : '',
    ].filter(Boolean).join('\n');
  }

  if (category === 'promiseBeyond') {
    const fLabel = labelOf(FULFILLMENT_MODES, params.fulfillmentMode);
    const bLabel = labelOf(BEYOND_PATTERNS, params.beyondPattern);
    return [
      `【面白さパターン：目的回収＆期待超え設計】`,
      `- 本筋の応答の型: ${fLabel}（${descOf(FULFILLMENT_MODES, params.fulfillmentMode)}）`,
      `- 期待の先の型: ${bLabel}（${descOf(BEYOND_PATTERNS, params.beyondPattern)}）`,
      params.foreshadowItem ? `- 仕込みの物・言葉（冒頭）: ${params.foreshadowItem}` : '',
      params.reframedMeaning ? `- 結末で反転する意味: ${params.reframedMeaning}` : '',
      params.aftertaste ? `- 残したい読後感: ${params.aftertaste}` : '',
      '- 検証必須: 「導入の約束」「本筋の応答」「期待の先」の3点が本文に実在する場面として成立していること。',
    ].filter(Boolean).join('\n');
  }

  if (category === 'conflict') {
    const archDesc = descOf(STORY_ARCHETYPES, params.storyArchetype);
    return [
      `【面白さパターン：葛藤＆代償デザイン（${params.storyArchetype || '自由'}）】`,
      archDesc ? `- 物語アーキタイプ: ${archDesc}` : '',
      params.dilemmaA ? `- 譲れない価値A: ${params.dilemmaA}` : '',
      params.dilemmaB ? `- 譲れない価値B: ${params.dilemmaB}` : '',
      params.pressure ? `- 選択を迫る圧力: ${params.pressure}` : '',
      `- 代償の見える化レベル: ${params.costVisibility ?? 4}/5`,
      params.noCheapVillain ? '- 安易な悪役を作らない: 対立する相手にも正当な守りたいものを与える。' : '',
    ].filter(Boolean).join('\n');
  }

  if (category === 'craft') {
    const curveLabel = labelOf(PACING_CURVES, params.pacingCurve);
    const selectedIds = Array.isArray(params.techniques) ? params.techniques : [];
    const techLines = selectedIds
      .map((id) => CRAFT_TECHNIQUES.find((t) => t.id === id))
      .filter(Boolean)
      .map((t) => `  - ${t.icon} ${t.name}: ${t.how}（狙う効果：${t.effect}）`);
    const rhetIds = Array.isArray(params.rhetoricDevices) ? params.rhetoricDevices : [];
    const rhetLines = rhetIds
      .map((id) => RHETORIC_DEVICES.find((r) => r.id === id))
      .filter(Boolean)
      .map((r) => `  - ${r.icon} ${r.name}: ${r.how}（効果：${r.effect}）`);
    return [
      `【面白さパターン：演出・修辞＆語彙設計（${curveLabel}）】`,
      `- 緩急カーブ: ${descOf(PACING_CURVES, params.pacingCurve)}`,
      techLines.length ? '- 適用する演出技法:\n' + techLines.join('\n') : '- 演出技法: 自然な語り口を優先',
      rhetLines.length ? '- 適用する修辞法（語順・対比・余韻の制御）:\n' + rhetLines.join('\n') : '',
      params.semanticContrastRule ? `- 語彙意味論ルール（逆接・対義・強調）: ${params.semanticContrastRule}` : '',
      params.signatureLinePlan ? `- 決め台詞・修辞の配置計画: ${params.signatureLinePlan}` : '',
    ].filter(Boolean).join('\n');
  }

  if (category === 'stressArc') {
    const endLabel = labelOf(ENDING_TYPES, params.endingType);
    return [
      `【面白さパターン：ストレス曲線＆落差設計（${endLabel}）】`,
      params.treasure ? `- ① 大事なもの（温かさ）: ${params.treasure}` : '',
      params.loss ? `- ② 失う（痛み）: ${params.loss}` : '',
      params.structuralWall ? `- ③ 構造的な壁（最大圧力）: ${params.structuralWall}` : '',
      params.costlyStep ? `- ④ 乗り越える一歩（重い代償の選択）: ${params.costlyStep}` : '',
      params.release ? `- ⑤ 解放（${descOf(ENDING_TYPES, params.endingType)}）: ${params.release}` : '',
      params.worldPieceRole ? `- 世界設定ピースの役回り: 「${params.worldPieceRole}」（葛藤そのものにしない）` : '',
      params.withoutGimmickTest ? `- 設定語なし成立テスト: ${params.withoutGimmickTest}` : '',
      `- 却下ルール: ${REJECT_SLOP_RULE}`,
    ].filter(Boolean).join('\n');
  }

  if (category === 'twistReversal') {
    return [
      '【面白さパターン：表の読み×真相反転】',
      params.surfaceReading ? `- 表の読み（読者に最初信じさせる）: ${params.surfaceReading}` : '',
      params.hiddenTruth ? `- 真相（意味をひっくり返す事実）: ${params.hiddenTruth}` : '',
      params.anchorObject ? `- 反転する具体物・言葉: ${params.anchorObject}` : '',
      params.surfaceMeaning ? `- 冒頭の意味: ${params.surfaceMeaning}` : '',
      params.reversedMeaning ? `- 真相後の意味: ${params.reversedMeaning}` : '',
      params.fairClue ? `- 事前配置する公平な手掛かり: ${params.fairClue}` : '',
      params.revealTiming ? `- 開示タイミング: ${params.revealTiming}` : '',
    ].filter(Boolean).join('\n');
  }

  if (category === 'emotionCurve') {
    const curveLabel = labelOf(CURVE_SHAPES, params.curveShape);
    return [
      `【面白さパターン：感情カーブ＆起伏制御（${curveLabel}）】`,
      `- 曲線形状: ${descOf(CURVE_SHAPES, params.curveShape)}`,
      params.lowestBeat ? `- 最底辺の配置: ${params.lowestBeat}` : '',
      params.forbidFlatRun !== false ? '- 平坦防止: 希望(hope)と喪失(loss)を3段以上連続させない。' : '',
      params.midpointFlip !== false ? '- 中間点反転: 物語の中盤で感情の向きを必ず反転させる。' : '',
      `- 山場の強度指定: ${params.climaxIntensity ?? 5}/5`,
    ].filter(Boolean).join('\n');
  }

  if (category === 'subplot') {
    const roleLabel = labelOf(SUBPLOT_ROLES, params.subplotRole);
    return [
      `【面白さパターン：サブプロット＆2段目のWhy（${roleLabel}）】`,
      params.whyCantJustAsk ? `- 「直接聞けば済む」を塞ぐ理由: ${params.whyCantJustAsk}` : '',
      params.urgencyBackstory ? `- 「明日でいい」を塞ぐ切実な期限: ${params.urgencyBackstory}` : '',
      params.parallelThread ? `- 水面下で動くもう一本の線: ${params.parallelThread}` : '',
      params.mergeBeat ? `- 主プロットとの合流場面: ${params.mergeBeat}` : '',
      params.deepWhy ? `- 2段目のWhy（当事者がそう信じる合理的な根拠）: ${params.deepWhy}` : '',
      params.rejectedAlternative ? `- 棄却した簡単な代替案（なぜ他の楽な手を取らないか）: ${params.rejectedAlternative}` : '',
      params.whyDraftEvidence ? `- 本文で2段目のWhyを示す具体描写・台詞: ${params.whyDraftEvidence}` : '',
      params.whyPayoffLink ? `- 2段目のWhyへの反転応答: ${params.whyPayoffLink}` : '',
      params.groundedFacts ? `- 逸脱禁止の確定事実（未設定主張の防止）: ${params.groundedFacts}` : '',
      '- 厳守: 「ある出来事」「何らかの理由」等の空洞抽象句を禁止。表の事情だけでなく2段目のWhy・代替案棄却まで本文に実在させ、確定事実にない設定を勢いで書かないこと。',
    ].filter(Boolean).join('\n');
  }

  if (category === 'charPersona') {
    const arch = labelOf(CHAR_ARCHETYPE_PATTERNS, params.archetypePattern);
    const shape = labelOf(SHAPE_LANGUAGES, params.shapeLanguage);
    return [
      `【キャラ造形・魅力パターン｜${arch}】`,
      `- 役割方針: ${descOf(CHAR_ARCHETYPE_PATTERNS, params.archetypePattern)}`,
      `- シェイプランゲージ: ${shape}（${descOf(SHAPE_LANGUAGES, params.shapeLanguage)}）`,
      params.silhouetteKey ? `- 黒塗りシルエット3点: ${params.silhouetteKey}` : '',
      params.habitOrTic ? `- 記憶に残る身体の癖・所作: ${params.habitOrTic}` : '',
      params.surfaceVsInner ? `- 外見と内面のギャップ（二面性）: ${params.surfaceVsInner}` : '',
      params.buddyContrast ? `- 相棒・世界とのコントラスト: ${params.buddyContrast}` : '',
      params.voiceSignature ? `- 一人称・二人称・口調ロック: ${params.voiceSignature}` : '',
      params.counterpartCore ? `- 相手役（対立者・相棒）の行動原理・信念: ${params.counterpartCore}` : '',
      params.arcShift ? `- 物語前後での関係性・認識変化: ${params.arcShift}` : '',
    ].filter(Boolean).join('\n');
  }

  if (category === 'charArtDir') {
    const styleObj = ART_STYLES.find((x) => x.id === params.artMovement) || ART_STYLES[0];
    const style = styleObj.label;
    const craftId = params.craftProfile || styleObj.defaultCraftProfile || 'editorial-restraint';
    const craftObj = ART_CRAFT_PROFILES.find((x) => x.id === craftId) || ART_CRAFT_PROFILES[0];
    return [
      `【キャラ画風・6軸脱AIディレクション｜${style}】`,
      `- 表現メディア: ${styleObj.renderMedium || styleObj.desc}`,
      `- 主線ポリシー: ${styleObj.linePolicy || ''}`,
      `- 頭身・顔造形: ${styleObj.proportionStyle || ''}`,
      `- 手仕事・質感と引き算: ${styleObj.craftFinish || ''}`,
      `- 光と過剰演出の抑止: ${styleObj.lightingAntiGlaze || ''}`,
      `- 手仕事仕上げプロファイル: ${craftObj.label}（${craftObj.desc}）`,
      params.colorRatio ? `- 60-30-10配色設計: ${params.colorRatio}` : '',
      params.textureAndLine ? `- 描線・質感ルール: ${params.textureAndLine}` : '',
      params.compositionNote ? `- 構図・カメラ意図: ${params.compositionNote}` : '',
      `- 収束防止の禁止指定: ${params.negativeGuard || styleObj.negativeGuard || '均一アニメ調・光沢・文字・透かしを禁止'}`,
      '- 厳守: 同一作品内の全5枚（場面・地域・多面図・表情・衣装）でこの6軸画風とキャラ外見アンカーを完全統一すること。',
    ].filter(Boolean).join('\n');
  }

  if (category === 'worldDesign') {
    const wp = labelOf(WORLD_DESIGN_PATTERNS, params.worldPattern);
    return [
      `【世界設計・生活感パターン｜${wp}】`,
      `- 設計メソッド: ${descOf(WORLD_DESIGN_PATTERNS, params.worldPattern)}`,
      params.sensoryAnchor ? `- 五感アンカー（匂い・音・手触り）: ${params.sensoryAnchor}` : '',
      params.envStorytelling ? `- 環境ストーリーテリング（語らず見せる痕跡）: ${params.envStorytelling}` : '',
      params.socialRuleDetail ? `- 社会・暗黙ルールの厚み: ${params.socialRuleDetail}` : '',
    ].filter(Boolean).join('\n');
  }

  if (category === 'worldArtDir') {
    const styleObj = ART_STYLES.find((x) => x.id === params.artMovement) || ART_STYLES[0];
    const style = styleObj.label;
    const craftId = params.craftProfile || styleObj.defaultCraftProfile || 'editorial-restraint';
    const craftObj = ART_CRAFT_PROFILES.find((x) => x.id === craftId) || ART_CRAFT_PROFILES[0];
    const light = labelOf(LIGHTING_SCRIPTS, params.lightingScript);
    return [
      `【世界画風・6軸脱AI＆光カラースクリプト｜${style} × ${light}】`,
      `- 表現メディア: ${styleObj.renderMedium || styleObj.desc}`,
      `- 主線ポリシー: ${styleObj.linePolicy || ''}`,
      `- 頭身・顔造形: ${styleObj.proportionStyle || ''}`,
      `- 手仕事・質感と引き算: ${styleObj.craftFinish || ''}`,
      `- 光と過剰演出の抑止: ${styleObj.lightingAntiGlaze || ''}`,
      `- 手仕事仕上げプロファイル: ${craftObj.label}（${craftObj.desc}）`,
      `- 光のカラースクリプト: ${light}（${descOf(LIGHTING_SCRIPTS, params.lightingScript)}）`,
      params.archRule ? `- 建築・空間フォルム規則: ${params.archRule}` : '',
      params.envPalette ? `- 環境60-30-10配色: ${params.envPalette}` : '',
      `- 収束防止の禁止指定: ${params.negativeGuard || styleObj.negativeGuard || '均一アニメ調・光沢・文字・看板文字・透かしを禁止'}`,
      '- 厳守: 同一作品内の全5枚で6軸画風と光設計を完全統一し、文字・看板文字・透かしは一切入れない。',
    ].filter(Boolean).join('\n');
  }

  return '';
}
