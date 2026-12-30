const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();
for (const key of ["id", "id_raca", "id_classe", "genero"])
  router.param(key, (req, res, next, value) => {
    if (!(key === "genero" ? /^[a-zA-Z_-]{1,30}$/ : /^\d{1,8}$/).test(value))
      return res.status(400).json({ message: "Parâmetro inválido" });
    next();
  });

// @route   GET /api/classes
// @desc    Buscar todas as classes de personagem
// @access  Public
router.get("/", async (req, res, next) => {
  try {
    // Conectar ao banco 'person' especificamente
    const personDb = mongoose.connection.useDb("person", { useCache: true });
    const ClassCollection = personDb.collection("class");

    const classes = await ClassCollection.find({}).sort({ id: 1 }).toArray();

    res.json({
      success: true,
      data: classes,
      count: classes.length,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/classes/:id
// @desc    Buscar uma classe específica por ID
// @access  Public
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    // Conectar ao banco 'person' especificamente
    const personDb = mongoose.connection.useDb("person", { useCache: true });
    const ClassCollection = personDb.collection("class");

    const characterClass = await ClassCollection.findOne({ id: parseInt(id) });

    if (!characterClass) {
      return res.status(404).json({
        success: false,
        message: "Classe não encontrada",
      });
    }

    res.json({
      success: true,
      data: characterClass,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
