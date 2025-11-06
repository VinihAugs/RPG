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

export const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8];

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

export const TOTAL_POINT_BUY_POINTS = 27;

export const calculateAttributeCost = (value: number): number => {
  if (value < 8 || value > 15) return 0;
  return POINT_BUY_COSTS[value] || 0;
};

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

export const isValidPointBuyValue = (value: number): boolean => {
  return value >= 8 && value <= 15;
};

export const generateStandardArrayAttributes = (): {
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
} => {
  return {
    strength: 0,
    dexterity: 0,
    constitution: 0,
    intelligence: 0,
    wisdom: 0,
    charisma: 0,
  };
};

export const generatePointBuyAttributes = (): {
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
} => {
  return {
    strength: 8,
    dexterity: 8,
    constitution: 8,
    intelligence: 8,
    wisdom: 8,
    charisma: 8,
  };
};

export const generateCustomAttributes = (): {
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
} => {
  return {
    strength: 8,
    dexterity: 8,
    constitution: 8,
    intelligence: 8,
    wisdom: 8,
    charisma: 8,
  };
};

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

export const canIncreaseAttribute = (
  currentValue: number,
  remainingPoints: number
): boolean => {
  if (currentValue >= 15) return false;
  const nextCost = calculateAttributeCost(currentValue + 1) - calculateAttributeCost(currentValue);
  return remainingPoints >= nextCost;
};

export const canDecreaseAttribute = (currentValue: number): boolean => {
  return currentValue > 8;
};

export const getIncreaseCost = (currentValue: number): number => {
  if (currentValue >= 15) return 0;
  return calculateAttributeCost(currentValue + 1) - calculateAttributeCost(currentValue);
};

export const getDecreaseCost = (currentValue: number): number => {
  if (currentValue <= 8) return 0;
  return calculateAttributeCost(currentValue) - calculateAttributeCost(currentValue - 1);
};
