export type Round = 1 | 2 | 3;
export type Side = 'attack' | 'defense' | 'resistance' | 'occupier';

interface Weapon {
  label: string;
  power: readonly number[];
  round: readonly (number | null)[];
}

const infantry = [1.5, 0.8, 0.5] as const;
const armor = [null, 1.1, 0.9] as const;
const aviation = [null, null, 1] as const;
const missile = [0.6, 2 / 3, 1] as const;

export const weapons = {
  hands: { label: 'Bare hands', power: [1], round: [1, 1, 1] },
  weapon: { label: 'Weapons', power: [1.2, 1.4, 1.6, 1.8, 2, 2.5], round: infantry },
  tank: { label: 'Tanks', power: [1.8, 2.2, 2.5, 2.8, 3, 3.5], round: armor },
  aircraft: { label: 'Aircraft', power: [2.7, 2.9, 3.3, 3.6, 4, 4.5], round: aviation },
  mortar: { label: 'Mortars', power: [5], round: [null, 1, 1] },
  ak47: { label: 'AK47', power: [4], round: infantry },
  panzer: { label: 'Panzers', power: [6], round: armor },
  falcon: { label: 'Falcons', power: [8], round: aviation },
  icbm: { label: 'ICBM', power: [6], round: missile },
  abm: { label: 'ABM', power: [6], round: missile }
};

export type WeaponId = keyof typeof weapons;

export interface Player {
  xp: number | null;
  level: number | null;
  strength: number | null;
  rank: number | null;
}

export const examplePlayer: Player = { xp: 1000000, level: 223, strength: 30000, rank: 60 };

export interface Battle {
  round: Round;
  weapon: WeaponId;
  quality: number;
  hits: number;
  booster: number;
  warriorPack: boolean;
  rocket: boolean;
  equipment: number | null;
  side: Side;
  enemy: boolean;
  unit: number;
  regions: number;
  epic: boolean;
  domination: boolean;
  alliance: boolean;
  sniper: number | null;
  artillery: boolean;
  penalty: number | null;
  defenseDown: boolean;
  survivor: boolean;
  stress: number | null;
  resistancePack: boolean;
}

export const defaultBattle: Battle = {
  round: 3, weapon: 'aircraft', quality: 5, hits: 10, booster: 0,
  warriorPack: false, rocket: false, equipment: 0, side: 'attack',
  enemy: false, unit: 0, regions: 0, epic: false, domination: false,
  alliance: false, sniper: 0, artillery: false, penalty: 0, defenseDown: false,
  survivor: false, stress: 0, resistancePack: false
};

function isWhole(value: number | null): value is number {
  return value != null && Number.isSafeInteger(value);
}

export function estimateXpFromLevel(level: number): number {
  if (level <= 1) return 0;
  if (level <= 25) return Math.floor(((level - 1) / 24) * 9999);
  return 10000 + (level - 25) * 5000;
}

export function estimateLevelFromXp(xp: number): number {
  if (xp < 10000) return Math.floor((xp / 9999) * 24) + 1;
  return Math.floor((xp - 10000) / 5000) + 25;
}

export function playerError({ xp, strength, rank, level }: Player): string {
  const xpKnown = isWhole(xp) && xp >= 0;
  const levelKnown = isWhole(level) && level >= 1;
  if (!xpKnown && !levelKnown) return 'Enter total XP, or enter your level if XP is unknown.';
  if (xpKnown && xp < 10000 && !levelKnown) return 'Enter your profile level for XP below 10,000.';
  if (strength == null || !Number.isFinite(strength) || strength < 0) return 'Enter a strength of 0 or more.';
  if (rank == null || !Number.isInteger(rank) || rank < 1 || rank > 96) return 'Choose a whole military rank from 1 to 96.';
  return '';
}

