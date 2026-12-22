// 完成見本3作品アグリゲータ（すべてゼロ構築・旧作流用ゼロ）
import { buildDawnBakeryShowcase } from './dawn-bakery.mjs';
import { buildOrbitalCheckShowcase } from './orbital-check.mjs';
import { buildRedBootsShowcase } from './red-boots.mjs';

export const SHOWCASE_VERSION = '2026-12-22-synergy-v2';

export function createShowcaseProjects() {
  const now = '2026-12-22T00:00:00.000Z';
  return [
    buildDawnBakeryShowcase(now),
    buildOrbitalCheckShowcase(now),
    buildRedBootsShowcase(now),
  ].map((p) => ({ ...p, showcaseVersion: SHOWCASE_VERSION }));
}
