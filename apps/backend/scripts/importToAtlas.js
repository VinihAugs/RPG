if (
  process.env.ALLOW_LOCAL_IMPORT !== "yes" ||
  !/^mongodb:\/\/127\.0\.0\.1:\d+\/arcane_local$/.test(process.env.MONGODB_URI)
)
  throw Error("Importação restrita ao banco local descartável");
require("dotenv").config({ path: "./.env" });
const mongoose = require("mongoose");
const fs = require("fs");

const main = async () => {
  try {
    console.log("🔌 Conectando ao MongoDB local...");
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Conectado ao MongoDB local!");

    // Verificar se o arquivo de dados existe
    if (!fs.existsSync("./data-export.json")) {
      process.exitCode = 1;
      console.error("Verifique a configuração local");
      console.log("Execute primeiro: node scripts/migrateToAtlas.js");
      return;
    }

    // Ler dados do arquivo
    const data = JSON.parse(fs.readFileSync("./data-export.json", "utf8"));
    console.log("📦 Dados carregados do arquivo:");
    console.log(`  - Classes: ${data.classes.length}`);
    console.log(`  - Raças: ${data.races.length}`);
    console.log(`  - Atributos de raça: ${data.raceAttributes.length}`);
    console.log(`  - Habilidades de raça: ${data.raceAbilities.length}`);

    // Conectar ao banco person no Atlas
    const personDb = mongoose.connection.useDb("arcane_local");

    console.log("\n🗑️ Limpando dados existentes no Atlas...");
    await personDb.collection("class").deleteMany({});
    await personDb.collection("races").deleteMany({});
    await personDb.collection("race_attributes").deleteMany({});
    await personDb.collection("race_abilities").deleteMany({});

    console.log("📊 Importando dados para o Atlas...");

    // Importar dados
    if (data.classes.length > 0) {
      await personDb.collection("class").insertMany(data.classes);
      console.log(`✅ ${data.classes.length} classes importadas!`);
    }

    if (data.races.length > 0) {
      await personDb.collection("races").insertMany(data.races);
      console.log(`✅ ${data.races.length} raças importadas!`);
    }

    if (data.raceAttributes.length > 0) {
      await personDb
        .collection("race_attributes")
        .insertMany(data.raceAttributes);
      console.log(
        `✅ ${data.raceAttributes.length} atributos de raça importados!`,
      );
    }

    if (data.raceAbilities.length > 0) {
      await personDb
        .collection("race_abilities")
        .insertMany(data.raceAbilities);
      console.log(
        `✅ ${data.raceAbilities.length} habilidades de raça importadas!`,
      );
    }

    console.log("\n📊 Verificação final no Atlas:");
    const collections = await personDb.db.listCollections().toArray();
    console.log(
      "Collections no banco person:",
      collections.map((c) => c.name),
    );

    // Contagem final
    for (const collection of collections) {
      const count = await personDb.collection(collection.name).countDocuments();
      console.log(`  ${collection.name}: ${count} documentos`);
    }

    console.log("\n🎉 Migração para MongoDB local concluída com sucesso!");
  } catch {
    process.exitCode = 1;
    console.error("Verifique a configuração local");
  } finally {
    console.log("\n🔌 Desconectado do MongoDB local");
    await mongoose.disconnect();
  }
};

main();