export function battleError(b: Battle): string {
  if ((b.equipment ?? 0) < 0) return 'Enter a positive equipment bonus or zero.';
  if ((b.sniper ?? 0) < 0) return 'Enter positive Sniper damage or zero.';
  if ((b.penalty ?? 0) < 0 || (b.penalty ?? 0) > 100) return 'Enter a damage penalty between 0% and 100%.';
  if (b.side === 'resistance' && (!Number.isSafeInteger(b.stress ?? 0) || (b.stress ?? 0) < 0)) return 'Enter stress points as a whole number of 0 or more.';
  return '';
}

// Discard floating-point noise before rounding exact integer hits upwards.
function clean(value: number): number {
  return Number(value.toPrecision(15));
}

export function calculateDamage(player: Player, b: Battle) {
  const weapon: Weapon = weapons[b.weapon];
  const roundFactor = weapon.round[b.round - 1];
  if (roundFactor == null || playerError(player) || battleError(b)) return null;

  const xpKnown = isWhole(player.xp) && player.xp >= 0;
  const xp = xpKnown ? player.xp! : estimateXpFromLevel(player.level!);
  const xpPart = xp < 10000 ? player.level! * 5 : 125 + 5 * Math.floor(xp / 5000);
  const rankFactor = 1 + player.rank! * 0.05;
  const playerBase = (xpPart + player.strength!) * rankFactor;
  const weaponFactor = weapon.power.length === 1 ? weapon.power[0] : weapon.power[b.quality - 1];
  const boosterFactor = (100 + b.booster + (b.warriorPack ? 20 : 0)) / 100;
  const additive = b.unit + (b.enemy ? 10 : 0) + (b.epic ? 15 : 0)
    + (b.side === 'attack' ? 2 * Math.min(6, b.regions) : 0)
    + (b.round === 3 && b.domination ? 3 : 0);
  const modifiersFactor = 1 + additive / 100;
  const catchUp = 9.3 * Math.max(0, Math.min(1, (30000000 - xp) / 10000000));
  const catchUpFactor = 1 + catchUp / 100;
  const equipmentFactor = 1 + (b.equipment ?? 0) / 100;
  const rocket = b.rocket ? 40000000 : 0;
  const baseHit = Math.ceil(clean(playerBase * weaponFactor * boosterFactor * modifiersFactor
    * equipmentFactor * catchUpFactor + rocket));

  const resistance = b.side === 'resistance';
  const stress = b.stress ?? 0;
  const stressPercent = resistance && stress > 500 ? Math.min(10, Math.floor(stress / 500)) : 0;
  const afterAlliance = baseHit * (b.alliance ? 1.05 : 1);
  const afterAbilities = (afterAlliance + (b.sniper ?? 0)) * (b.artillery ? 1.05 : 1);
  const attacking = b.side === 'attack' || resistance;
  const hit = clean(afterAbilities * roundFactor * (1 - (b.penalty ?? 0) / 100)
    * (attacking && b.defenseDown ? 1.03 : 1) * (resistance && b.survivor ? 1.1 : 1)
    * (1 + stressPercent / 100) * (resistance && b.resistancePack ? 1.2 : 1));

  return { xpPart, rankFactor, playerBase, weaponFactor, boosterFactor, additive, modifiersFactor,
    equipmentFactor, catchUp, catchUpFactor, rocket, baseHit, roundFactor, stressPercent,
    hit, click: Math.ceil(clean(hit * b.hits)) };
}

export function inventoryHits(pool: number | null, bars: number | null, adrenaline: readonly (number | null)[]): number | null {
  if (pool == null || !Number.isInteger(pool) || pool < 3000 || pool > 4200) return null;
  if ([bars, ...adrenaline].some(count => !Number.isSafeInteger(count ?? 0) || (count ?? 0) < 0)) return null;
  const fifths = adrenaline.reduce<number>((total, count, index) => total + (count ?? 0) * (index + 1), 0);
  return (bars ?? 0) * 10 + Math.floor(pool * fifths / 50);
}
