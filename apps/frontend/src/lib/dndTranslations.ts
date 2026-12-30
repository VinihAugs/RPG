// Traduções para a API D&D 5e

// Tradução de categorias de equipamento
export const categoryTranslations: Record<string, string> = {
  'Weapon': 'Arma',
  'Armor': 'Armadura',
  'Adventuring Gear': 'Equipamento de Aventura',
  'Tool': 'Ferramenta',
  'Mounts and Vehicles': 'Montarias e Veículos',
  'Equipment Pack': 'Pacote de Equipamento',
  'Ammunition': 'Munição',
  'Wondrous Item': 'Item Maravilhoso',
  'Ring': 'Anel',
  'Rod': 'Cajado',
  'Potion': 'Poção',
  'Scroll': 'Pergaminho',
  'Staff': 'Cajado',
  'Wand': 'Varinha',
  'Weapon Property': 'Propriedade de Arma',
  'Gear': 'Equipamento',
  'General': 'Geral',
  'Standard Gear': 'Equipamento Padrão',
  'Gaming Set': 'Conjunto de Jogos',
  'Musical Instrument': 'Instrumento Musical',
  'Kit': 'Kit',
  'Clothes': 'Roupas',
  'Container': 'Container',
  'Food, Drink & Lodging': 'Comida, Bebida e Hospedagem',
  'Spellcasting Focus': 'Foco de Conjuração',
  'Trade Good': 'Bem Comercial',
  'Treasure': 'Tesouro',
  'Generic Variant': 'Variante Genérica',
};

// Tradução de unidades de moeda
export const currencyTranslations: Record<string, string> = {
  'cp': 'pc', // Copper Pieces -> Peças de Cobre
  'sp': 'pp', // Silver Pieces -> Peças de Prata
  'ep': 'pe', // Electrum Pieces -> Peças de Eletro
  'gp': 'po', // Gold Pieces -> Peças de Ouro
  'pp': 'pp', // Platinum Pieces -> Peças de Platina
};

