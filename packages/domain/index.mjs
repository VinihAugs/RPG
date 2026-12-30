export const raceIds = {
  human: "Humano",
  elf: "Elfo",
  dwarf: "Anão",
  halfling: "Halfling",
  dragonborn: "Draconato",
  gnome: "Gnomo",
  halfElf: "Meio-Elfo",
  halfOrc: "Meio-Orc",
  tiefling: "Tiefling",
};
export const classIds = {
  barbarian: "Bárbaro",
  bard: "Bardo",
  cleric: "Clérigo",
  druid: "Druida",
  fighter: "Guerreiro",
  monk: "Monge",
  paladin: "Paladino",
  ranger: "Patrulheiro",
  rogue: "Ladino",
  sorcerer: "Feiticeiro",
  warlock: "Bruxo",
  wizard: "Mago",
};
export const races = Object.values(raceIds);
export const classes = Object.values(classIds);
/** @param {number} value */
export const modifier = (value) => Math.floor((value - 10) / 2);
/** @param {string} type @param {{constitution:number,dexterity:number}} attributes */
export function combat(type, attributes) {
  const base = {
    Bárbaro: 12,
    Guerreiro: 10,
    Paladino: 10,
    Patrulheiro: 10,
    Feiticeiro: 6,
    Mago: 6,
  };
  return {
    maxHp:
      (Object.hasOwn(base, type) ? base[type] : 8) +
      modifier(attributes.constitution),
    armorClass: 10 + modifier(attributes.dexterity),
  };
}
export const dice = [4, 6, 8, 10, 12, 20, 100];
/** @param {number} sides @param {number} count @param {number} bonus @param {()=>number} random */
export function roll(sides, count = 1, bonus = 0, random = Math.random) {
  if (
    !dice.includes(sides) ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > 20 ||
    !Number.isInteger(bonus) ||
    Math.abs(bonus) > 100
  )
    throw RangeError();
  const rolls = Array.from(
    { length: count },
    () => 1 + Math.floor(random() * sides),
  );
  return { rolls, total: rolls.reduce((sum, n) => sum + n, bonus) };
}
