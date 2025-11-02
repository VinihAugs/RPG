const express = require('express');
const ClassEquipment = require('../models/ClassEquipment');
const BackgroundEquipment = require('../models/BackgroundEquipment');
const { parseEquipmentOptions, parseBackgroundEquipmentList } = require('../utils/equipmentParser');
const router = express.Router();

// DEBUG: listar documentos crus de equip_antc (sem filtro)
// @route GET /api/equipments/background
router.get('/background', async (_req, res) => {
  try {
    const total = await BackgroundEquipment.countDocuments();
    const docs = await BackgroundEquipment.find({}).limit(50);
    console.log('🔎 [equip_antc] total:', total);
    console.log('🔎 [equip_antc] exemplos:', docs.slice(0, 3));
    res.json({ success: true, count: total, data: docs });
  } catch (error) {
    console.error('❌ Erro ao listar equip_antc:', error);
    res.status(500).json({ success: false, message: 'Erro ao listar equip_antc' });
  }
});

// DEBUG HARD: acesso cru via driver nativo (sem modelos) ao DB 'equips' e collection 'equip_antc'
router.get('/debug/equip_antc_raw', async (_req, res) => {
  try {
    const { getEquipsConnection } = require('../db/connections');
    const equipsDb = getEquipsConnection();
    const native = equipsDb.db.collection('equip_antc');
    const docs = await native.find({}).limit(50).toArray();
    console.log('🧪 [RAW equip_antc] total retornado (lim 50):', docs.length);
    console.log('🧪 [RAW equip_antc] exemplos:', docs.slice(0,3));
    res.json({ success: true, count: docs.length, data: docs });
  } catch (error) {
    console.error('❌ RAW equip_antc error:', error);
    res.status(500).json({ success: false, message: 'RAW equip_antc error', error: String(error) });
  }
});

// @desc    Obter equipamentos por antecedente
// @route   GET /api/equipments/background/:id
// @access  Public
router.get('/background/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.query;
    console.log(`🔍 Buscando equipamentos do antecedente ID: ${id} ${name ? `(name: ${name})` : ''}`);
    
    // Verificar se o modelo está funcionando
    console.log('📋 Modelo BackgroundEquipment:', BackgroundEquipment);
    
    // Buscar dados do antecedente no banco de dados
    let backgroundData = await BackgroundEquipment.findOne({ id_antecedente: parseInt(id) });
    console.log('📊 Dados por ID encontrados no banco:', backgroundData);

    // Fallback por nome quando não encontrar por ID
    if (!backgroundData && name) {
      const searchedName = name.toString().trim();
      // 1) Tentativa direta (case sensitive)
      backgroundData = await BackgroundEquipment.findOne({ nome_antecedente: searchedName });
      // 2) Tentativa case-insensitive com regex
      if (!backgroundData) {
        backgroundData = await BackgroundEquipment.findOne({ nome_antecedente: new RegExp(`^${searchedName}$`, 'i') });
      }
      // 3) Tentativa acento-insensível via normalização em memória
      if (!backgroundData) {
        const all = await BackgroundEquipment.find({});
        const normalize = (s) => s?.toString().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
        const target = normalize(searchedName);
        backgroundData = all.find(doc => normalize(doc.nome_antecedente) === target);
      }
      console.log('📊 Dados por NOME encontrados no banco:', backgroundData);
    }
    
    if (!backgroundData) {
      console.log('❌ Antecedente não encontrado');
      // Tentar buscar todos os antecedentes para debug
      const allBackgrounds = await BackgroundEquipment.find({});
      console.log('📋 Todos os antecedentes no banco:', allBackgrounds);
      return res.status(404).json({
        success: false,
        message: 'Antecedente não encontrado'
      });
    }

    // Processar a lista de itens de equipamento (string separada por vírgulas)
    console.log('📝 Lista de itens:', backgroundData.lista_itens_equipamento);
    const fixed = parseBackgroundEquipmentList(backgroundData.lista_itens_equipamento);
    console.log('⚙️ Itens processados:', fixed);
    
    const data = {
      choices: [], // Antecedentes não têm escolhas A/B, apenas itens fixos
      fixed
    };
    
    console.log('✅ Resposta final:', data);
    res.json({
      success: true,
      data,
      count: data.choices.length + data.fixed.length
    });
  } catch (error) {
    console.error('❌ Erro ao buscar equipamentos do antecedente:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @desc    Obter equipamentos por classe
// @route   GET /api/equipments/class/:id
// @access  Public
router.get('/class/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Buscar dados da classe no banco de dados
    const classData = await ClassEquipment.findOne({ id_classe: parseInt(id) });
    
    if (!classData) {
      return res.status(404).json({
        success: false,
        message: 'Classe não encontrada'
      });
    }

    // Processar as opções de equipamento para converter em escolhas A/B
    const { choices, fixed } = parseEquipmentOptions(classData.opcoes_equipamento_inicial);
    
    const data = {
      choices,
      fixed
    };
    
    res.json({
      success: true,
      data,
      count: data.choices.length + data.fixed.length
    });
  } catch (error) {
    console.error('Erro ao buscar equipamentos da classe:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

// @desc    Obter opções de equipamento específico
// @route   GET /api/equipments/options/:choiceId
// @access  Public
router.get('/options/:choiceId', async (req, res) => {
  try {
    const { choiceId } = req.params;
    
    // Simular dados de opções específicas
    const optionsData = {
      'tools': [
        { id: 1, name: 'Ferramentas de Alfaiate', description: 'Agulhas, linha, tesoura', type: 'ferramenta' },
        { id: 2, name: 'Ferramentas de Carpinteiro', description: 'Martelo, serra, formão', type: 'ferramenta' },
        { id: 3, name: 'Ferramentas de Ferreiro', description: 'Bigorna, martelo, tenazes', type: 'ferramenta' },
        { id: 4, name: 'Ferramentas de Joalheiro', description: 'Lupa, pinças, lima', type: 'ferramenta' },
        { id: 5, name: 'Ferramentas de Oleiro', description: 'Torno, argila, espatulas', type: 'ferramenta' },
        { id: 6, name: 'Ferramentas de Tecelão', description: 'Tear, fios, agulhas', type: 'ferramenta' }
      ],
      'weapon': [
        { id: 1, name: 'Espada Longa', description: 'Arma versátil de combate corpo a corpo', type: 'arma' },
        { id: 2, name: 'Machado de Batalha', description: 'Arma pesada de combate corpo a corpo', type: 'arma' },
        { id: 3, name: 'Martelo de Guerra', description: 'Arma pesada de combate corpo a corpo', type: 'arma' },
        { id: 4, name: 'Lança', description: 'Arma de combate corpo a corpo com alcance', type: 'arma' }
      ],
      'armor': [
        { id: 1, name: 'Armadura de Couro', description: 'Armadura leve', type: 'armadura' },
        { id: 2, name: 'Cota de Malha', description: 'Armadura média', type: 'armadura' },
        { id: 3, name: 'Armadura de Placas', description: 'Armadura pesada', type: 'armadura' }
      ]
    };

    const options = optionsData[choiceId] || [];
    
    res.json({
      success: true,
      data: options,
      count: options.length
    });
  } catch (error) {
    console.error('Erro ao buscar opções de equipamento:', error);
    res.status(500).json({
      success: false,
      message: 'Erro interno do servidor'
    });
  }
});

module.exports = router;