// Tradução de nomes de itens comuns
export const itemNameTranslations: Record<string, string> = {
  // Armas
  'Shortsword': 'Espada Curta',
  'Longsword': 'Espada Longa',
  'Greatsword': 'Espada Grande',
  'Rapier': 'Rapieira',
  'Scimitar': 'Cimitarra',
  'Dagger': 'Adaga',
  'Dart': 'Dardo',
  'Shortbow': 'Arco Curto',
  'Longbow': 'Arco Longo',
  'Crossbow, hand': 'Besta de Mão',
  'Crossbow, light': 'Besta Leve',
  'Crossbow, heavy': 'Besta Pesada',
  'Mace': 'Maça',
  'Warhammer': 'Martelo de Guerra',
  'Battleaxe': 'Machado de Batalha',
  'Greataxe': 'Machado Grande',
  'Spear': 'Lança',
  'Halberd': 'Alabarda',
  'Pike': 'Pique',
  'Trident': 'Tridente',
  'War Pick': 'Picareta de Guerra',
  'Morningstar': 'Estrela da Manhã',
  'Flail': 'Mangual',
  'Glaive': 'Glaive',
  'Whip': 'Chicote',
  'Club': 'Clava',
  'Quarterstaff': 'Cajado',
  'Sickle': 'Foice',
  'Handaxe': 'Machado de Mão',
  'Javelin': 'Azagaia',
  'Light Hammer': 'Martelo Leve',
  'Sling': 'Funda',
  
  // Armaduras
  'Leather Armor': 'Armadura de Couro',
  'Studded Leather Armor': 'Armadura de Couro Reforçado',
  'Hide Armor': 'Armadura de Peles',
  'Chain Shirt': 'Camisa de Cota de Malha',
  'Scale Mail': 'Cota de Escamas',
  'Breastplate': 'Peitoral',
  'Half Plate Armor': 'Meia Armadura',
  'Ring Mail': 'Cota de Anéis',
  'Chain Mail': 'Cota de Malha',
  'Splint Armor': 'Armadura de Talas',
  'Plate Armor': 'Armadura de Placas',
  'Shield': 'Escudo',
  'Padded Armor': 'Armadura Acolchoada',
  
  // Equipamentos
  'Backpack': 'Mochila',
  'Bedroll': 'Saco de Dormir',
  'Blanket': 'Cobertor',
  'Candle': 'Vela',
  'Case, crossbow bolt': 'Estojo de Virotes',
  'Case, map or scroll': 'Estojo de Mapa ou Pergaminho',
  'Chain (10 feet)': 'Corrente (3 metros)',
  'Chalk (1 piece)': 'Giz (1 pedaço)',
  'Chest': 'Baú',
  'Clothes, common': 'Roupas Comuns',
  'Clothes, costume': 'Roupas de Fantasia',
  'Clothes, fine': 'Roupas Finas',
  'Clothes, traveler\'s': 'Roupas de Viajante',
  'Component pouch': 'Bolsa de Componentes',
  'Crowbar': 'Pé de Cabra',
  'Fishing tackle': 'Equipamento de Pesca',
  'Flask or tankard': 'Frasco ou Caneca',
  'Grappling hook': 'Gancho de Escalada',
  'Hammer': 'Martelo',
  'Hammer, sledge': 'Marreta',
  'Healer\'s kit': 'Kit de Cura',
  'Holy symbol': 'Símbolo Sagrado',
  'Holy water (flask)': 'Água Benta (frasco)',
  'Hourglass': 'Ampulheta',
  'Hunting trap': 'Armadilha de Caça',
  'Ink (1 ounce bottle)': 'Tinta (frasco de 30ml)',
  'Ink pen': 'Caneta de Tinta',
  'Jug or pitcher': 'Jarra ou Cântaro',
  'Ladder (10 feet)': 'Escada (3 metros)',
  'Lamp': 'Lamparina',
  'Lantern, bullseye': 'Lanterna de Foco',
  'Lantern, hooded': 'Lanterna com Capuz',
  'Lock': 'Cadeado',
  'Magnifying glass': 'Lupa',
  'Manacles': 'Algemas',
  'Mess kit': 'Kit de Refeição',
  'Mirror, steel': 'Espelho de Aço',
  'Oil (flask)': 'Óleo (frasco)',
  'Paper (one sheet)': 'Papel (uma folha)',
  'Parchment (one sheet)': 'Pergaminho (uma folha)',
  'Perfume (vial)': 'Perfume (frasco)',
  'Pick, miner\'s': 'Picareta de Mineiro',
  'Piton': 'Piton',
  'Poison, basic (vial)': 'Veneno Básico (frasco)',
  'Pole (10-foot)': 'Vara (3 metros)',
  'Pot, iron': 'Panela de Ferro',
  'Pouch': 'Bolsa',
  'Quiver': 'Aljava',
  'Ram, portable': 'Aríete Portátil',
  'Rations (1 day)': 'Rações (1 dia)',
  'Robe': 'Túnica',
  'Rope, hempen (50 feet)': 'Corda de Cânhamo (15 metros)',
  'Rope, silk (50 feet)': 'Corda de Seda (15 metros)',
  'Sack': 'Saco',
  'Scale, merchant\'s': 'Balança de Mercador',
  'Sealing wax': 'Lacre',
  'Shovel': 'Pá',
  'Signal whistle': 'Apito de Sinal',
  'Signet ring': 'Anel de Sinete',
  'Soap': 'Sabão',
  'Spellbook': 'Livro de Magias',
  'Spikes, iron (10)': 'Espetos de Ferro (10)',
  'Spyglass': 'Luneta',
  'Tent, two-person': 'Tenda para Duas Pessoas',
  'Tinderbox': 'Isqueiro',
  'Torch': 'Tocha',
  'Vial': 'Frasco',
  'Waterskin': 'Odre',
  'Whetstone': 'Pedra de Amolar',
  
  // Ferramentas
  'Alchemist\'s supplies': 'Suprimentos de Alquimista',
  'Brewer\'s supplies': 'Suprimentos de Cervejeiro',
  'Calligrapher\'s supplies': 'Suprimentos de Calígrafo',
  'Carpenter\'s tools': 'Ferramentas de Carpinteiro',
  'Cartographer\'s tools': 'Ferramentas de Cartógrafo',
  'Cobbler\'s tools': 'Ferramentas de Sapateiro',
  'Cook\'s utensils': 'Utensílios de Cozinha',
  'Glassblower\'s tools': 'Ferramentas de Vidreiro',
  'Jeweler\'s tools': 'Ferramentas de Joalheiro',
  'Leatherworker\'s tools': 'Ferramentas de Coureiro',
  'Mason\'s tools': 'Ferramentas de Pedreiro',
  'Painter\'s supplies': 'Suprimentos de Pintor',
  'Potter\'s tools': 'Ferramentas de Oleiro',
  'Smith\'s tools': 'Ferramentas de Ferreiro',
  'Tinker\'s tools': 'Ferramentas de Inventor',
  'Weaver\'s tools': 'Ferramentas de Tecelão',
  'Woodcarver\'s tools': 'Ferramentas de Entalhador',
  'Disguise kit': 'Kit de Disfarce',
  'Forgery kit': 'Kit de Falsificação',
  'Herbalism kit': 'Kit de Herbologia',
  'Navigator\'s tools': 'Ferramentas de Navegador',
  'Poisoner\'s kit': 'Kit de Venenos',
  'Thieves\' tools': 'Ferramentas de Ladino',
  
  // Instrumentos Musicais
  'Bagpipes': 'Gaita de Foles',
  'Drum': 'Tambor',
  'Dulcimer': 'Dulcimer',
  'Flute': 'Flauta',
  'Lute': 'Alaúde',
  'Lyre': 'Lira',
  'Horn': 'Trompa',
  'Pan flute': 'Flauta de Pã',
  'Shawm': 'Shawm',
  'Viol': 'Viola',
  
  // Conjuntos de Jogos
  'Dice set': 'Conjunto de Dados',
  'Dragonchess set': 'Conjunto de Xadrez de Dragão',
  'Playing card set': 'Baralho',
  'Three-Dragon Ante set': 'Conjunto de Três Dragões',
  
  // Pacotes de Equipamento
  'Burglar\'s Pack': 'Pacote de Ladrão',
  'Diplomat\'s Pack': 'Pacote de Diplomata',
  'Dungeoneer\'s Pack': 'Pacote de Explorador de Masmorras',
  'Entertainer\'s Pack': 'Pacote de Artista',
  'Explorer\'s Pack': 'Pacote de Explorador',
  'Priest\'s Pack': 'Pacote de Sacerdote',
  'Scholar\'s Pack': 'Pacote de Erudito',
  
  // Outros itens
  'Abacus': 'Ábaco',
  'Acid (vial)': 'Ácido (frasco)',
  'Alchemist\'s fire (flask)': 'Fogo de Alquimista (frasco)',
  'Antitoxin (vial)': 'Antitoxina (frasco)',
  'Arcane focus': 'Foco Arcano',
  'Ball bearings (bag of 1,000)': 'Esferas de Aço (saco de 1.000)',
  'Block and tackle': 'Polia e Corda',
  'Book': 'Livro',
  'Caltrops (bag of 20)': 'Abrolhos (saco de 20)',
  'Censer': 'Incensário',
  'Climber\'s kit': 'Kit de Escalada',
  'Component pouch': 'Bolsa de Componentes',
  'Holy symbol': 'Símbolo Sagrado',
  'Horn': 'Trompa',
  'Hunting trap': 'Armadilha de Caça',
  'Lamp': 'Lamparina',
  'Lantern, bullseye': 'Lanterna de Foco',
  'Lantern, hooded': 'Lanterna com Capuz',
  'Magnifying glass': 'Lupa',
  'Manacles': 'Algemas',
  'Mirror, steel': 'Espelho de Aço',
  'Oil (flask)': 'Óleo (frasco)',
  'Poison, basic (vial)': 'Veneno Básico (frasco)',
  'Potion of healing': 'Poção de Cura',
  'Pouch': 'Bolsa',
  'Quiver': 'Aljava',
  'Ram, portable': 'Aríete Portátil',
  'Rations (1 day)': 'Rações (1 dia)',
  'Rope, hempen (50 feet)': 'Corda de Cânhamo (15 metros)',
  'Rope, silk (50 feet)': 'Corda de Seda (15 metros)',
  'Sack': 'Saco',
  'Scale, merchant\'s': 'Balança de Mercador',
  'Spellbook': 'Livro de Magias',
  'Spyglass': 'Luneta',
  'Tent, two-person': 'Tenda para Duas Pessoas',
  'Tinderbox': 'Isqueiro',
  'Torch': 'Tocha',
  'Vial': 'Frasco',
  'Waterskin': 'Odre',
  'Whetstone': 'Pedra de Amolar',
};

