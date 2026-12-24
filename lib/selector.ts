import type { FishId, KitRole, Product, TraitId, WaterId } from '@/lib/types';
import { ACTION_LABELS, FISH_LABELS, WATER_LABELS } from './format';
import { products } from './products';

export type SelectorMethod = 'spinning' | 'feeder' | 'float';

export interface SelectorAnswers {
  method: SelectorMethod;
  fish: FishId;
  water: WaterId;
  budget: number;
  priority: TraitId;
}

export const DEFAULT_SELECTOR_ANSWERS: SelectorAnswers = {
  method: 'spinning',
  fish: 'pike',
  water: 'river',
  budget: 45000,
  priority: 'universal',
};

export const SELECTOR_BUDGETS = [
  { value: 30000, label: 'до 30 000 ₽', note: 'Базовый рабочий комплект' },
  { value: 45000, label: 'до 45 000 ₽', note: 'Оптимальный баланс' },
  { value: 70000, label: 'до 70 000 ₽', note: 'Запас под сложные условия' },
  { value: 100000, label: 'до 100 000 ₽', note: 'Максимальная свобода выбора' },
];

export const SELECTOR_METHODS: Array<{
  id: SelectorMethod;
  label: string;
  description: string;
  image: string;
  fish: FishId[];
}> = [
  {
    id: 'spinning',
    label: 'Спиннинг',
    description: 'Джиг, воблеры и железо — активный поиск хищника',
    image: '/images/editorial/method-spinning.jpg',
    fish: ['pike', 'perch', 'zander', 'trout'],
  },
  {
    id: 'feeder',
    label: 'Фидер',
    description: 'Кормушка, точный заброс и ожидание на вершинке',
    image: '/images/editorial/method-feeder.jpg',
    fish: ['bream', 'carp', 'crucian', 'roach'],
  },
  {
    id: 'float',
    label: 'Поплавок',
    description: 'Мах, болонка и матч — тонкая игра с огрузкой',
    image: '/images/editorial/method-float.jpg',
    fish: ['roach', 'crucian', 'bream', 'trout'],
  },
];

export const SELECTOR_FISH: Record<SelectorMethod, FishId[]> = {
  spinning: ['pike', 'perch', 'zander', 'trout'],
  feeder: ['bream', 'carp', 'crucian', 'roach'],
  float: ['roach', 'crucian', 'bream', 'trout'],
};

export const SELECTOR_WATERS: Array<{ id: WaterId; label: string; note: string }> = [
  { id: 'river', label: 'Река', note: 'Течение, бровки, перекаты' },
  { id: 'lake', label: 'Озеро', note: 'Спокойная вода и травяные окна' },
  { id: 'reservoir', label: 'Водохранилище', note: 'Большая вода и дальние горизонты' },
  { id: 'pond', label: 'Пруд', note: 'Компактная акватория и тёплая вода' },
];

export const SELECTOR_PRIORITIES: Array<{ id: TraitId; label: string; description: string }> = [
  { id: 'universal', label: 'Универсальность', description: 'Одна снасть под разные приманки и условия' },
  { id: 'sensitivity', label: 'Чувствительность', description: 'Читать дно и самую осторожную поклёвку' },
  { id: 'power', label: 'Сила', description: 'Вываживание в траве, коряжнике и на течении' },
  { id: 'distance', label: 'Дальность', description: 'Достать до дальней бровки или точки' },
  { id: 'light', label: 'Лёгкость', description: 'Минимум усталости при частых забросах' },
];

export interface KitItem {
  product: Product;
  role: KitRole;
  qty: number;
}

export interface Kit {
  id: string;
  title: string;
  subtitle: string;
  items: KitItem[];
  total: number;
  budget: number;
  score: number;
  match: number;
  reasons: string[];
}

export const ROLE_LABELS: Record<KitRole, string> = {
  rod: 'Удилище',
  reel: 'Катушка',
  line: 'Шнур / леска',
  lure: 'Приманка',
  tackle: 'Оснастка',
  accessory: 'Аксессуар',
};

const ROLE_ORDER: Record<KitRole, number> = {
  rod: 0,
  reel: 1,
  line: 2,
  lure: 3,
  tackle: 4,
  accessory: 5,
};

function metaScore(product: Product, answers: SelectorAnswers): number {
  let score = 0;
  const meta = product.selector;
  if (meta) {
    score += meta.fish.includes(answers.fish) ? 6 : -3;
    if (meta.waters && meta.waters.length > 0) score += meta.waters.includes(answers.water) ? 3.5 : -1.2;
  }
  if (product.purpose.includes(answers.method)) score += 2.5;
  return score;
}

