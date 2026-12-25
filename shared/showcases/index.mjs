// 完成見本9作品アグリゲータ（5種の展開構造×異なる世界観・年齢・結末トーン・9異種アートメディア）
import { buildRakugoScamShowcase } from './rakugo-scam.mjs';
import { buildDragonTaxShowcase } from './dragon-tax.mjs';
import { buildMemoryClinicShowcase } from './memory-clinic.mjs';
import { buildOrbitalCheckShowcase } from './orbital-check.mjs';
import { buildDawnBakeryShowcase } from './dawn-bakery.mjs';
import { buildRedBootsShowcase } from './red-boots.mjs';
import { buildSunsetStationShowcase } from './sunset-station.mjs';
import { buildVermilionProofShowcase } from './vermilion-proof.mjs';
import { buildPixelHarborShowcase } from './pixel-harbor.mjs';

export const SHOWCASE_VERSION = '2026-12-26-art-craft-9works-v7';

export function createShowcaseProjects() {
  const now = '2026-12-23T00:00:00.000Z';
  const v7Now = '2026-12-26T00:00:00.000Z';
  return [
    buildRakugoScamShowcase(now),
    buildDragonTaxShowcase(now),
    buildMemoryClinicShowcase(now),
    buildOrbitalCheckShowcase(now),
    buildDawnBakeryShowcase(now),
    buildRedBootsShowcase(now),
    buildSunsetStationShowcase(v7Now),
    buildVermilionProofShowcase(v7Now),
    buildPixelHarborShowcase(v7Now),
  ].map((p) => ({ ...p, showcaseVersion: SHOWCASE_VERSION }));
}
