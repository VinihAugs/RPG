const express = require('express');
const { body, validationResult } = require('express-validator');
const Wallet = require('../models/Wallet');
const Transaction = require('../models/Transaction');
const PurchasedItem = require('../models/PurchasedItem');
const Character = require('../models/Character');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Obter ou criar wallet do personagem
router.get('/character/:characterId', authenticateToken, async (req, res) => {
  try {
    const { characterId } = req.params;

    // Verificar se o personagem pertence ao usuário
    const character = await Character.findOne({
      _id: characterId,
      userId: req.user._id
    });

    if (!character) {
      return res.status(404).json({
        message: 'Personagem não encontrado'
      });
    }

    // Buscar ou criar wallet
    let wallet = await Wallet.findOne({
      userId: req.user._id,
      characterId: characterId
    });

    if (!wallet) {
      // Criar wallet com saldo inicial de 500 PO
      wallet = new Wallet({
        userId: req.user._id,
        characterId: characterId,
        balance: 500
      });
      await wallet.save();

      // Criar transação inicial
      const initialTransaction = new Transaction({
        userId: req.user._id,
        characterId: characterId,
        walletId: wallet._id,
        type: 'deposit',
        amount: 500,
        balanceBefore: 0,
        balanceAfter: 500,
        description: 'Saldo inicial'
      });
      await initialTransaction.save();
    }

    res.json({
      success: true,
      wallet: {
        _id: wallet._id,
        balance: wallet.balance,
        characterId: wallet.characterId,
        createdAt: wallet.createdAt,
        updatedAt: wallet.updatedAt
      }
    });
  } catch (error) {
    console.error('Erro ao buscar wallet:', error);
    res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
});

// Depositar moedas
router.post('/character/:characterId/deposit', [
  authenticateToken,
  body('amount').isInt({ min: 1 }).withMessage('Valor deve ser um número inteiro maior que zero')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Dados inválidos',
        errors: errors.array()
      });
    }

    const { characterId } = req.params;
    const { amount } = req.body;

    // Verificar se o personagem pertence ao usuário
    const character = await Character.findOne({
      _id: characterId,
      userId: req.user._id
    });

    if (!character) {
      return res.status(404).json({
        message: 'Personagem não encontrado'
      });
    }

    // Buscar ou criar wallet
    let wallet = await Wallet.findOne({
      userId: req.user._id,
      characterId: characterId
    });

    if (!wallet) {
      wallet = new Wallet({
        userId: req.user._id,
        characterId: characterId,
        balance: 0
      });
    }

    const balanceBefore = wallet.balance;
    wallet.balance += amount;
    await wallet.save();

    // Criar transação
    const transaction = new Transaction({
      userId: req.user._id,
      characterId: characterId,
      walletId: wallet._id,
      type: 'deposit',
      amount: amount,
      balanceBefore: balanceBefore,
      balanceAfter: wallet.balance,
      description: `Depósito de ${amount} PO`
    });
    await transaction.save();

    res.json({
      success: true,
      message: 'Depósito realizado com sucesso',
      wallet: {
        balance: wallet.balance
      },
      transaction: transaction
    });
  } catch (error) {
    console.error('Erro ao depositar:', error);
    res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
});

// Retirar moedas
router.post('/character/:characterId/withdraw', [
  authenticateToken,
  body('amount').isInt({ min: 1 }).withMessage('Valor deve ser um número inteiro maior que zero')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Dados inválidos',
        errors: errors.array()
      });
    }

    const { characterId } = req.params;
    const { amount } = req.body;

    // Verificar se o personagem pertence ao usuário
    const character = await Character.findOne({
      _id: characterId,
      userId: req.user._id
    });

    if (!character) {
      return res.status(404).json({
        message: 'Personagem não encontrado'
      });
    }

    // Buscar wallet
    const wallet = await Wallet.findOne({
      userId: req.user._id,
      characterId: characterId
    });

    if (!wallet) {
      return res.status(404).json({
        message: 'Wallet não encontrada'
      });
    }

    if (wallet.balance < amount) {
      return res.status(400).json({
        message: 'Saldo insuficiente',
        balance: wallet.balance
      });
    }

    const balanceBefore = wallet.balance;
    wallet.balance -= amount;
    await wallet.save();

    // Criar transação
    const transaction = new Transaction({
      userId: req.user._id,
      characterId: characterId,
      walletId: wallet._id,
      type: 'withdraw',
      amount: amount,
      balanceBefore: balanceBefore,
      balanceAfter: wallet.balance,
      description: `Retirada de ${amount} PO`
    });
    await transaction.save();

    res.json({
      success: true,
      message: 'Retirada realizada com sucesso',
      wallet: {
        balance: wallet.balance
      },
      transaction: transaction
    });
  } catch (error) {
    console.error('Erro ao retirar:', error);
    res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
});

