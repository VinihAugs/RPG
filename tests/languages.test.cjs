const test = require("node:test");
const assert = require("node:assert/strict");
const { raceIds, classIds } = require("../packages/domain/index.mjs");
const messages = require("./messages.cjs");
const pt = messages("pt-BR");
for (const locale of ["pt-BR", "en", "ja"])
  test("Required translations and placeholders " + locale, () => {
    const data = messages(locale);
    assert.deepEqual(Object.keys(data).sort(), Object.keys(pt).sort());
    for (const [key, value] of Object.entries(data)) {
      assert.ok(value.trim(), key);
      const variables = (v) => v.match(/{{[^}]+}}/g)?.sort() || [];
      assert.deepEqual(variables(value), variables(pt[key]), key);
    }
    for (const id of Object.keys(classIds)) assert.ok(data["class." + id]);
    for (const id of Object.keys(raceIds)) assert.ok(data["race." + id]);
    for (const k of [
      "auth.login",
      "characters.create",
      "common.language",
      "sheet.hp",
      "dice.total",
      "common.denied",
      "sheet.equipment",
      "sheet.spells",
      "sheet.notes",
    ])
      assert.ok(data[k]);
  });
