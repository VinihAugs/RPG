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

/**
 * Calcula informações de pontos de vida baseado na classe, raça e subclasse
 */
export function calculateHitPoints(
  className: string,
  raceName: string,
  subclassName: string,
  classData?: { dado_vida: number },
  raceData?: { bonus_pv_por_nivel_racial: number }
): HitPointsInfo {
  // Dado de vida padrão (fallback)
  const defaultHitDice = 8;
  const hitDice = classData?.dado_vida || defaultHitDice;
  
  // Bônus racial padrão (fallback)
  const defaultRacialBonus = 0;
  const racialBonus = raceData?.bonus_pv_por_nivel_racial || defaultRacialBonus;
  
  // Bônus de subclasse
  const subclassBonus = getSubclassHitPointsBonus(subclassName);
  
  // Total de bônus
  const totalBonus = racialBonus + subclassBonus;
  
  // Texto de exibição
  const displayText = formatHitPointsDisplay(hitDice, racialBonus, subclassBonus);
  
  return {
    hitDice,
    racialBonus,
    subclassBonus,
    totalBonus,
    displayText
  };
}

/**
 * Obtém bônus de pontos de vida por subclasse
 */
function getSubclassHitPointsBonus(subclassName: string): number {
  // Caso especial: Linhagem Draconica
  if (subclassName.toLowerCase().includes('linhagem draconica') || 
      subclassName.toLowerCase().includes('draconica')) {
    return 1;
  }
  
  // Adicione outras subclasses com bônus aqui conforme necessário
  // Exemplo:
  // if (subclassName.toLowerCase().includes('outra subclasse')) {
  //   return 1;
  // }
  
  return 0;
}

/**
 * Formata o texto de exibição dos pontos de vida
 */
function formatHitPointsDisplay(
  hitDice: number, 
  racialBonus: number, 
  subclassBonus: number
): string {
  let displayText = `D ${hitDice}`;
  
  // Lista de bônus para exibir
  const bonuses: string[] = [];
  
  if (racialBonus > 0) {
    bonuses.push(`bônus racial: +${racialBonus} por nível`);
  }
  
  if (subclassBonus > 0) {
    bonuses.push(`bônus de subclasse: +${subclassBonus} por nível`);
  }
  
  // Se há bônus, adicionar entre parênteses
  if (bonuses.length > 0) {
    displayText += ` (${bonuses.join(', ')})`;
  }
  
  return displayText;
}

/**
 * Calcula pontos de vida totais para um personagem
 */
export function calculateTotalHitPoints(
  level: number,
  constitutionModifier: number,
  hitPointsInfo: HitPointsInfo
): number {
  // PV do primeiro nível = dado de vida + modificador de constituição + bônus
  const firstLevelHP = hitPointsInfo.hitDice + constitutionModifier + hitPointsInfo.totalBonus;
  
  // PV dos níveis seguintes = média do dado + modificador de constituição + bônus
  const averageRoll = Math.floor(hitPointsInfo.hitDice / 2) + 1; // Média arredondada para baixo + 1
  const subsequentLevelsHP = (level - 1) * (averageRoll + constitutionModifier + hitPointsInfo.totalBonus);
  
  return firstLevelHP + subsequentLevelsHP;
}

/**
 * Obtém o modificador de um atributo
 */
export function getAttributeModifier(attributeValue: number): number {
  return Math.floor((attributeValue - 10) / 2);
}