// Obter histórico de transações
router.get('/character/:characterId/transactions', authenticateToken, async (req, res) => {
  try {
    const { characterId } = req.params;
    const { limit = 50, page = 1 } = req.query;

    // Verificar se o personagem pertence ao usuário
    const character = await Character.findOne({
      _id: characterId,
      userId: req.user._id
    });

    if (!character) {
      return res.status(404).json({
        message: 'Personagem não encontrado'
      });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const transactions = await Transaction.find({
      userId: req.user._id,
      characterId: characterId
    })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip)
      .lean();

    const total = await Transaction.countDocuments({
      userId: req.user._id,
      characterId: characterId
    });

    res.json({
      success: true,
      transactions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Erro ao buscar transações:', error);
    res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
});

// Comprar itens
router.post('/character/:characterId/purchase', [
  authenticateToken,
  body('items').isArray({ min: 1 }).withMessage('Deve ter pelo menos um item'),
  body('items.*.name').notEmpty().withMessage('Nome do item é obrigatório'),
  body('items.*.price').isNumeric().withMessage('Preço deve ser um número'),
  body('items.*.quantity').optional().isInt({ min: 1 }).withMessage('Quantidade deve ser um inteiro maior que zero')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Dados inválidos',
        errors: errors.array()
      });
    }

    const { characterId } = req.params;
    const { items } = req.body;

    // Verificar se o personagem pertence ao usuário
    const character = await Character.findOne({
      _id: characterId,
      userId: req.user._id
    });

    if (!character) {
      return res.status(404).json({
        message: 'Personagem não encontrado'
      });
    }

    // Buscar wallet
    let wallet = await Wallet.findOne({
      userId: req.user._id,
      characterId: characterId
    });

    if (!wallet) {
      wallet = new Wallet({
        userId: req.user._id,
        characterId: characterId,
        balance: 500
      });
      await wallet.save();
    }

    // Calcular total
    const totalCost = items.reduce((sum, item) => {
      return sum + (item.price * (item.quantity || 1));
    }, 0);

    if (wallet.balance < totalCost) {
      return res.status(400).json({
        message: 'Saldo insuficiente',
        balance: wallet.balance,
        required: totalCost
      });
    }

    // Atualizar saldo
    const balanceBefore = wallet.balance;
    wallet.balance -= totalCost;
    await wallet.save();

    // Criar transação
    const transaction = new Transaction({
      userId: req.user._id,
      characterId: characterId,
      walletId: wallet._id,
      type: 'purchase',
      amount: totalCost,
      balanceBefore: balanceBefore,
      balanceAfter: wallet.balance,
      description: `Compra de ${items.length} item(ns)`,
      items: items.map(item => ({
        name: item.name,
        index: item.index || '',
        price: item.price,
        quantity: item.quantity || 1
      }))
    });
    await transaction.save();

    // Criar itens comprados
    const purchasedItems = await Promise.all(
      items.map(async (item) => {
        const purchasedItem = new PurchasedItem({
          userId: req.user._id,
          characterId: characterId,
          transactionId: transaction._id,
          name: item.name,
          index: item.index || '',
          url: item.url || '',
          price: item.price,
          cost: item.cost || '',
          weight: item.weight || null,
          category: item.category || 'Geral',
          description: item.description || '',
          quantity: item.quantity || 1
        });
        return await purchasedItem.save();
      })
    );

    res.json({
      success: true,
      message: 'Compra realizada com sucesso',
      wallet: {
        balance: wallet.balance
      },
      transaction: transaction,
      items: purchasedItems
    });
  } catch (error) {
    console.error('Erro ao comprar itens:', error);
    res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
});

// Obter itens comprados do personagem
router.get('/character/:characterId/items', authenticateToken, async (req, res) => {
  try {
    const { characterId } = req.params;
    const { sold = false } = req.query;

    // Verificar se o personagem pertence ao usuário
    const character = await Character.findOne({
      _id: characterId,
      userId: req.user._id
    });

    if (!character) {
      return res.status(404).json({
        message: 'Personagem não encontrado'
      });
    }

    const query = {
      userId: req.user._id,
      characterId: characterId
    };

    if (sold === 'true') {
      query.sold = true;
    } else if (sold === 'false') {
      query.sold = false;
    }

    const items = await PurchasedItem.find(query)
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      items,
      count: items.length
    });
  } catch (error) {
    console.error('Erro ao buscar itens comprados:', error);
    res.status(500).json({
      message: 'Erro interno do servidor'
    });
  }
});

module.exports = router;