function priorityScore(product: Product, role: KitRole, answers: SelectorAnswers): number {
  const f = product.facets;
  const p = answers.priority;
  let s = 0;
  if (role === 'rod') {
    const action = String(f.action ?? '');
    const weight = Number(f.weight_g ?? 0);
    const test = Number(f.test_g ?? 0);
    const length = Number(f.length_m ?? 0);
    if (p === 'sensitivity') s += (action === 'extra-fast' ? 3 : action === 'fast' ? 2.2 : 0.5) + (weight < 125 ? 1.4 : 0);
    if (p === 'power') s += (test >= 36 ? 3 : test >= 26 ? 1.8 : 0.3) + (action === 'extra-fast' ? 1.2 : 0);
    if (p === 'distance') s += (length >= 3.8 ? 3 : length >= 2.4 ? 2 : 0.8) + (answers.method === 'spinning' ? 0.8 : 0);
    if (p === 'light') s += (weight <= 120 ? 3 : weight <= 190 ? 1.8 : 0.4);
    if (p === 'universal') s += (test >= 14 && test <= 30 ? 2.2 : test > 30 ? 1.2 : 1.6) + (product.badges?.includes('editor') ? 0.8 : 0);
  }
  if (role === 'reel') {
    const drag = Number(f.drag_kg ?? 0);
    const weight = Number(f.weight_g ?? 0);
    const ratio = Number(f.gear_ratio ?? 0);
    const size = Number(f.size ?? 0);
    if (p === 'sensitivity') s += (weight <= 200 ? 2 : 0.6) + (ratio >= 5 ? 0.8 : 0);
    if (p === 'power') s += drag >= 8 ? 3 : drag >= 6 ? 1.4 : 0.4;
    if (p === 'distance') s += (size >= 4000 ? 2.4 : 1.2) + (Number(f.spool === 'deep' ? 1 : f.spool === 'medium' ? 0.7 : 0.2));
    if (p === 'light') s += weight <= 190 ? 3 : weight <= 250 ? 1.4 : 0.2;
    if (p === 'universal') s += (size === 2500 || size === 4000 || size === 5000 ? 1.6 : 1) + (product.badges?.includes('editor') ? 0.8 : 0);
  }
  if (role === 'line') {
    const diameter = Number(f.diameter_mm ?? 0);
    const strength = Number(f.strength_kg ?? 0);
    const length = Number(f.length_m ?? 0);
    if (p === 'sensitivity') s += (f.lineKind === 'braid' ? 2.8 : f.lineKind === 'fluoro' ? 0.8 : 0.4) + (diameter <= 0.165 ? 1.2 : 0);
    if (p === 'power') s += strength >= 8 ? 2.8 : strength >= 6 ? 1.6 : 0.5;
    if (p === 'distance') s += (length >= 150 ? 2 : 1) + (diameter <= 0.17 ? 1.4 : 0.4);
    if (p === 'light') s += (diameter <= 0.165 ? 2 : 0.8) + (weightSafe(f) ? 0.6 : 0);
    if (p === 'universal') s += f.lineKind === 'braid' ? 1.8 : 0.9;
  }
  if (role === 'lure') {
    const weight = Number(f.weight_g ?? 0);
    const depth = Number(f.depth_m ?? 0);
    if (p === 'sensitivity') s += (f.lureKind === 'soft' ? 2.2 : 0.8) + (depth <= 1 ? 0.4 : 0);
    if (p === 'power') s += (weight >= 12 ? 2.4 : 0.6) + (f.length_mm && Number(f.length_mm) >= 90 ? 0.8 : 0);
    if (p === 'distance') s += (weight >= 12 ? 2.2 : 0.5) + (depth >= 2 ? 0.8 : 0);
    if (p === 'light') s += weight <= 9 ? 2.4 : 0.5;
    if (p === 'universal') s += (weight >= 9 && weight <= 18 ? 1.6 : 0.7) + (product.badges?.includes('new') ? 0.5 : 0);
  }
  return s;
}

function weightSafe(facets: Product['facets']): boolean {
  const weight = Number(facets.weight_g ?? 0);
  return weight > 0 && weight < 200;
}

