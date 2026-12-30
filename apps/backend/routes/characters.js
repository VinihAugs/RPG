const {
  combat: calculateCombat,
} = require("../../../packages/domain/index.mjs");
const router = require("express").Router();
const { z } = require("zod");
const Character = require("../models/Character");
const { authenticateToken } = require("../middleware/auth");
const number = (min, max) => z.number().int().min(min).max(max);
const score = number(1, 30);
const title = z.string().trim().min(1).max(50);
const description = z.string().max(1000).optional();
const schema = z
  .object({
    name: title,
    race: title,
    class: title,
    level: number(1, 20).optional(),
    experience: number(0, 1e9).optional(),
    attributes: z
      .object({
        strength: score,
        dexterity: score,
        constitution: score,
        intelligence: score,
        wisdom: score,
        charisma: score,
      })
      .partial()
      .strict()
      .optional(),
    avatarUrl: z
      .string()
      .max(2048)
      .url()
      .startsWith("https://")
      .nullable()
      .optional(),
    alignment: title.nullable().optional(),
    background: description,
    notes: z.string().max(5000).optional(),
    equipment: z
      .array(
        z
          .object({
            name: title,
            type: title.optional(),
            description,
            quantity: number(1, 999),
          })
          .strict(),
      )
      .max(100)
      .optional(),
    spells: z
      .array(
        z
          .object({
            name: title,
            description,
            level: number(0, 9),
            prepared: z.boolean().optional(),
          })
          .strict(),
      )
      .max(100)
      .optional(),
  })
  .strict();
router.use(authenticateToken);
router.param("id", (req, res, next, id) => {
  if (!/^[a-f0-9]{24}$/i.test(id))
    return res.status(400).json({ message: "ID inválido" });
  next();
});
const owned = (req) => ({ _id: req.params.id, userId: req.user._id });
const missing = (res) =>
  res.status(404).json({ message: "Personagem não encontrado" });
router.get("/", async (req, res) => {
  const page = z
    .string()
    .regex(/^[1-9]\d{0,4}$/)
    .default("1")
    .parse(req.query.page);
  const characters = await Character.find({ userId: req.user._id })
    .sort({ createdAt: -1, _id: -1 })
    .skip((Number(page) - 1) * 30)
    .limit(31)
    .select("name race class level avatarUrl")
    .lean();
  res.json({
    characters: characters.slice(0, 30),
    count: Math.min(30, characters.length),
    more: characters.length > 30,
  });
});
router.post("/", async (req, res) => {
  const character = await Character.create({
    ...schema.parse(req.body),
    userId: req.user._id,
  });
  res.status(201).json({ message: "Criado", character });
});
router.delete("/:id", async (req, res) => {
  if (!(await Character.findOneAndDelete(owned(req)))) return missing(res);
  res.json({ message: "Excluído" });
});
router.get("/:id", async (req, res) => {
  const character = await Character.findOne(owned(req));
  return character ? res.json({ character }) : missing(res);
});
const patch = schema
  .partial()
  .extend({
    combat: z
      .object({ currentHp: number(0, 100) })
      .strict()
      .optional(),
    version: number(0, Number.MAX_SAFE_INTEGER).optional(),
  })
  .refine((data) => Object.keys(data).some((k) => k !== "version"));
function edit(action) {
  return async (req, res) => {
    const character = await Character.findOne(owned(req));
    if (!character) return missing(res);
    if (action === "edit") {
      const { attributes, combat, version, ...data } = patch.parse(req.body);
      if (version !== undefined && version !== (character.__v ?? 0))
        return res
          .status(409)
          .json({ message: "Ficha alterada. Recarregue a página." });
      character.set(data);
      Object.assign(character.attributes, attributes);
      if (combat) {
        if (
          combat.currentHp >
          calculateCombat(character.class, character.attributes).maxHp
        )
          return res.status(400).json({ message: "Vida acima do máximo" });
        character.combat.currentHp = combat.currentHp;
      }
    } else {
      const { amount } = z
        .object({ amount: number(1, 10000) })
        .strict()
        .parse(req.body);
      character.combat.currentHp = Math.max(
        0,
        character.combat.currentHp + (action === "heal" ? amount : -amount),
      );
    }
    await character.save();
    res.json({ message: "Atualizado", character });
  };
}
router.put("/:id", edit("edit"));
for (const action of ["heal", "damage"])
  router.post("/:id/" + action, edit(action));
module.exports = router;
