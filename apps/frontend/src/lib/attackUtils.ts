interface AttackRule {
  id_classe: number;
  name_class: string;
  atributo_principal_ataque: string;
  atributo_conjuracao: string;
  notas_excecoes_subclasses: string;
}

// Regras de ataque baseadas no CSV
const attackRules: AttackRule[] = [
  { id_classe: 1, name_class: "Guerreiro", atributo_principal_ataque: "Força (padrão) OU Destreza (para builds de arquearia/finura)", atributo_conjuracao: "N/A", notas_excecoes_subclasses: "Cavaleiro Arcano (ID 3): Usa Inteligência como atributo de conjuração." },
  { id_classe: 2, name_class: "Mago", atributo_principal_ataque: "Inteligência (para magias de ataque)", atributo_conjuracao: "Inteligência", notas_excecoes_subclasses: "N/A (Todas as escolas usam Inteligência)." },
  { id_classe: 3, name_class: "Ladino", atributo_principal_ataque: "Destreza (primário para armas com Acurado/Finura)", atributo_conjuracao: "N/A", notas_excecoes_subclasses: "Trapaceiro Arcano (ID 14): Usa Inteligência como atributo de conjuração." },
  { id_classe: 4, name_class: "Clérigo", atributo_principal_ataque: "Sabedoria (para magias de ataque)", atributo_conjuracao: "Sabedoria", notas_excecoes_subclasses: "(Domínios de Guerra/Tempestade (ID 21, 19) também podem focar em Força para armas marciais, mas a conjuração é Sabedoria)." },
  { id_classe: 5, name_class: "Patrulheiro", atributo_principal_ataque: "Destreza (padrão) OU Força (para builds de duas mãos/duas armas)", atributo_conjuracao: "Sabedoria", notas_excecoes_subclasses: "N/A" },
  { id_classe: 6, name_class: "Bárbaro", atributo_principal_ataque: "Força (Obrigatório para a Fúria)", atributo_conjuracao: "N/A", notas_excecoes_subclasses: "N/A (Nenhuma subclasse do Livro do Jogador concede conjuração)." },
  { id_classe: 7, name_class: "Bardo", atributo_principal_ataque: "Carisma (para magias de ataque)", atributo_conjuracao: "Carisma", notas_excecoes_subclasses: "(Colégio da Bravura (ID 27) pode usar Destreza/Força para armas marciais, mas a conjuração é Carisma)." },
  { id_classe: 8, name_class: "Druida", atributo_principal_ataque: "Sabedoria (para magias de ataque)", atributo_conjuracao: "Sabedoria", notas_excecoes_subclasses: "(Forma Selvagem usa os atributos físicos do animal. Magia Truque de Combate (Shillelagh) permite usar Sabedoria para ataque e dano com clava/cajado)." },
  { id_classe: 9, name_class: "Monge", atributo_principal_ataque: "Destreza (padrão para ataques desarmados e armas de monge)", atributo_conjuracao: "N/A", notas_excecoes_subclasses: "A \"conjuração\" (CD dos Pontos de Ki) é baseada na Sabedoria." },
  { id_classe: 10, name_class: "Paladino", atributo_principal_ataque: "Força (padrão) OU Destreza (para builds de finura)", atributo_conjuracao: "Carisma", notas_excecoes_subclasses: "N/A (Todos os juramentos usam Carisma)." },
  { id_classe: 11, name_class: "Feiticeiro", atributo_principal_ataque: "Carisma (para magias de ataque)", atributo_conjuracao: "Carisma", notas_excecoes_subclasses: "N/A (Ambas as linhagens usam Carisma)." },
  { id_classe: 12, name_class: "Bruxo", atributo_principal_ataque: "Carisma (para magias de ataque)", atributo_conjuracao: "Carisma", notas_excecoes_subclasses: "Pacto da Lâmina: (Escolha de Nível 3, não é subclasse) permite usar Carisma para ataque e dano com a arma do pacto." },
];

// Mapeamento de subclasses especiais que alteram os atributos
const subclassExceptions: { [key: string]: { attackAttribute?: string; castingAttribute?: string; description: string } } = {
  "Cavaleiro Arcano": { castingAttribute: "Inteligência", description: "Usa Inteligência como atributo de conjuração." },
  "Trapaceiro Arcano": { castingAttribute: "Inteligência", description: "Usa Inteligência como atributo de conjuração." },
  "Colégio da Bravura": { attackAttribute: "Destreza/Força", description: "Pode usar Destreza/Força para armas marciais, mas a conjuração é Carisma." },
  "Domínio de Guerra": { attackAttribute: "Força", description: "Também pode focar em Força para armas marciais, mas a conjuração é Sabedoria." },
  "Domínio de Tempestade": { attackAttribute: "Força", description: "Também pode focar em Força para armas marciais, mas a conjuração é Sabedoria." },
};

// Função para obter as regras de ataque de uma classe
export const getAttackRules = (className: string): AttackRule | null => {
  return attackRules.find(rule => rule.name_class === className) || null;
};

// Função para obter informações de ataque/conjuração considerando subclasse
export const getAttackInfo = (className: string, subclassName?: string): {
  attackAttribute: string;
  castingAttribute: string;
  hasCasting: boolean;
  subclassNote?: string;
} => {
  const rule = getAttackRules(className);
  if (!rule) {
    return {
      attackAttribute: "N/A",
      castingAttribute: "N/A",
      hasCasting: false
    };
  }

  let attackAttribute = rule.atributo_principal_ataque;
  let castingAttribute = rule.atributo_conjuracao;
  let subclassNote: string | undefined;

  // Verificar se a subclasse tem exceções
  if (subclassName) {
    const exception = subclassExceptions[subclassName];
    if (exception) {
      if (exception.attackAttribute) {
        attackAttribute = exception.attackAttribute;
      }
      if (exception.castingAttribute) {
        castingAttribute = exception.castingAttribute;
      }
      subclassNote = exception.description;
    }
  }

  return {
    attackAttribute,
    castingAttribute,
    hasCasting: castingAttribute !== "N/A",
    subclassNote
  };
};

// Função para calcular o modificador de ataque baseado no atributo
export const calculateAttackModifier = (attributeValue: number): number => {
  return Math.floor((attributeValue - 10) / 2);
};

// Função para obter o valor do atributo baseado no nome
export const getAttributeValue = (attributeName: string, attributes: {
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
}): number => {
  const attributeMap: { [key: string]: keyof typeof attributes } = {
    "Força": "strength",
    "Destreza": "dexterity",
    "Constituição": "constitution",
    "Inteligência": "intelligence",
    "Sabedoria": "wisdom",
    "Carisma": "charisma"
  };

  // Procurar por correspondências parciais
  for (const [key, value] of Object.entries(attributeMap)) {
    if (attributeName.includes(key)) {
      return attributes[value];
    }
  }

  return 10; // Valor padrão se não encontrar
};
