// 完成見本5作品アグリゲータ（すべてゼロ構築・旧作流用ゼロ）
import { buildDawnBakeryShowcase } from './dawn-bakery.mjs';
import { buildOrbitalCheckShowcase } from './orbital-check.mjs';
import { buildSnowTunerShowcase } from './snow-tuner.mjs';
import { buildRareBookShowcase } from './rare-book.mjs';
import { buildRedBootsShowcase } from './red-boots.mjs';

export const SHOWCASE_VERSION = '2026-12-22-synergy-v3-rhetoric';

export function createShowcaseProjects() {
  const now = '2026-12-22T12:00:00.000Z';
  return [
    buildDawnBakeryShowcase(now),
    buildOrbitalCheckShowcase(now),
    buildSnowTunerShowcase(now),
    buildRareBookShowcase(now),
    buildRedBootsShowcase(now),
  ].map((p) => ({ ...p, showcaseVersion: SHOWCASE_VERSION }));
}