// Função para traduzir categoria
export const translateCategory = (category: string): string => {
  return categoryTranslations[category] || category;
};

// Função para traduzir unidade de moeda
export const translateCurrency = (unit: string): string => {
  return currencyTranslations[unit.toLowerCase()] || unit;
};

// Função para traduzir nome de item
export const translateItemName = (name: string): string => {
  return itemNameTranslations[name] || name;
};

// Função para traduzir descrição (substituições comuns)
export const translateDescription = (description: string): string => {
  if (!description) return '';
  
  let translated = description;
  
  // Traduções comuns de termos (ordem importa - termos mais longos primeiro)
  const commonTranslations: Array<[string, string]> = [
    ['two-handed', 'duas mãos'],
    ['light armor', 'armadura leve'],
    ['medium armor', 'armadura média'],
    ['heavy armor', 'armadura pesada'],
    ['gold pieces', 'peças de ouro'],
    ['silver pieces', 'peças de prata'],
    ['copper pieces', 'peças de cobre'],
    ['platinum pieces', 'peças de platina'],
    ['armor class', 'classe de armadura'],
    ['saving throw', 'teste de resistência'],
    ['ability score', 'pontuação de habilidade'],
    ['skill check', 'teste de perícia'],
    ['weapon', 'arma'],
    ['armor', 'armadura'],
    ['damage', 'dano'],
    ['range', 'alcance'],
    ['properties', 'propriedades'],
    ['versatile', 'versátil'],
    ['finesse', 'acrobacia'],
    ['light', 'leve'],
    ['heavy', 'pesada'],
    ['reach', 'alcance estendido'],
    ['thrown', 'arremessável'],
    ['ammunition', 'munição'],
    ['loading', 'recarga'],
    ['special', 'especial'],
    ['melee', 'corpo a corpo'],
    ['ranged', 'à distância'],
    ['simple', 'simples'],
    ['martial', 'marcial'],
    ['shield', 'escudo'],
    ['AC', 'CA'],
    ['strength', 'força'],
    ['dexterity', 'destreza'],
    ['constitution', 'constituição'],
    ['intelligence', 'inteligência'],
    ['wisdom', 'sabedoria'],
    ['charisma', 'carisma'],
    ['stealth', 'furtividade'],
    ['disadvantage', 'desvantagem'],
    ['advantage', 'vantagem'],
    ['attack', 'ataque'],
    ['hit', 'acerto'],
    ['miss', 'erro'],
    ['roll', 'rolagem'],
    ['dice', 'dado'],
    ['pounds', 'libras'],
    ['feet', 'pés'],
    ['pound', 'libra'],
    ['foot', 'pé'],
    ['inch', 'polegada'],
    ['inches', 'polegadas'],
    ['ounce', 'onça'],
    ['ounces', 'onças'],
    ['gp', 'po'],
    ['sp', 'pp'],
    ['cp', 'pc'],
    ['ep', 'pe'],
    ['pp', 'pp'],
  ];
  
  // Aplicar traduções (case-insensitive, palavras inteiras)
  commonTranslations.forEach(([en, pt]) => {
    const regex = new RegExp(`\\b${en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
    translated = translated.replace(regex, pt);
  });
  
  // Converter unidades de distância (feet para metros)
  translated = translated.replace(/\b(\d+)\s*(?:feet|ft)\b/gi, (match, num) => {
    const meters = Math.round(parseInt(num) * 0.3048 * 10) / 10;
    return `${meters} m`;
  });
  
  // Converter unidades de peso (pounds para kg)
  translated = translated.replace(/\b(\d+(?:\.\d+)?)\s*(?:pounds?|lbs?)\b/gi, (match, num) => {
    const kg = Math.round(parseFloat(num) * 0.453592 * 10) / 10;
    return `${kg} kg`;
  });
  
  // Traduzir frases comuns
  const phraseTranslations: Array<[RegExp, string]> = [
    [/You have a \+(\d+) bonus to attack and damage rolls/, 'Você tem um bônus de +$1 em rolagens de ataque e dano'],
    [/This weapon has the (\w+) property/, 'Esta arma tem a propriedade $1'],
    [/You can use this weapon to make a melee weapon attack/, 'Você pode usar esta arma para fazer um ataque corpo a corpo'],
    [/You can use this weapon to make a ranged weapon attack/, 'Você pode usar esta arma para fazer um ataque à distância'],
    [/This weapon requires ammunition/, 'Esta arma requer munição'],
    [/This weapon has the thrown property/, 'Esta arma tem a propriedade arremessável'],
    [/This weapon has the versatile property/, 'Esta arma tem a propriedade versátil'],
    [/This weapon has the finesse property/, 'Esta arma tem a propriedade acrobacia'],
    [/This weapon has the light property/, 'Esta arma tem a propriedade leve'],
    [/This weapon has the heavy property/, 'Esta arma tem a propriedade pesada'],
    [/This weapon has the reach property/, 'Esta arma tem a propriedade alcance estendido'],
    [/This weapon has the two-handed property/, 'Esta arma tem a propriedade duas mãos'],
    [/This weapon has the loading property/, 'Esta arma tem a propriedade recarga'],
    [/This weapon has the special property/, 'Esta arma tem a propriedade especial'],
  ];
  
  phraseTranslations.forEach(([regex, replacement]) => {
    translated = translated.replace(regex, replacement);
  });
  
  return translated;
};

// Função principal para traduzir um item completo
export const translateItem = (item: any): any => {
  return {
    ...item,
    name: translateItemName(item.name),
    category: item.category ? translateCategory(item.category) : 'Geral',
    description: item.description ? translateDescription(item.description) : item.description,
    cost: item.cost ? item.cost.replace(/\b(cp|sp|ep|gp|pp)\b/gi, (match: string) => {
      return translateCurrency(match.toLowerCase());
    }) : item.cost,
  };
};