function tackleScore(product: Product, answers: SelectorAnswers, lure?: Product): number {
  const kind = String(product.facets.tackleKind ?? '');
  let s = metaScore(product, answers) * 0.55;
  if (answers.method === 'feeder') {
    if (kind === 'feeders') {
      const methodPref = answers.water === 'pond' || answers.water === 'lake' ? 'method' : 'cage';
      const isMethod = product.slug.includes('method');
      s += (methodPref === 'method') === isMethod ? 4 : 2.4;
    }
    if (kind === 'rigs') s += 2.6;
    if (kind === 'accessories') s += 0.9;
  }
  if (answers.method === 'float') {
    if (kind === 'floats') s += Number(product.facets.weight_g ?? 2) >= 2 && answers.water !== 'pond' ? 4 : 3.2;
    if (kind === 'sinkers') s += 2.8;
    if (kind === 'hooks') s += 2.6;
    if (kind === 'rigs') s += 2.4;
  }
  if (answers.method === 'spinning') {
    const soft = lure?.type === 'soft-lure';
    if (kind === 'jigheads') s += soft ? 3.8 : 0.8;
    if (kind === 'hooks') s += soft ? 2.6 : 1;
    if (kind === 'leaders') s += soft ? 1.8 : 3.4;
  }
  if (answers.priority === 'sensitivity' && kind === 'jigheads') s += 0.4;
  if (answers.priority === 'power' && kind === 'leaders') s += 0.9;
  return s;
}

function uniqueBySlug(list: Product[]): Product[] {
  const seen = new Set<string>();
  return list.filter((p) => {
    if (seen.has(p.slug)) return false;
    seen.add(p.slug);
    return true;
  });
}

function productBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

function collectFromCompat(productsList: Product[], family: Product['family']): Product[] {
  const slugs = productsList.flatMap((p) => p.compatibility);
  return uniqueBySlug(slugs.map(productBySlug).filter((p): p is Product => p !== undefined && p.family === family));
}

interface RawCombo {
  rod: Product;
  reel: Product;
  line: Product;
  lure?: Product;
  tackles: Product[];
  roles: KitRole[];
  total: number;
  score: number;
}

