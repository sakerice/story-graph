// 往復連携ハブ：左上（背景説明）→ 4ステップ進捗 → 次の一歩バナー（唯一の赤ボタン）→ 版一覧 → 折りたたみ履歴
import { el, artUrl } from './api.mjs';
import { iconSvg } from './icons.mjs';
import { getRoundTripStatus } from '/shared/roundtrip.mjs';

export function renderRoundtripHub(container, state, actions) {
  const project = state.activeProject;
  container.replaceChildren();
  if (!project) {
    container.append(el('p', { text: '作品を選択してください。', style: 'color:var(--sg-muted);' }));
    return;
  }

  const rt = getRoundTripStatus(project);
  const latestSc = [...rt.editions.scenario].at(-1);
  const latestCh = [...rt.editions.character].at(-1);
  const latestWd = [...rt.editions.world].at(-1);

  // 状態に応じた「次の一歩」
  let nextInfo = { title: 'シナリオの初稿を保存しましょう', desc: '現在の内容を版として保存すると、キャラ・世界観へ送れます。', cta: 'シナリオを保存', onClick: () => actions.saveEdition('scenario') };
  if (rt.steps[0].done && !rt.steps[1].done && latestSc) {
    nextInfo = { title: `シナリオ v${latestSc.number} をキャラ・世界観へ送る`, desc: '物語で分かった設定の不足を専門ボードで磨き直します。', cta: 'キャラ・世界観へ送信', onClick: () => actions.sendToSpecialists(latestSc.id) };
  } else if (rt.steps[1].done && !rt.steps[2].done) {
    nextInfo = { title: '届いた照会をもとに設定を磨く', desc: 'ノード編集画面のキャラ／世界観ボードを開いて再生成します。', cta: 'ノード編集を開く', onClick: () => actions.openStudio(project.id) };
  } else if (rt.steps[2].done && !rt.steps[3].done && (latestCh || latestWd)) {
    const target = latestCh || latestWd;
    nextInfo = { title: '磨き直した設定をシナリオへ戻す', desc: `${target.title} v${target.number} を反映して第2稿へ進めます。`, cta: 'シナリオへ返却', onClick: () => actions.returnToScenario(target.id) };
  } else if (rt.steps[3].done) {
    nextInfo = { title: '往復ブラッシュアップが完了しています', desc: '作品画面で初稿と改稿の変化を見比べられます。', cta: '作品を読んで比べる', onClick: () => actions.openReader(project.id) };
  }

  // 1) 見出し＋1文説明
  container.append(
    el('div', { class: 'section-title', style: 'display:grid;gap:4px;' }, [
      el('h2', { text: `往復連携｜${project.title}` }),
      el('p', {
        text: '物語を一度キャラクターと世界観に渡し、設定や画を磨き直してから戻すことで、作品全体の説得力を高めます。',
        style: 'margin:0;color:var(--sg-muted);font-size:13.5px;',
      }),
    ]),
  );

  // 2) 横一直線の4ステップ進捗
  const stepper = el('div', { class: 'rt-stepper' });
  const labels = ['初稿を保存', '専門ボードへ送信', '設定と画を磨く', '第2稿を仕上げる'];
  rt.steps.forEach((s, i) => {
    stepper.append(
      el('div', { class: `rt-step${s.done ? ' is-done' : ''}` }, [
        el('div', { class: 'rt-status' }, [
          s.done ? iconSvg('check', 13) : null,
          s.done ? '完了' : `0${i + 1}`,
        ]),
        el('strong', { text: labels[i] }),
      ]),
    );
  });
  container.append(stepper);

  // 3) 次の一歩バナー（唯一の赤ボタン）
  container.append(
    el('section', { class: 'next-action-bar' }, [
      el('div', {}, [
        el('small', { text: '次の一歩' }),
        el('strong', { text: nextInfo.title }),
        el('p', { text: nextInfo.desc }),
      ]),
      el('button', { type: 'button', class: 'btn btn-red', disabled: state.busy, onClick: nextInfo.onClick }, [
        nextInfo.cta,
        iconSvg('arrowRight', 15),
      ]),
    ]),
  );

  // 4) 3列の保存版一覧
  const grid = el('div', { class: 'rt-grid' });
  const makeCol = (title, color, editions, actionLabel, onAction) => {
    const col = el('div', { class: 'rt-col', style: `border-block-start-color:${color};` }, [
      el('h3', { text: title }),
    ]);
    if (!editions.length) {
      col.append(el('p', { text: 'まだ保存版はありません。', style: 'font-size:12.5px;color:var(--sg-subtle);margin:0;' }));
      return col;
    }
    for (const ed of [...editions].reverse()) {
      const thumb = ed.parts.find((p) => p.image)?.image;
      col.append(
        el('div', { class: 'edition-item' }, [
          thumb ? el('img', { src: artUrl(thumb), alt: ed.title, style: 'width:100%;aspect-ratio:16/9;object-fit:contain;background:#fff;border-radius:8px;border:1px solid var(--sg-line);' }) : null,
          el('strong', { text: `v${ed.number}　${ed.title}` }),
          el('small', { text: ed.summary }),
          el('button', {
            type: 'button',
            class: 'text-link',
            style: 'justify-self:start;font-size:12.5px;color:var(--sg-blue-text);',
            onClick: () => onAction(ed.id),
          }, [actionLabel, iconSvg('arrowRight', 13)]),
        ]),
      );
    }
    return col;
  };

  grid.append(
    makeCol('シナリオ', 'var(--sg-red)', rt.editions.scenario, '専門ボードへ送る', (id) => actions.sendToSpecialists(id)),
    makeCol('キャラクター', 'var(--sg-orange)', rt.editions.character, 'シナリオへ戻す', (id) => actions.returnToScenario(id)),
    makeCol('世界観', 'var(--sg-blue)', rt.editions.world, 'シナリオへ戻す', (id) => actions.returnToScenario(id)),
  );
  container.append(grid);

  // 5) 履歴は折りたたみ
  if (rt.log.length) {
    const ul = el('ul');
    for (const item of [...rt.log].reverse()) {
      ul.append(
        el('li', {}, [
          iconSvg(item.direction === 'scenario-to-specialists' ? 'upload' : 'download', 14),
          document.createTextNode(item.label),
        ]),
      );
    }
    container.append(
      el('details', { class: 'rt-log' }, [
        el('summary', { text: `往復の履歴（${rt.log.length}件）`, style: 'cursor:pointer;font-size:13.5px;font-weight:700;' }),
        ul,
      ]),
    );
  }
}
