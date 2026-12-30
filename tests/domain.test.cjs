const test = require("node:test");
const assert = require("node:assert/strict");
const {
  modifier,
  combat,
  roll,
  dice,
} = require("../packages/domain/index.mjs");
test("modificadores e combate", () => {
  assert.equal(modifier(9), -1);
  assert.equal(modifier(20), 5);
  assert.deepEqual(combat("Mago", { dexterity: 9, constitution: 14 }), {
    maxHp: 8,
    armorClass: 9,
  });
});
test("intervalos, soma e limites", () => {
  for (const sides of dice) {
    assert.equal(roll(sides, 1, 0, () => 0).total, 1);
    assert.equal(roll(sides, 2, -1, () => 0.99999).total, 2 * sides - 1);
  }
  for (const args of [[3], [4, 0], [4, 1.1], [6, 21], [8, 1, 101]])
    assert.throws(() => roll(...args), RangeError);
});
