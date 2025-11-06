interface AttributeLimit {
  nivel_personagem: string;
  id_classe: number;
  name_class: string;
  limite_max_atributo: number;
  notas_observacoes: string;
}

const attributeLimits: AttributeLimit[] = [
  { nivel_personagem: "1-19", id_classe: 0, name_class: "Todas", limite_max_atributo: 20, notas_observacoes: "O limite máximo padrão para qualquer atributo é 20." },
  { nivel_personagem: "20", id_classe: 1, name_class: "Guerreiro", limite_max_atributo: 20, notas_observacoes: "N/A" },
  { nivel_personagem: "20", id_classe: 2, name_class: "Mago", limite_max_atributo: 20, notas_observacoes: "N/A" },
  { nivel_personagem: "20", id_classe: 3, name_class: "Ladino", limite_max_atributo: 20, notas_observacoes: "N/A" },
  { nivel_personagem: "20", id_classe: 4, name_class: "Clérigo", limite_max_atributo: 20, notas_observacoes: "N/A" },
  { nivel_personagem: "20", id_classe: 5, name_class: "Patrulheiro", limite_max_atributo: 20, notas_observacoes: "N/A" },
  { nivel_personagem: "20", id_classe: 6, name_class: "Bárbaro", limite_max_atributo: 24, notas_observacoes: "A habilidade \"Campeão Primitivo\" (Nível 20) eleva o limite de Força e Constituição para 24." },
  { nivel_personagem: "20", id_classe: 7, name_class: "Bardo", limite_max_atributo: 20, notas_observacoes: "N/A" },
  { nivel_personagem: "20", id_classe: 8, name_class: "Druida", limite_max_atributo: 20, notas_observacoes: "N/A" },
  { nivel_personagem: "20", id_classe: 9, name_class: "Monge", limite_max_atributo: 20, notas_observacoes: "N/A" },
  { nivel_personagem: "20", id_classe: 10, name_class: "Paladino", limite_max_atributo: 20, notas_observacoes: "N/A" },
  { nivel_personagem: "20", id_classe: 11, name_class: "Feiticeiro", limite_max_atributo: 20, notas_observacoes: "N/A" },
  { nivel_personagem: "20", id_classe: 12, name_class: "Bruxo", limite_max_atributo: 20, notas_observacoes: "N/A" },
];

const classIdMap: { [key: string]: number } = {
  "Guerreiro": 1,
  "Mago": 2,
  "Ladino": 3,
  "Clérigo": 4,
  "Patrulheiro": 5,
  "Bárbaro": 6,
  "Bardo": 7,
  "Druida": 8,
  "Monge": 9,
  "Paladino": 10,
  "Feiticeiro": 11,
  "Bruxo": 12,
};

export const getAttributeLimit = (className: string, level: number): {
  maxAttribute: number;
  note?: string;
} => {
  if (level >= 1 && level <= 19) {
    return {
      maxAttribute: 20,
      note: "Limite padrão para níveis 1-19"
    };
  }

  if (level === 20) {
    const classId = classIdMap[className];
    if (classId) {
      const limit = attributeLimits.find(l => l.id_classe === classId && l.nivel_personagem === "20");
      if (limit) {
        return {
          maxAttribute: limit.limite_max_atributo,
          note: limit.notas_observacoes !== "N/A" ? limit.notas_observacoes : undefined
        };
      }
    }
  }

  return {
    maxAttribute: 20,
    note: "Limite padrão"
  };
};

export const getSpecificAttributeLimit = (className: string, level: number, attributeName: string): {
  maxAttribute: number;
  note?: string;
} => {
  const generalLimit = getAttributeLimit(className, level);
  
  if (className === "Bárbaro" && level === 20 && (attributeName === "strength" || attributeName === "constitution")) {
    return {
      maxAttribute: 24,
      note: "Campeão Primitivo: Força e Constituição podem chegar a 24"
    };
  }

  return generalLimit;
};

export const getAllAttributeLimits = (className: string, level: number): {
  [key: string]: { max: number; note?: string };
} => {
  const limits: { [key: string]: { max: number; note?: string } } = {};
  
  const attributeNames = ["strength", "dexterity", "constitution", "intelligence", "wisdom", "charisma"];
  
  attributeNames.forEach(attr => {
    const limit = getSpecificAttributeLimit(className, level, attr);
    limits[attr] = {
      max: limit.maxAttribute,
      note: limit.note
    };
  });

  return limits;
};

export const validateAttributeValue = (value: number, className: string, level: number, attributeName: string): {
  isValid: boolean;
  maxValue: number;
  message?: string;
} => {
  const limit = getSpecificAttributeLimit(className, level, attributeName);
  
  return {
    isValid: value <= limit.maxAttribute,
    maxValue: limit.maxAttribute,
    message: value > limit.maxAttribute ? `Valor máximo permitido: ${limit.maxAttribute}` : undefined
  };
};
