if (
  process.env.ALLOW_LOCAL_IMPORT !== "yes" ||
  !/^mongodb:\/\/127\.0\.0\.1:\d+\/arcane_local$/.test(process.env.MONGODB_URI)
)
  throw Error("Importação restrita ao banco local descartável");
require("dotenv").config({ path: "./.env" });
const mongoose = require("mongoose");

const main = async () => {
  try {
    console.log("🔌 Conectando ao MongoDB local...");
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Conectado ao MongoDB local!");

    // Conectar ao banco person local
    const personDb = mongoose.connection.useDb("arcane_local");

    console.log("📊 Coletando dados do banco local...");

    // Coletar todos os dados
    const classes = await personDb.collection("class").find({}).toArray();
    const races = await personDb.collection("races").find({}).toArray();
    const raceAttributes = await personDb
      .collection("race_attributes")
      .find({})
      .toArray();
    const raceAbilities = await personDb
      .collection("race_abilities")
      .find({})
      .toArray();

    console.log(`📦 Dados coletados:`);
    console.log(`  - Classes: ${classes.length}`);
    console.log(`  - Raças: ${races.length}`);
    console.log(`  - Atributos de raça: ${raceAttributes.length}`);
    console.log(`  - Habilidades de raça: ${raceAbilities.length}`);

    // Salvar dados em arquivo JSON para migração
    const fs = require("fs");
    const dataToExport = {
      classes,
      races,
      raceAttributes,
      raceAbilities,
      exportedAt: new Date().toISOString(),
    };

    fs.writeFileSync(
      "./data-export.json",
      JSON.stringify(dataToExport, null, 2),
    );
    console.log("💾 Dados exportados para data-export.json");
  } catch {
    process.exitCode = 1;
    console.error("Verifique a configuração local");
  } finally {
    console.log("\n🔌 Desconectado do MongoDB local");
    await mongoose.disconnect();
  }
};

main();
