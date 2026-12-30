
function parseEquipmentOptions(equipmentText) {
  if (!equipmentText) {
    return { choices: [], fixed: [] };
  }

  const choices = [];
  const fixed = [];
  let choiceId = 1;

  const sections = equipmentText.split(';').map(s => s.trim()).filter(s => s.length > 0);

  sections.forEach(section => {
    if (section.includes('Escolha (a) ou (b)') || section.includes('Escolha (a), (b) ou (c)')) {
      const choice = parseChoice(section, choiceId);
      if (choice) {
        choices.push(choice);
        choiceId++;
      }
    } else if (section.includes('E também:')) {
      const fixedItems = parseFixedEquipment(section);
      fixed.push(...fixedItems);
    }
  });

  return { choices, fixed };
}


function parseChoice(section, choiceId) {
  if (!section.includes('Escolha')) return null;

  const colonIndex = section.indexOf(':');
  if (colonIndex === -1) return null;

  let name = section.substring(0, colonIndex).replace(/Escolha \(a\)(?:, \(b\))?(?: ou \(c\))?/, '').trim();
  
  if (!name || name === 'ou (b)' || name === 'ou (c)') {
    name = `Escolha ${choiceId}`;
  }
  const description = section.includes('Escolha (a), (b) ou (c)') 
    ? 'Escolha (a), (b) ou (c)' 
    : 'Escolha (a) ou (b)';

  const afterColon = section.substring(colonIndex + 1).trim();
  const options = [];
  
  const optionMatches = afterColon.match(/\(([abc])\)\s*([^,]+)/g);
  
  if (optionMatches) {
    optionMatches.forEach(match => {
      const letterMatch = match.match(/\(([abc])\)\s*(.+)/);
      if (letterMatch) {
        const optionLetter = letterMatch[1];
        const optionText = letterMatch[2].trim();
        
        options.push({
          id: optionLetter === 'a' ? 1 : optionLetter === 'b' ? 2 : 3,
          name: optionText,
          description: getOptionDescription(optionText)
        });
      }
    });
  }

  if (options.length === 0) return null;

  return {
    id: `choice_${choiceId}`,
    name,
    description,
    options
  };
}


function parseFixedEquipment(section) {
  const fixedItems = [];
  const fixedText = section.replace('E também:', '').trim();
  
  const items = fixedText.split(',').map(item => item.trim()).filter(item => item.length > 0);
  
  items.forEach((item, index) => {
    fixedItems.push({
      id: index + 1,
      name: item,
      description: getOptionDescription(item)
    });
  });

  return fixedItems;
}


function getOptionDescription(name) {
  const descriptions = {
    'bastão': 'Arma simples de combate corpo a corpo',
    'adaga': 'Arma simples de combate corpo a corpo',
    'bolsa de componentes': 'Para conjuração de magias',
    'foco arcano': 'Foco para conjuração',
    'grimório': 'Livro de magias',
    'cota de malha': 'Armadura de proteção média',
    'armadura de couro': 'Armadura leve',
    'escudo': 'Proteção adicional',
    'símbolo sagrado': 'Símbolo da divindade',
    'pacote de aventureiro': 'Kit básico de aventura',
    'pacote de explorador': 'Kit para exploração',
    'pacote de estudioso': 'Kit para estudos',
    'pacote de sacerdote': 'Kit para atividades religiosas',
    'pacote de diplomata': 'Kit para atividades diplomáticas',
    'pacote de artista': 'Kit para atividades artísticas',
    'pacote de ladrão': 'Kit para atividades furtivas'
  };

  for (const [key, desc] of Object.entries(descriptions)) {
    if (name.toLowerCase().includes(key.toLowerCase())) {
      return desc;
    }
  }

  if (name.includes('arma') || name.includes('espada') || name.includes('machado') || name.includes('bastão')) {
    return 'Arma de combate';
  } else if (name.includes('armadura') || name.includes('cota') || name.includes('brunea')) {
    return 'Armadura de proteção';
  } else if (name.includes('pacote')) {
    return 'Kit de equipamentos';
  } else if (name.includes('arco') || name.includes('besta')) {
    return 'Arma à distância';
  } else {
    return 'Equipamento de aventura';
  }
}


function parseBackgroundEquipmentList(itemsList) {
  if (!itemsList) {
    return [];
  }

  const fixedItems = [];
  
  const items = itemsList.split(',').map(item => item.trim()).filter(item => item.length > 0);
  
  items.forEach((item, index) => {
    fixedItems.push({
      id: index + 1,
      name: item,
      description: getOptionDescription(item)
    });
  });

  return fixedItems;
}

module.exports = {
  parseEquipmentOptions,
  parseBackgroundEquipmentList
};
