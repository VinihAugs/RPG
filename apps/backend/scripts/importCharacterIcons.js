if (
  process.env.ALLOW_LOCAL_IMPORT !== "yes" ||
  !/^mongodb:\/\/127\.0\.0\.1:\d+\/arcane_local$/.test(process.env.MONGODB_URI)
)
  throw Error("Importação restrita ao banco local descartável");
require("dotenv").config({ path: "./.env" });
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const main = async () => {
  try {
    console.log("🔌 Conectando ao MongoDB local...");
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Conectado ao MongoDB local!");

    // Caminho para o arquivo CSV
    const csvPath = path.join(__dirname, "icon_default(Planilha1).csv");

    if (!fs.existsSync(csvPath)) {
      process.exitCode = 1;
      console.error("Verifique a configuração local");
      return;
    }

    console.log("📄 Lendo arquivo CSV...");
    const csvContent = fs.readFileSync(csvPath, "utf8");
    const lines = csvContent
      .split("\n")
      .filter((line) => line.trim() && !line.startsWith(";;;"));

    console.log(`📊 Encontradas ${lines.length} linhas no CSV`);

    // Conectar ao banco person
    const personDb = mongoose.connection.useDb("arcane_local");
    const CharacterIconsCollection = personDb.collection("character_icons");

    console.log("🗑️ Limpando dados existentes de character_icons...");
    await CharacterIconsCollection.deleteMany({});

    console.log("📊 Processando dados do CSV...");
    const iconsData = [];

    // Pular o cabeçalho (primeira linha)
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line || line.startsWith(";;;")) continue;

      const [id_raca, id_classe, genero, imagem_arquivo_placeholder] =
        line.split(";");

      if (id_raca && id_classe && genero && imagem_arquivo_placeholder) {
        iconsData.push({
          id_raca: parseInt(id_raca),
          id_classe: parseInt(id_classe),
          genero: genero.trim(),
          imagem_arquivo_placeholder: imagem_arquivo_placeholder.trim(),
        });
      }
    }

    console.log(`📦 Processados ${iconsData.length} ícones de personagem`);

    if (iconsData.length > 0) {
      console.log("📊 Inserindo dados no MongoDB local...");
      await CharacterIconsCollection.insertMany(iconsData);
      console.log(
        `✅ ${iconsData.length} ícones de personagem inseridos com sucesso!`,
      );
    }

    console.log("\n📊 Verificação final:");
    const count = await CharacterIconsCollection.countDocuments();
    console.log(`Total de ícones no banco: ${count}`);

    // Mostrar alguns exemplos
    const examples = await CharacterIconsCollection.find({}).limit(5).toArray();
    console.log("\n🎲 Exemplos de ícones inseridos:");
    examples.forEach((icon) => {
      console.log(
        `  - Raça ${icon.id_raca}, Classe ${icon.id_classe}, ${icon.genero}: ${icon.imagem_arquivo_placeholder}`,
      );
    });

    console.log("\n🎉 Importação de ícones concluída com sucesso!");
  } catch {
    process.exitCode = 1;
    console.error("Verifique a configuração local");
  } finally {
    console.log("\n🔌 Desconectado do MongoDB local");
    await mongoose.disconnect();
  }
};

main();
