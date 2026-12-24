import type { Product } from '@/lib/types';
import { formatDecimal } from './format';
import { getProduct, products } from './products';

export type ConfigRole = 'rod' | 'reel' | 'line' | 'lure';

export interface ConfigSelection {
  rod: string;
  reel: string;
  line: string;
  lure: string;
}

export interface ConfigCheck {
  id: string;
  label: string;
  status: 'ok' | 'warn' | 'bad';
  detail: string;
}

export interface ConfigResult {
  items: Array<{ role: ConfigRole; product: Product }>;
  total: number;
  checks: ConfigCheck[];
  balance: number;
  verdict: string;
}

export const CONFIG_ROLE_LABELS: Record<ConfigRole, string> = {
  rod: 'Удилище',
  reel: 'Катушка',
  line: 'Шнур или леска',
  lure: 'Приманка',
};

export const CONFIG_ROLES: ConfigRole[] = ['rod', 'reel', 'line', 'lure'];

export const DEFAULT_CONFIG: ConfigSelection = {
  rod: 'vector-s802mh',
  reel: 'helix-4000',
  line: 'braid-x8-10',
  lure: 'shad-pulse-90sp',
};

export function getConfigOptions(role: ConfigRole): Product[] {
  if (role === 'rod') {
    return products.filter((p) => p.type === 'spinning-rod');
  }
  if (role === 'reel') {
    return products.filter((p) => p.type === 'spinning-reel' || p.type === 'baitcaster-reel');
  }
  if (role === 'line') {
    return products.filter((p) => p.family === 'lines');
  }
  return products.filter((p) => p.family === 'lures');
}

function requireConfigProduct(slug: string): Product {
  return getProduct(slug) ?? getConfigOptions('rod')[0];
}

