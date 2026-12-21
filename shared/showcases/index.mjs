// 完成見本3作品アグリゲータ（すべてゼロ構築・旧作流用ゼロ）
import { buildDawnBakeryShowcase } from './dawn-bakery.mjs';
import { buildOrbitalCheckShowcase } from './orbital-check.mjs';
import { buildRedBootsShowcase } from './red-boots.mjs';

export function createShowcaseProjects() {
  const now = '2026-12-21T00:00:00.000Z';
  return [
    buildDawnBakeryShowcase(now),
    buildOrbitalCheckShowcase(now),
    buildRedBootsShowcase(now),
  ];
}
