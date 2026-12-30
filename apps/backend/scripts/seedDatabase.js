if (
  process.env.ALLOW_LOCAL_IMPORT !== "yes" ||
  !/^mongodb:\/\/127\.0\.0\.1:\d+\/arcane_local$/.test(process.env.MONGODB_URI)
)
  throw Error("Importação restrita ao banco local descartável");
const mongoose = require("mongoose");
async function seedRaces() {
  try {
    console.log("🗑️ Limpando dados existentes de raças...");

    // Conectar ao banco 'person' especificamente
    const personDb = mongoose.connection.useDb("arcane_local");
    const RacesCollection = personDb.collection("races");
    const RaceAttributesCollection = personDb.collection("race_attributes");
    const RaceAbilitiesCollection = personDb.collection("race_abilities");

    await RacesCollection.deleteMany({});
    await RaceAttributesCollection.deleteMany({});
    await RaceAbilitiesCollection.deleteMany({});

    console.log("📊 Inserindo dados de raças...");

    // Dados das raças (baseado no CSV raca_subraca.csv)
    const racesData = [
      { id: 1, raca_subraca: "Anão da Colina", deslocamento: "7,5 metros" },
      { id: 2, raca_subraca: "Anão da Montanha", deslocamento: "7,5 metros" },
      { id: 3, raca_subraca: "Alto Elfo", deslocamento: "9 metros" },
      { id: 4, raca_subraca: "Elfo da Floresta", deslocamento: "10,5 metros" },
      { id: 5, raca_subraca: "Elfo Negro (Drow)", deslocamento: "9 metros" },
      { id: 6, raca_subraca: "Halfling Pés Leves", deslocamento: "7,5 metros" },
      { id: 7, raca_subraca: "Halfling Robusto", deslocamento: "7,5 metros" },
      { id: 8, raca_subraca: "Humano (Padrão)", deslocamento: "9 metros" },
      { id: 9, raca_subraca: "Draconato", deslocamento: "9 metros" },
      { id: 10, raca_subraca: "Gnomo da Floresta", deslocamento: "7,5 metros" },
      { id: 11, raca_subraca: "Gnomo das Rochas", deslocamento: "7,5 metros" },
      { id: 12, raca_subraca: "Meio-Elfo", deslocamento: "9 metros" },
      { id: 13, raca_subraca: "Meio-Orc", deslocamento: "9 metros" },
      { id: 14, raca_subraca: "Tiefling", deslocamento: "9 metros" },
    ];

    await RacesCollection.insertMany(racesData);
    console.log(`✅ ${racesData.length} raças inseridas com sucesso!`);

    // Dados dos atributos (baseado no CSV atributo_traco.csv)
    const attributesData = [
      {
        id_raca: 1,
        aumento_atributo: "Constituição",
        bonus: "+2",
        traco_racial: "Traços do Anão",
      },
      {
        id_raca: 1,
        aumento_atributo: "Sabedoria",
        bonus: "+1",
        traco_racial: "Traços do Anão da Colina",
      },
      {
        id_raca: 2,
        aumento_atributo: "Constituição",
        bonus: "+2",
        traco_racial: "Traços do Anão",
      },
      {
        id_raca: 2,
        aumento_atributo: "Força",
        bonus: "+2",
        traco_racial: "Traços do Anão da Montanha",
      },
      {
        id_raca: 3,
        aumento_atributo: "Destreza",
        bonus: "+2",
        traco_racial: "Traços do Elfo",
      },
      {
        id_raca: 3,
        aumento_atributo: "Inteligência",
        bonus: "+1",
        traco_racial: "Traços do Alto Elfo",
      },
      {
        id_raca: 4,
        aumento_atributo: "Destreza",
        bonus: "+2",
        traco_racial: "Traços do Elfo",
      },
      {
        id_raca: 4,
        aumento_atributo: "Sabedoria",
        bonus: "+1",
        traco_racial: "Traços do Elfo da Floresta",
      },
      {
        id_raca: 5,
        aumento_atributo: "Destreza",
        bonus: "+2",
        traco_racial: "Traços do Elfo",
      },
      {
        id_raca: 5,
        aumento_atributo: "Carisma",
        bonus: "+1",
        traco_racial: "Traços do Elfo Negro (Drow)",
      },
      {
        id_raca: 6,
        aumento_atributo: "Destreza",
        bonus: "+2",
        traco_racial: "Traços do Halfling",
      },
      {
        id_raca: 6,
        aumento_atributo: "Carisma",
        bonus: "+1",
        traco_racial: "Traços do Halfling Pés Leves",
      },
      {
        id_raca: 7,
        aumento_atributo: "Destreza",
        bonus: "+2",
        traco_racial: "Traços do Halfling",
      },
      {
        id_raca: 7,
        aumento_atributo: "Constituição",
        bonus: "+1",
        traco_racial: "Traços do Halfling Robusto",
      },
      {
        id_raca: 8,
        aumento_atributo:
          "Força, Destreza, Constituição, Inteligência, Sabedoria, Carisma",
        bonus: "+1",
        traco_racial: "Traços do Humano",
      },
      {
        id_raca: 9,
        aumento_atributo: "Força",
        bonus: "+2",
        traco_racial: "Traços do Draconato",
      },
      {
        id_raca: 9,
        aumento_atributo: "Carisma",
        bonus: "+1",
        traco_racial: "Traços do Draconato",
      },
      {
        id_raca: 10,
        aumento_atributo: "Inteligência",
        bonus: "+2",
        traco_racial: "Traços do Gnomo",
      },
      {
        id_raca: 10,
        aumento_atributo: "Destreza",
        bonus: "+1",
        traco_racial: "Traços do Gnomo da Floresta",
      },
      {
        id_raca: 11,
        aumento_atributo: "Inteligência",
        bonus: "+2",
        traco_racial: "Traços do Gnomo",
      },
      {
        id_raca: 11,
        aumento_atributo: "Constituição",
        bonus: "+1",
        traco_racial: "Traços do Gnomo das Rochas",
      },
      {
        id_raca: 12,
        aumento_atributo: "Carisma",
        bonus: "+2",
        traco_racial: "Traços do Meio-Elfo",
      },
      {
        id_raca: 12,
        aumento_atributo: "(Duas outras à escolha)",
        bonus: "+1",
        traco_racial: "Traços do Meio-Elfo",
      },
      {
        id_raca: 13,
        aumento_atributo: "Força",
        bonus: "+2",
        traco_racial: "Traços do Meio-Orc",
      },
      {
        id_raca: 13,
        aumento_atributo: "Constituição",
        bonus: "+1",
        traco_racial: "Traços do Meio-Orc",
      },
      {
        id_raca: 14,
        aumento_atributo: "Carisma",
        bonus: "+2",
        traco_racial: "Traços do Tiefling",
      },
      {
        id_raca: 14,
        aumento_atributo: "Inteligência",
        bonus: "+1",
        traco_racial: "Traços do Tiefling",
      },
    ];

    await RaceAttributesCollection.insertMany(attributesData);
    console.log(
      `✅ ${attributesData.length} atributos de raça inseridos com sucesso!`,
    );

    // Dados das habilidades (baseado no CSV hab_prof_vant.csv)
    const abilitiesData = [
      {
        id_raca: 1,
        habilidades: "Tenacidade Anã (+1 PV por nível)",
        idiomas: "Comum, Anão",
        especializacao:
          "Proficiência com ferramentas (ferreiro, cervejeiro ou pedreiro)",
        proficiencia_arma:
          "Machado de batalha, machadinha, martelo leve, martelo de guerra",
        proficiencia_armadura: "N/A",
        proficiencia_pericia: "N/A",
        visao_escuro: "18 metros",
        vantagens: "Contra veneno (salvaguardas e resistência ao dano)",
      },
      {
        id_raca: 2,
        habilidades: "N/A",
        idiomas: "Comum, Anão",
        especializacao:
          "Proficiência com ferramentas (ferreiro, cervejeiro ou pedreiro)",
        proficiencia_arma:
          "Machado de batalha, machadinha, martelo leve, martelo de guerra",
        proficiencia_armadura: "Armaduras leves e médias",
        proficiencia_pericia: "N/A",
        visao_escuro: "18 metros",
        vantagens: "Contra veneno (salvaguardas e resistência ao dano)",
      },
      {
        id_raca: 3,
        habilidades: "Truque (de Mago, à escolha)",
        idiomas: "Comum, Élfico, 1 extra",
        especializacao: "N/A",
        proficiencia_arma: "Espada longa, espada curta, arco longo, arco curto",
        proficiencia_armadura: "N/A",
        proficiencia_pericia: "Percepção",
        visao_escuro: "18 metros",
        vantagens: "Contra ser enfeitiçado; Imunidade a sono mágico",
      },
      {
        id_raca: 4,
        habilidades: "Máscara da Natureza",
        idiomas: "Comum, Élfico",
        especializacao: "N/A",
        proficiencia_arma: "Espada longa, espada curta, arco longo, arco curto",
        proficiencia_armadura: "N/A",
        proficiencia_pericia: "Percepção",
        visao_escuro: "18 metros",
        vantagens: "Contra ser enfeitiçado; Imunidade a sono mágico",
      },
      {
        id_raca: 5,
        habilidades: "Magia Drow (globos de luz, fogo das fadas, escuridão)",
        idiomas: "Comum, Élfico",
        especializacao: "N/A",
        proficiencia_arma: "Rapieira, espada curta, besta de mão",
        proficiencia_armadura: "N/A",
        proficiencia_pericia: "Percepção",
        visao_escuro: "36 metros",
        vantagens: "Contra ser enfeitiçado; Imunidade a sono mágico",
      },
      {
        id_raca: 6,
        habilidades: "Sorte, Agilidade Halfling, Furtividade Natural",
        idiomas: "Comum, Halfling",
        especializacao: "N/A",
        proficiencia_arma: "N/A",
        proficiencia_armadura: "N/A",
        proficiencia_pericia: "N/A",
        visao_escuro: "N/A",
        vantagens: "Contra ser amedrontado",
      },
      {
        id_raca: 7,
        habilidades: "Sorte, Agilidade Halfling, Resiliência dos Robustos",
        idiomas: "Comum, Halfling",
        especializacao: "N/A",
        proficiencia_arma: "N/A",
        proficiencia_armadura: "N/A",
        proficiencia_pericia: "N/A",
        visao_escuro: "N/A",
        vantagens: "Contra ser amedrontado; Contra veneno",
      },
      {
        id_raca: 8,
        habilidades: "N/A",
        idiomas: "Comum, 1 extra",
        especializacao: "N/A",
        proficiencia_arma: "N/A",
        proficiencia_armadura: "N/A",
        proficiencia_pericia: "N/A",
        visao_escuro: "N/A",
        vantagens: "N/A",
      },
      {
        id_raca: 9,
        habilidades: "Arma de Sopro, Resistência a Dano",
        idiomas: "Comum, Dracônico",
        especializacao:
          "Ancestralidade Dracônica (determina o dano do sopro e resistência)",
        proficiencia_arma: "N/A",
        proficiencia_armadura: "N/A",
        proficiencia_pericia: "N/A",
        visao_escuro: "N/A",
        vantagens: "N/A",
      },
      {
        id_raca: 10,
        habilidades: "Ilusionista Nato, Falar com Feras Pequenas",
        idiomas: "Comum, Gnômico",
        especializacao: "N/A",
        proficiencia_arma: "N/A",
        proficiencia_armadura: "N/A",
        proficiencia_pericia: "N/A",
        visao_escuro: "18 metros",
        vantagens: "Em salvaguardas de Int, Sab e Car contra magia",
      },
      {
        id_raca: 11,
        habilidades: "Conhecimento de Artífice, Engenhoca",
        idiomas: "Comum, Gnômico",
        especializacao: "N/A",
        proficiencia_arma: "N/A",
        proficiencia_armadura: "N/A",
        proficiencia_pericia: "N/A",
        visao_escuro: "18 metros",
        vantagens: "Em salvaguardas de Int, Sab e Car contra magia",
      },
      {
        id_raca: 12,
        habilidades: "Versatilidade em Perícia",
        idiomas: "Comum, Élfico, 1 extra",
        especializacao: "N/A",
        proficiencia_arma: "N/A",
        proficiencia_armadura: "N/A",
        proficiencia_pericia: "2 à escolha",
        visao_escuro: "18 metros",
        vantagens: "Contra ser enfeitiçado; Imunidade a sono mágico",
      },
      {
        id_raca: 13,
        habilidades: "Resistência Implacável, Ataques Selvagens",
        idiomas: "Comum, Órquico",
        especializacao: "N/A",
        proficiencia_arma: "N/A",
        proficiencia_armadura: "N/A",
        proficiencia_pericia: "Intimidação",
        visao_escuro: "18 metros",
        vantagens: "N/A",
      },
      {
        id_raca: 14,
        habilidades:
          "Legado Infernal (taumaturgia, repreensão infernal, escuridão), Resistência a Fogo",
        idiomas: "Comum, Infernal",
        especializacao: "N/A",
        proficiencia_arma: "N/A",
        proficiencia_armadura: "N/A",
        proficiencia_pericia: "N/A",
        visao_escuro: "18 metros",
        vantagens: "N/A",
      },
    ];

    await RaceAbilitiesCollection.insertMany(abilitiesData);
    console.log(
      `✅ ${abilitiesData.length} habilidades de raça inseridas com sucesso!`,
    );

    console.log("🎉 Seed do banco de dados concluído com sucesso!");
  } catch {
    process.exitCode = 1;
    console.error("Verifique a configuração local");
    throw Error("Falha na importação");
  }
}

// Função principal
async function main() {
  try {
    console.log("🔌 Conectando ao MongoDB...");
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Conectado ao MongoDB!");

    await seedRaces();
  } catch {
    process.exitCode = 1;
    console.error("Verifique a configuração local");
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Desconectado do MongoDB");
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  main();
}

module.exports = { seedRaces };
