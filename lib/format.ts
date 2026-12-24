export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

const nbsp = '\u00A0';

export function formatPrice(value: number): string {
  return `${Math.round(value).toLocaleString('ru-RU').replace(/\s/g, nbsp)}${nbsp}₽`;
}

export function formatNumber(value: number, maxFraction = 0): string {
  return value.toLocaleString('ru-RU', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxFraction,
  });
}

export function formatDecimal(value: number, digits = 1): string {
  return value.toLocaleString('ru-RU', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function plural(n: number, forms: [string, string, string]): string {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (last > 1 && last < 5) return forms[1];
  if (last === 1) return forms[0];
  return forms[2];
}

export function pluralize(n: number, one: string, few: string, many: string): string {
  return `${n}${nbsp}${plural(n, [one, few, many])}`;
}

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[«»"'`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export const ACTION_LABELS: Record<string, string> = {
  fast: 'Fast',
  'extra-fast': 'Extra-fast',
  medium: 'Medium',
  'medium-fast': 'Medium-fast',
};

export const ROD_KIND_LABELS: Record<string, string> = {
  spinning: 'Спиннинговое',
  feeder: 'Фидерное',
  'float-mach': 'Маховое',
  'float-bolo': 'Болонское',
  'float-match': 'Матчевое',
};

export const LURE_TYPE_LABELS: Record<string, string> = {
  shad: 'Воблер-шад',
  minnow: 'Воблер-минноу',
  crank: 'Воблер-крэнк',
  micro: 'Микровоблер',
  'soft-shad': 'Виброхвост',
  'soft-slug': 'Слаг',
  spoon: 'Колебалка',
  spinner: 'Вертушка',
};

export const REEL_KIND_LABELS: Record<string, string> = {
  spinning: 'Безынерционная',
  baitcaster: 'Мультипликатор',
  feeder: 'Фидерная',
  float: 'Поплавочная',
};

export const LINE_KIND_LABELS: Record<string, string> = {
  braid: 'Плетёный шнур',
  fluoro: 'Флюорокарбон',
  mono: 'Монолеска',
};

export const TACKLE_KIND_LABELS: Record<string, string> = {
  feeders: 'Кормушки',
  jigheads: 'Джиг-головки',
  hooks: 'Крючки',
  floats: 'Поплавки',
  rigs: 'Готовые оснастки',
  leaders: 'Поводки',
  sinkers: 'Грузила',
  accessories: 'Аксессуары',
};

export const PURPOSE_LABELS: Record<string, string> = {
  spinning: 'Спиннинг',
  feeder: 'Фидер',
  float: 'Поплавок',
  universal: 'Универсальное',
};

export const FISH_LABELS: Record<string, string> = {
  pike: 'Щука',
  perch: 'Окунь',
  zander: 'Судак',
  trout: 'Форель',
  bream: 'Лещ',
  carp: 'Карп',
  crucian: 'Карась',
  roach: 'Плотва',
};

export const WATER_LABELS: Record<string, string> = {
  river: 'Река',
  lake: 'Озеро',
  reservoir: 'Водохранилище',
  pond: 'Пруд',
};

export const PRIORITY_LABELS: Record<string, { label: string; description: string }> = {
  universal: { label: 'Универсальность', description: 'Одна снасть под разные условия и приманки' },
  sensitivity: { label: 'Чувствительность', description: 'Читать касание дна и самую осторожную поклёвку' },
  power: { label: 'Сила', description: 'Уверенно вываживать рыбу в крепких местах' },
  distance: { label: 'Дальность', description: 'Достать до дальней бровки или точки на течении' },
  light: { label: 'Лёгкость', description: 'Минимум усталости при частых забросах' },
};