export function buildConfiguration(selection: ConfigSelection): ConfigResult {
  const rod = requireConfigProduct(selection.rod);
  const reel = requireConfigProduct(selection.reel);
  const line = requireConfigProduct(selection.line);
  const lure = requireConfigProduct(selection.lure);
  const checks: ConfigCheck[] = [];

  const testMin = Number(rod.facets.test_min_g ?? 0);
  const testMax = Number(rod.facets.test_g ?? 0);
  const lureWeight = Number(lure.facets.weight_g ?? 0);

  // 1. Rod + reel
  const rodReelListed = rod.compatibility.includes(reel.slug);
  if (rodReelListed) {
    checks.push({
      id: 'rod-reel',
      label: 'Удилище + катушка',
      status: 'ok',
      detail: `${reel.name} входит в список рекомендованных катушек для ${rod.name}.`,
    });
  } else if (reel.type === 'feeder-reel') {
    checks.push({
      id: 'rod-reel',
      label: 'Удилище + катушка',
      status: 'bad',
      detail: 'Фидерная катушка 5000 не сбалансирует спиннинговое удилище: она тяжелее и рассчитана на силовой заброс кормушек.',
    });
  } else if (reel.type === 'baitcaster-reel') {
    checks.push({
      id: 'rod-reel',
      label: 'Удилище + катушка',
      status: 'bad',
      detail: 'Мультипликатор не входит в список совместимых катушек для этой модели удилища.',
    });
  } else {
    checks.push({
      id: 'rod-reel',
      label: 'Удилище + катушка',
      status: 'warn',
      detail: `${reel.name} не указана в рекомендациях к ${rod.name}. Проверьте баланс снасти в руке перед покупкой.`,
    });
  }

  // 2. Reel size balance
  if (reel.type === 'spinning-reel') {
    if (testMax <= 16 && Number(reel.facets.size) >= 4000) {
      checks.push({
        id: 'reel-size',
        label: 'Баланс размера катушки',
        status: 'warn',
        detail: `Катушка ${reel.facets.size} тяжелее, чем нужно для теста до ${testMax} г. Она утяжелит снасть и сместит баланс к комлю.`,
      });
    } else if (testMax >= 36 && Number(reel.facets.size) < 4000) {
      checks.push({
        id: 'reel-size',
        label: 'Баланс размера катушки',
        status: 'warn',
        detail: `Для теста до ${testMax} г катушки 2500 может не хватить по тяге и объёму шпули. Рекомендуем размер 4000.`,
      });
    } else if (testMax >= 26 && Number(reel.facets.size) <= 2500) {
      checks.push({
        id: 'reel-size',
        label: 'Баланс размера катушки',
        status: 'warn',
        detail: 'Катушка 2500 подойдёт для приманок в нижней части теста, но на верхней границе ей не хватит тяги.',
      });
    } else {
      checks.push({
        id: 'reel-size',
        label: 'Баланс размера катушки',
        status: 'ok',
        detail: `${reel.name} по размеру и весу соответствует тесту удилища до ${testMax} г.`,
      });
    }
  } else if (reel.type === 'baitcaster-reel' && rodReelListed) {
    checks.push({
      id: 'reel-size',
      label: 'Баланс размера катушки',
      status: 'ok',
      detail: 'Мультипликатор 100-го размера — под тяжёлые приманки и силовую проводку.',
    });
  }

  // 3. Line compatibility
  const lineListed = rod.compatibility.includes(line.slug) || reel.compatibility.includes(line.slug);
  if (line.type === 'fluoro') {
    checks.push({
      id: 'line-type',
      label: 'Шнур / леска',
      status: 'bad',
      detail: 'Флюорокарбон не используют как основную леску для спиннинга: он жёсткий, быстро тонет и не подходит для дальних забросов. Применяйте его только для поводков.',
    });
  } else if (line.type === 'mono') {
    checks.push({
      id: 'line-type',
      label: 'Шнур / леска',
      status: 'warn',
      detail: 'Монолеска растягивается и снижает чувствительность на джиге. Для спиннинга лучше плетёный шнур, а монолеску оставьте для поплавочной ловли.',
    });
  } else if (testMax <= 16 && Number(line.facets.diameter_mm) > 0.155) {
    checks.push({
      id: 'line-type',
      label: 'Шнур / леска',
      status: 'warn',
      detail: `Шнур ${line.name} слишком массивен для теста до ${testMax} г: пострадают дальность и чувствительность на лёгких приманках.`,
    });
  } else if (testMax >= 36 && Number(line.facets.diameter_mm) < 0.16) {
    checks.push({
      id: 'line-type',
      label: 'Шнур / леска',
      status: 'warn',
      detail: `Шнур ${line.name} тонковат для теста до ${testMax} г. Для силового джига и крупных воблеров возьмите #1.5–#2.0.`,
    });
  } else if (!lineListed) {
    checks.push({
      id: 'line-type',
      label: 'Шнур / леска',
      status: 'warn',
      detail: `${line.name} не указан в рекомендациях к снасти. Проверьте разрывную нагрузку относительно фрикциона.`,
    });
  } else {
    checks.push({
      id: 'line-type',
      label: 'Шнур / леска',
      status: 'ok',
      detail: `${line.name} подходит по типу и диаметру к снасти с тестом до ${testMax} г.`,
    });
  }

  // 4. Lure weight vs rod test
  if (lureWeight >= testMin && lureWeight <= testMax) {
    checks.push({
      id: 'lure-weight',
      label: 'Приманка и тест удилища',
      status: 'ok',
      detail: `${lure.name} весит ${formatDecimal(lureWeight, 0)} г — это в пределах теста ${testMin}–${testMax} г.`,
    });
  } else if (lureWeight > testMax) {
    checks.push({
      id: 'lure-weight',
      label: 'Приманка и тест удилища',
      status: 'bad',
      detail: `${lure.name} тяжелее верхней границы теста на ${formatDecimal(lureWeight - testMax, 0)} г. Перегрузка бланка грозит поломкой на забросе.`,
    });
  } else {
    checks.push({
      id: 'lure-weight',
      label: 'Приманка и тест удилища',
      status: 'warn',
      detail: `${lure.name} легче нижней границы теста на ${formatDecimal(testMin - lureWeight, 0)} г. Заброс будет нестабильным, а вершина недогружена.`,
    });
  }

  // 5. Lure + line guidance
  if (line.type === 'braid' && lure.type === 'wobbler') {
    checks.push({
      id: 'lure-line',
      label: 'Поводок для приманки',
      status: 'ok',
      detail: 'Для воблера на плетёном шнуре добавьте флюорокарбоновый поводок 0,30–0,40 мм — он не изменит игру приманки.',
    });
  } else if (line.type === 'braid' && lure.type === 'soft-lure') {
    checks.push({
      id: 'lure-line',
      label: 'Поводок для приманки',
      status: 'ok',
      detail: 'Силикон на плетёнке даёт максимальную чувствительность. Для защиты от щучьих зубов используйте поводок.',
    });
  } else {
    checks.push({
      id: 'lure-line',
      label: 'Поводок для приманки',
      status: 'ok',
      detail: 'Комбинация приманки и основной лески допустима. Проверьте поводок под условия водоёма.',
    });
  }

  const penalty = checks.reduce((sum, c) => sum + (c.status === 'bad' ? 28 : c.status === 'warn' ? 12 : 0), 0);
  const balance = Math.max(0, Math.min(100, 100 - penalty));
  const verdict =
    balance >= 88
      ? 'Сбалансированная снасть — можно на воду'
      : balance >= 62
        ? 'Рабочая комбинация, но есть замечания'
        : 'Есть несовместимые элементы — исправьте конфигурацию';

  return {
    items: [
      { role: 'rod', product: rod },
      { role: 'reel', product: reel },
      { role: 'line', product: line },
      { role: 'lure', product: lure },
    ],
    total: rod.price + reel.price + line.price + lure.price,
    checks,
    balance,
    verdict,
  };
}

/**
 * Deterministic "auto-fix": keeps the current rod and picks the reel, line and lure
 * that score the highest compatibility balance (ties go to the cheaper set).
 */
export function getBalancedSelection(rodSlug?: string): ConfigSelection {
  const rods = getConfigOptions('rod');
  const rod = rods.find((r) => r.slug === rodSlug) ?? rods.find((r) => r.slug === 'vector-s802mh') ?? rods[0];
  const reels = getConfigOptions('reel');
  const lines = getConfigOptions('line').filter((l) => l.type !== 'fluoro');
  const lures = getConfigOptions('lure');

  let best: { selection: ConfigSelection; balance: number; total: number } | null = null;
  for (const reel of reels) {
    for (const line of lines) {
      for (const lure of lures) {
        const selection: ConfigSelection = { rod: rod.slug, reel: reel.slug, line: line.slug, lure: lure.slug };
        const result = buildConfiguration(selection);
        if (
          !best ||
          result.balance > best.balance ||
          (result.balance === best.balance && result.total < best.total)
        ) {
          best = { selection, balance: result.balance, total: result.total };
        }
      }
    }
  }

  return best?.selection ?? { rod: rod.slug, reel: reels[0].slug, line: lines[0].slug, lure: lures[0].slug };
}
