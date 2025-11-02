const mongoose = require('mongoose');
const ClassEquipment = require('../models/ClassEquipment');
require('dotenv').config({ path: './config.env' });

// Dados do CSV para popular o banco
const classEquipmentData = [
  {
    id_classe: 1,
    nome_classe: 'Guerreiro',
    opcoes_equipamento_inicial: 'Escolha (a) ou (b): (a) Cota de malha, (b) Gibão de peles, arco longo e 20 flechas; Escolha (a) ou (b): (a) Uma arma marcial e um escudo, (b) Duas armas marciais; Escolha (a) ou (b): (a) Uma besta leve e 20 virotes, (b) Duas machadinhas; Escolha (a) ou (b): (a) Pacote de aventureiro, (b) Pacote de explorador'
  },
  {
    id_classe: 2,
    nome_classe: 'Mago',
    opcoes_equipamento_inicial: 'Escolha (a) ou (b): (a) Um bastão, (b) Uma adaga; Escolha (a) ou (b): (a) Uma bolsa de componentes, (b) Um foco arcano; Escolha (a) ou (b): (a) Pacote de estudioso, (b) Pacote de explorador; E também: Um grimório'
  },
  {
    id_classe: 3,
    nome_classe: 'Ladino',
    opcoes_equipamento_inicial: 'Escolha (a) ou (b): (a) Uma rapieira, (b) Uma espada curta; Escolha (a) ou (b): (a) Um arco curto e aljava com 20 flechas, (b) Uma espada curta; Escolha (a), (b) ou (c): (a) Pacote de ladrão, (b) Pacote de aventureiro, (c) Pacote de explorador; E também: Armadura de couro, Duas adagas, Ferramentas de ladrão'
  },
  {
    id_classe: 4,
    nome_classe: 'Clérigo',
    opcoes_equipamento_inicial: 'Escolha (a) ou (b): (a) Uma maça, (b) Um martelo de guerra (se for proficiente); Escolha (a), (b) ou (c): (a) Brunea (peitoral de aço), (b) Armadura de couro, (c) Cota de malha (se for proficiente); Escolha (a) ou (b): (a) Uma besta leve e 20 virotes, (b) Qualquer arma simples; Escolha (a) ou (b): (a) Pacote de sacerdote, (b) Pacote de explorador; E também: Um escudo, Um símbolo sagrado'
  },
  {
    id_classe: 5,
    nome_classe: 'Patrulheiro',
    opcoes_equipamento_inicial: 'Escolha (a) ou (b): (a) Brunea (peitoral de aço), (b) Armadura de couro; Escolha (a) ou (b): (a) Duas espadas curtas, (b) Duas armas simples corpo-a-corpo; Escolha (a) ou (b): (a) Pacote de aventureiro, (b) Pacote de explorador; E também: Um arco longo e uma aljava com 20 flechas'
  },
  {
    id_classe: 6,
    nome_classe: 'Bárbaro',
    opcoes_equipamento_inicial: 'Escolha (a) ou (b): (a) Um machado grande, (b) Qualquer arma marcial corpo-a-corpo; Escolha (a) ou (b): (a) Duas machadinhas, (b) Qualquer arma simples; E também: Um pacote de explorador, Quatro azagaias'
  },
  {
    id_classe: 7,
    nome_classe: 'Bardo',
    opcoes_equipamento_inicial: 'Escolha (a), (b) ou (c): (a) Uma rapieira, (b) Uma espada longa, (c) Qualquer arma simples; Escolha (a) ou (b): (a) Pacote de diplomata, (b) Pacote de artista; Escolha (a) ou (b): (a) Um alaúde, (b) Qualquer outro instrumento musical; E também: Armadura de couro, Uma adaga'
  },
  {
    id_classe: 8,
    nome_classe: 'Druida',
    opcoes_equipamento_inicial: 'Escolha (a) ou (b): (a) Um escudo de madeira, (b) Qualquer arma simples; Escolha (a) ou (b): (a) Uma cimitarra, (b) Qualquer arma simples corpo-a-corpo; E também: Armadura de couro, Um pacote de explorador, Um foco druídico'
  },
  {
    id_classe: 9,
    nome_classe: 'Monge',
    opcoes_equipamento_inicial: 'Escolha (a) ou (b): (a) Uma espada curta, (b) Qualquer arma simples; Escolha (a) ou (b): (a) Pacote de aventureiro, (b) Pacote de explorador; E também: 10 dardos'
  },
  {
    id_classe: 10,
    nome_classe: 'Paladino',
    opcoes_equipamento_inicial: 'Escolha (a) ou (b): (a) Uma arma marcial e um escudo, (b) Duas armas marciais; Escolha (a) ou (b): (a) Cinco azagaias, (b) Qualquer arma simples corpo-a-corpo; Escolha (a) ou (b): (a) Pacote de sacerdote, (b) Pacote de explorador; E também: Cota de malha, Um símbolo sagrado'
  },
  {
    id_classe: 11,
    nome_classe: 'Feiticeiro',
    opcoes_equipamento_inicial: 'Escolha (a) ou (b): (a) Uma besta leve e 20 virotes, (b) Qualquer arma simples; Escolha (a) ou (b): (a) Uma bolsa de componentes, (b) Um foco arcano; Escolha (a) ou (b): (a) Pacote de aventureiro, (b) Pacote de explorador; E também: Duas adagas'
  },
  {
    id_classe: 12,
    nome_classe: 'Bruxo',
    opcoes_equipamento_inicial: 'Escolha (a) ou (b): (a) Uma besta leve e 20 virotes, (b) Qualquer arma simples; Escolha (a) ou (b): (a) Uma bolsa de componentes, (b) Um foco arcano; Escolha (a) ou (b): (a) Pacote de estudioso, (b) Pacote de aventureiro; E também: Armadura de couro, Qualquer arma simples, Duas adagas'
  }
];

async function checkAndPopulate() {
  try {
    // Conectar ao MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ Conectado ao MongoDB');

    // Verificar se já existem dados
    const existingCount = await ClassEquipment.countDocuments();
    console.log(`📊 Documentos existentes na coleção equip_class: ${existingCount}`);

    if (existingCount === 0) {
      console.log('📝 Populando banco de dados com dados das classes...');
      
      // Inserir dados
      await ClassEquipment.insertMany(classEquipmentData);
      console.log('✅ Dados inseridos com sucesso!');
    } else {
      console.log('ℹ️  Dados já existem no banco de dados');
    }

    // Verificar dados específicos
    const mago = await ClassEquipment.findOne({ id_classe: 2 });
    if (mago) {
      console.log('🧙‍♂️ Dados do Mago encontrados:');
      console.log(`   Nome: ${mago.nome_classe}`);
      console.log(`   Opções: ${mago.opcoes_equipamento_inicial.substring(0, 100)}...`);
    }

  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Desconectado do MongoDB');
  }
}

checkAndPopulate();
