/**
 * Utilitário para cálculo de pontos de vida baseado em classe, raça e subclasse
 */

export interface HitPointsInfo {
  hitDice: number;
  racialBonus: number;
  subclassBonus: number;
  totalBonus: number;
  displayText: string;
}

export function calculateHitPoints(
  className: string,
  raceName: string,
  subclassName: string,
  classData?: { dado_vida: number },
  raceData?: { bonus_pv_por_nivel_racial: number }
): HitPointsInfo {
  const defaultHitDice = 8;
  const hitDice = classData?.dado_vida || defaultHitDice;
  
  const defaultRacialBonus = 0;
  const racialBonus = raceData?.bonus_pv_por_nivel_racial || defaultRacialBonus;
  
  const subclassBonus = getSubclassHitPointsBonus(subclassName);
  
  const totalBonus = racialBonus + subclassBonus;
  
  const displayText = formatHitPointsDisplay(hitDice, racialBonus, subclassBonus);
  
  return {
    hitDice,
    racialBonus,
    subclassBonus,
    totalBonus,
    displayText
  };
}

function getSubclassHitPointsBonus(subclassName: string): number {
  if (subclassName.toLowerCase().includes('linhagem draconica') || 
      subclassName.toLowerCase().includes('draconica')) {
    return 1;
  }
  
  return 0;
}

function formatHitPointsDisplay(
  hitDice: number, 
  racialBonus: number, 
  subclassBonus: number
): string {
  let displayText = `D ${hitDice}`;
  
  const bonuses: string[] = [];
  
  if (racialBonus > 0) {
    bonuses.push(`bônus racial: +${racialBonus} por nível`);
  }
  
  if (subclassBonus > 0) {
    bonuses.push(`bônus de subclasse: +${subclassBonus} por nível`);
  }
  
  if (bonuses.length > 0) {
    displayText += ` (${bonuses.join(', ')})`;
  }
  
  return displayText;
}

export function calculateTotalHitPoints(
  level: number,
  constitutionModifier: number,
  hitPointsInfo: HitPointsInfo
): number {
  const firstLevelHP = hitPointsInfo.hitDice + constitutionModifier + hitPointsInfo.totalBonus;
  
  const averageRoll = Math.floor(hitPointsInfo.hitDice / 2) + 1;
  const subsequentLevelsHP = (level - 1) * (averageRoll + constitutionModifier + hitPointsInfo.totalBonus);
  
  return firstLevelHP + subsequentLevelsHP;
}


export function getAttributeModifier(attributeValue: number): number {
  return Math.floor((attributeValue - 10) / 2);
}