export function buildKits(answers: SelectorAnswers): Kit[] {
  const { method, budget } = answers;
  const rods = products
    .filter((p) => p.family === 'rods' && p.purpose.includes(method))
    .map((p) => ({ p, s: metaScore(p, answers) + priorityScore(p, 'rod', answers) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, 4);

  const raw: RawCombo[] = [];

  for (const { p: rod, s: rodScore } of rods) {
    const allReels = products.filter((p) => p.family === 'reels');
    const compatReels = uniqueBySlug(
      rod.compatibility.map(productBySlug).filter((p): p is Product => p !== undefined && p.family === 'reels'),
    );
    const reelPool = (compatReels.length > 0 ? compatReels : allReels)
      .map((p) => ({ p, s: metaScore(p, answers) + priorityScore(p, 'reel', answers) + (compatReels.includes(p) ? 2 : 0) }))
      .sort((a, b) => b.s - a.s)
      .slice(0, 2);

    for (const { p: reel, s: reelScore } of reelPool) {
      const linePoolAll = uniqueBySlug([
        ...collectFromCompat([rod], 'lines'),
        ...collectFromCompat([reel], 'lines'),
      ]);
      const linePool = linePoolAll
        .map((p) => ({ p, s: metaScore(p, answers) + priorityScore(p, 'line', answers) + (rod.compatibility.includes(p.slug) ? 1.2 : 0) }))
        .sort((a, b) => b.s - a.s)
        .slice(0, 3);

      for (const { p: line, s: lineScore } of linePool) {
        const lurePool: Array<{ p: Product; s: number } | undefined> = [];
        if (method === 'spinning') {
          const lures = collectFromCompat([rod], 'lures')
            .filter((l) => l.compatibility.includes(rod.slug) || rod.compatibility.includes(l.slug))
            .map((p) => {
              const w = Number(p.facets.weight_g ?? 0);
              const minT = Number(rod.facets.test_min_g ?? 0);
              const maxT = Number(rod.facets.test_g ?? 999);
              const fits = w >= minT && w <= maxT;
              return {
                p,
                s: metaScore(p, answers) + priorityScore(p, 'lure', answers) + (fits ? 2.4 : -4) + (reel.compatibility.includes(p.slug) ? 0.6 : 0),
              };
            })
            .sort((a, b) => b.s - a.s)
            .slice(0, 3);
          lurePool.push(...lures);
        } else {
          lurePool.push(undefined);
        }

        for (const lureEntry of lurePool) {
          const lure = lureEntry?.p;
          const lureScore = lureEntry?.s ?? 0;
          const tackleCandidates = uniqueBySlug([
            ...rod.accessories.map(productBySlug).filter((p): p is Product => p !== undefined && p.family === 'tackle'),
            ...collectFromCompat([rod, reel], 'tackle'),
          ]);
          const scoredTackle = tackleCandidates
            .map((p) => ({ p, s: tackleScore(p, answers, lure) }))
            .sort((a, b) => b.s - a.s)
            .slice(0, 5);

          // All subsets of up to 3 different-kind tackle items.
          const subsets: Array<{ items: Array<{ p: Product; s: number }> }> = [{ items: [] }];
          const n = scoredTackle.length;
          for (let mask = 1; mask < 1 << n; mask++) {
            const items: Array<{ p: Product; s: number }> = [];
            const kinds = new Set<string>();
            let valid = true;
            for (let i = 0; i < n; i++) {
              if (mask & (1 << i)) {
                const kind = String(scoredTackle[i].p.facets.tackleKind ?? '');
                if (kinds.has(kind)) {
                  valid = false;
                  break;
                }
                kinds.add(kind);
                items.push(scoredTackle[i]);
              }
            }
            if (valid && items.length <= 3) subsets.push({ items });
          }

          for (const subset of subsets) {
            const total =
              rod.price +
              reel.price +
              line.price +
              (lure?.price ?? 0) +
              subset.items.reduce((sum, t) => sum + t.p.price, 0);
            if (total > budget) continue;
            const tacklePart = subset.items.reduce((sum, t) => sum + t.s, 0);
            const supplementKinds = subset.items.filter((t) => t.p.facets.tackleKind === 'accessories').length;
            const score =
              rodScore +
              reelScore +
              lineScore +
              lureScore +
              tacklePart +
              (total / budget) * 6.5 -
              supplementKinds * 1.6;
            const roles: KitRole[] = ['rod', 'reel', 'line'];
            if (lure) roles.push('lure');
            for (const t of subset.items) {
              roles.push(t.p.facets.tackleKind === 'accessories' ? 'accessory' : 'tackle');
            }
            raw.push({ rod, reel, line, lure, tackles: subset.items.map((t) => t.p), roles, total, score });
          }
        }
      }
    }
  }

  raw.sort((a, b) => b.score - a.score || b.total - a.total || a.rod.slug.localeCompare(b.rod.slug));

  // Pick diverse top 3: prefer distinct rods if possible, otherwise distinct reel.
  const picked: RawCombo[] = [];
  const seenSigs = new Set<string>();
  const sig = (c: RawCombo) => [c.rod.slug, c.reel.slug, c.line.slug, c.lure?.slug ?? '-', ...c.tackles.map((t) => t.slug).sort()].join('|');
  for (const combo of raw) {
    const s = sig(combo);
    if (seenSigs.has(s)) continue;
    seenSigs.add(s);
    picked.push(combo);
    if (picked.length >= 3) break;
  }

  if (picked.length === 0) return [];
  const scores = picked.map((p) => p.score);
  const maxScore = Math.max(...scores);
  const minScore = Math.min(...scores);

  return picked.map((combo, index) => {
    const coreItems: KitItem[] = [
      { product: combo.rod, role: 'rod', qty: 1 },
      { product: combo.reel, role: 'reel', qty: 1 },
      { product: combo.line, role: 'line', qty: 1 },
    ];
    if (combo.lure) coreItems.push({ product: combo.lure, role: 'lure', qty: 1 });
    for (const p of combo.tackles) {
      const role: KitRole = p.facets.tackleKind === 'accessories' ? 'accessory' : 'tackle';
      coreItems.push({ product: p, role, qty: 1 });
    }
    const items: KitItem[] = coreItems.sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role]);

    const match = Math.round(84 + (12 * (combo.score - minScore)) / (maxScore - minScore || 1));
    const rodTest = `${combo.rod.facets.test_min_g ?? 0}–${combo.rod.facets.test_g ?? 0} г`;
    const reasons = [
      `Удилище ${combo.rod.name}: тест ${rodTest}, строй ${ACTION_LABELS[String(combo.rod.facets.action)] ?? '—'}.`,
      `Катушка ${combo.reel.name}: фрикцион ${combo.reel.facets.drag_kg} кг, вес ${combo.reel.facets.weight_g} г.`,
      combo.lure
        ? `Приманка ${combo.lure.name} весом ${combo.lure.facets.weight_g} г попадает в тест удилища.`
        : 'Оснастка подобрана под условия ловли и тип водоёма.',
    ];

    return {
      id: `${answers.method}-${combo.rod.slug}-${combo.reel.slug}-${index + 1}`,
      title: `Комплект на базе ${combo.rod.name}`,
      subtitle: `${ROLE_LABELS.rod}: ${combo.rod.typeLabel.toLowerCase()} · ${FISH_LABELS[answers.fish].toLowerCase()} · ${WATER_LABELS[answers.water].toLowerCase()}`,
      items,
      total: combo.total,
      budget,
      score: Math.round(combo.score * 10) / 10,
      match,
      reasons,
    };
  });
}
