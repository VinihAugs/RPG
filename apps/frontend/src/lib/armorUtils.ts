// Utilitários para cálculo de Classe de Armadura (CA)

export interface ArmorRule {
  id_regra: number;
  condicao_calculo: string;
  formula_base_ca: string;
  atributo_bonus: string;
  limite_bonus_destreza: string;
  permite_escudo: boolean;
}

export interface CharacterAttributes {
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
}

export interface ArmorCalculationResult {
  baseAC: number;
  attributeBonus: number;
  totalAC: number;
  ruleUsed: string;
  canUseShield: boolean;
}

// Regras de armadura baseadas no CSV
const ARMOR_RULES: ArmorRule[] = [
  {
    id_regra: 1,
    condicao_calculo: "Sem Armadura (Padrão)",
    formula_base_ca: "10",
    atributo_bonus: "Destreza",
    limite_bonus_destreza: "Nenhum",
    permite_escudo: true
  },
  {
    id_regra: 2,
    condicao_calculo: "Sem Armadura (Bárbaro)",
    formula_base_ca: "10",
    atributo_bonus: "Destreza + Constituição",
    limite_bonus_destreza: "Nenhum",
    permite_escudo: true
  },
  {
    id_regra: 3,
    condicao_calculo: "Sem Armadura (Monge)",
    formula_base_ca: "10",
    atributo_bonus: "Destreza + Sabedoria",
    limite_bonus_destreza: "Nenhum",
    permite_escudo: false
  },
  {
    id_regra: 4,
    condicao_calculo: "Sem Armadura (Feiticeiro Dracônico)",
    formula_base_ca: "13",
    atributo_bonus: "Destreza",
    limite_bonus_destreza: "Nenhum",
    permite_escudo: true
  },
  {
    id_regra: 5,
    condicao_calculo: "Magia (Armadura Arcana)",
    formula_base_ca: "13",
    atributo_bonus: "Destreza",
    limite_bonus_destreza: "Nenhum",
    permite_escudo: true
  },
  {
    id_regra: 6,
    condicao_calculo: "Armadura Leve",
    formula_base_ca: "(Valor da Armadura)",
    atributo_bonus: "Destreza",
    limite_bonus_destreza: "Nenhum",
    permite_escudo: true
  },
  {
    id_regra: 7,
    condicao_calculo: "Armadura Média",
    formula_base_ca: "(Valor da Armadura)",
    atributo_bonus: "Destreza",
    limite_bonus_destreza: "2",
    permite_escudo: true
  },
  {
    id_regra: 8,
    condicao_calculo: "Armadura Pesada",
    formula_base_ca: "(Valor da Armadura)",
    atributo_bonus: "Nenhum",
    limite_bonus_destreza: "N/A",
    permite_escudo: true
  }
];

// Função para calcular modificador de atributo
export function calculateAttributeModifier(attribute: number): number {
  return Math.floor((attribute - 10) / 2);
}

// Função para determinar qual regra de armadura usar baseada na classe
export function getArmorRuleForClass(className: string): ArmorRule {
  const classRules: { [key: string]: number } = {
    "Bárbaro": 2, // Sem Armadura (Bárbaro)
    "Monge": 3,   // Sem Armadura (Monge)
    "Feiticeiro": 4, // Sem Armadura (Feiticeiro Dracônico) - assumindo que é dracônico
    "Mago": 1,    // Sem Armadura (Padrão)
    "Clérigo": 1, // Sem Armadura (Padrão)
    "Druida": 1,  // Sem Armadura (Padrão)
    "Guerreiro": 1, // Sem Armadura (Padrão) - pode usar armadura depois
    "Ladino": 1,  // Sem Armadura (Padrão)
    "Bardo": 1,   // Sem Armadura (Padrão)
    "Paladino": 1, // Sem Armadura (Padrão)
    "Patrulheiro": 1, // Sem Armadura (Padrão)
    "Bruxo": 1,   // Sem Armadura (Padrão)
  };

  const ruleId = classRules[className] || 1; // Padrão se não encontrar
  return ARMOR_RULES.find(rule => rule.id_regra === ruleId) || ARMOR_RULES[0];
}

// Função principal para calcular CA
export function calculateArmorClass(
  className: string,
  attributes: CharacterAttributes,
  armorValue?: number,
  hasShield?: boolean
): ArmorCalculationResult {
  const rule = getArmorRuleForClass(className);
  let baseAC = 10; // Padrão
  let attributeBonus = 0;

  // Determinar CA base
  if (rule.formula_base_ca === "10") {
    baseAC = 10;
  } else if (rule.formula_base_ca === "13") {
    baseAC = 13;
  } else if (rule.formula_base_ca === "(Valor da Armadura)" && armorValue) {
    baseAC = armorValue;
  }

  // Calcular bônus de atributo
  if (rule.atributo_bonus === "Destreza") {
    attributeBonus = calculateAttributeModifier(attributes.dexterity);
    
    // Aplicar limite de bônus de destreza para armadura média
    if (rule.limite_bonus_destreza === "2") {
      attributeBonus = Math.min(attributeBonus, 2);
    }
  } else if (rule.atributo_bonus === "Destreza + Constituição") {
    attributeBonus = calculateAttributeModifier(attributes.dexterity) + 
                    calculateAttributeModifier(attributes.constitution);
  } else if (rule.atributo_bonus === "Destreza + Sabedoria") {
    attributeBonus = calculateAttributeModifier(attributes.dexterity) + 
                    calculateAttributeModifier(attributes.wisdom);
  }

  // Calcular CA total
  let totalAC = baseAC + attributeBonus;
  
  // Adicionar bônus de escudo se permitido e equipado
  if (rule.permite_escudo && hasShield) {
    totalAC += 2; // Escudo padrão +2
  }

  return {
    baseAC,
    attributeBonus,
    totalAC,
    ruleUsed: rule.condicao_calculo,
    canUseShield: rule.permite_escudo
  };
}

// Função simplificada para uso no formulário de criação (sem armadura/escudo)
export function calculateBaseArmorClass(className: string, attributes: CharacterAttributes): number {
  const result = calculateArmorClass(className, attributes);
  return result.totalAC;
}

// Função para obter informações sobre a regra de armadura
export function getArmorRuleInfo(className: string): {
  rule: string;
  description: string;
  canUseShield: boolean;
} {
  const rule = getArmorRuleForClass(className);
  
  let description = "";
  if (rule.formula_base_ca === "10") {
    description = "CA base 10 + modificador de " + rule.atributo_bonus.toLowerCase();
  } else if (rule.formula_base_ca === "13") {
    description = "CA base 13 + modificador de " + rule.atributo_bonus.toLowerCase();
  } else {
    description = "CA base da armadura + modificador de " + rule.atributo_bonus.toLowerCase();
  }

  if (rule.limite_bonus_destreza !== "Nenhum" && rule.limite_bonus_destreza !== "N/A") {
    description += ` (máximo +${rule.limite_bonus_destreza} de destreza)`;
  }

  return {
    rule: rule.condicao_calculo,
    description,
    canUseShield: rule.permite_escudo
  };
}
