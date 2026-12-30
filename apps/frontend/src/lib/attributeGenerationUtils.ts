// Tipos para geração de atributos
export type AttributeGenerationMethod = 'padrao' | 'compras' | 'personalizado';

export interface AttributeGenerationState {
  method: AttributeGenerationMethod;
  standardArray: number[];
  pointBuy: {
    totalPoints: number;
    remainingPoints: number;
    attributeCosts: { [key: number]: number };
  };
  customAttributes: {
    [key: string]: number;
  };
}

// Valores padrão do Standard Array
export const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8];

// Tabela de custo para Point Buy
export const POINT_BUY_COSTS: { [key: number]: number } = {
  8: 0,
  9: 1,
  10: 2,
  11: 3,
  12: 4,
  13: 5,
  14: 7,
  15: 9,
};

// Total de pontos disponíveis no Point Buy
export const TOTAL_POINT_BUY_POINTS = 27;

// Função para calcular o custo total de um atributo no Point Buy
export const calculateAttributeCost = (value: number): number => {
  if (value < 8 || value > 15) return 0;
  return POINT_BUY_COSTS[value] || 0;
};

// Função para calcular o custo total de todos os atributos
export const calculateTotalAttributeCost = (attributes: {
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
}): number => {
  const values = Object.values(attributes);
  return values.reduce((total, value) => total + calculateAttributeCost(value), 0);
};

// Função para verificar se um valor de atributo é válido no Point Buy
export const isValidPointBuyValue = (value: number): boolean => {
  return value >= 8 && value <= 15;
};

// Função para gerar atributos usando Standard Array
export const generateStandardArrayAttributes = (): {
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
} => {
  // Retorna os valores padrão - o usuário escolherá onde aplicar cada valor
  return {
    strength: 0, // Será preenchido pelo usuário
    dexterity: 0,
    constitution: 0,
    intelligence: 0,
    wisdom: 0,
    charisma: 0,
  };
};

// Função para gerar atributos usando Point Buy
export const generatePointBuyAttributes = (): {
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
} => {
  // Todos começam em 8 (custo 0)
  return {
    strength: 8,
    dexterity: 8,
    constitution: 8,
    intelligence: 8,
    wisdom: 8,
    charisma: 8,
  };
};

// Função para gerar atributos personalizados
export const generateCustomAttributes = (): {
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
} => {
  // Valores padrão que o usuário pode modificar livremente
  return {
    strength: 8,
    dexterity: 8,
    constitution: 8,
    intelligence: 8,
    wisdom: 8,
    charisma: 8,
  };
};

// Função para obter os pontos restantes no Point Buy
export const getRemainingPoints = (attributes: {
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
}): number => {
  const totalCost = calculateTotalAttributeCost(attributes);
  return TOTAL_POINT_BUY_POINTS - totalCost;
};

// Função para verificar se um atributo pode ser aumentado no Point Buy
export const canIncreaseAttribute = (
  currentValue: number,
  remainingPoints: number
): boolean => {
  if (currentValue >= 15) return false;
  const nextCost = calculateAttributeCost(currentValue + 1) - calculateAttributeCost(currentValue);
  return remainingPoints >= nextCost;
};

// Função para verificar se um atributo pode ser diminuído no Point Buy
export const canDecreaseAttribute = (currentValue: number): boolean => {
  return currentValue > 8;
};

// Função para obter o custo de aumentar um atributo
export const getIncreaseCost = (currentValue: number): number => {
  if (currentValue >= 15) return 0;
  return calculateAttributeCost(currentValue + 1) - calculateAttributeCost(currentValue);
};

// Função para obter o custo de diminuir um atributo
export const getDecreaseCost = (currentValue: number): number => {
  if (currentValue <= 8) return 0;
  return calculateAttributeCost(currentValue) - calculateAttributeCost(currentValue - 1);
};
