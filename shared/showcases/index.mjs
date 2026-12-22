// 完成見本6作品アグリゲータ（5種の展開構造×異なる世界観・年齢・結末トーン）
import { buildRakugoScamShowcase } from './rakugo-scam.mjs';
import { buildDragonTaxShowcase } from './dragon-tax.mjs';
import { buildMemoryClinicShowcase } from './memory-clinic.mjs';
import { buildOrbitalCheckShowcase } from './orbital-check.mjs';
import { buildDawnBakeryShowcase } from './dawn-bakery.mjs';
import { buildRedBootsShowcase } from './red-boots.mjs';

export const SHOWCASE_VERSION = '2026-12-23-art-world-patterns-v5';

export function createShowcaseProjects() {
  const now = '2026-12-23T00:00:00.000Z';
  return [
    buildRakugoScamShowcase(now),
    buildDragonTaxShowcase(now),
    buildMemoryClinicShowcase(now),
    buildOrbitalCheckShowcase(now),
    buildDawnBakeryShowcase(now),
    buildRedBootsShowcase(now),
  ].map((p) => ({ ...p, showcaseVersion: SHOWCASE_VERSION }));
}
