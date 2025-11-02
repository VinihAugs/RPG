/*
  Script: populateBackgroundEquipment.js
  Objetivo: Popular/atualizar a coleção equips.equip_antc a partir da coleção de antecedentes
            (tentativas de origem: DB 'person' collection 'antecedentes', ou DB atual 'arcane-registry' collection 'antecedentes').

  Uso:
    NODE_ENV=development node apps/backend/scripts/populateBackgroundEquipment.js

  Pré-requisito:
    - Variável MONGODB_URI em apps/backend/config.env apontando para o cluster Atlas
*/

const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.resolve(__dirname, '../config.env') });

const mongoose = require('mongoose');

function mapBackgroundToEquipAntc(doc) {
  const id = doc.id_antecedente ?? doc.id ?? doc.codigo ?? null;
  const name = doc.nome_antecedente ?? doc.nome ?? doc.name ?? null;
  const list = doc.lista_itens_equipamento ?? doc.equipamento ?? doc.lista_itens ?? '';
  const gold = doc.ouro_inicial_po ?? doc.ouro_inicial ?? 0;

  if (!id || !name) return null;

  return {
    id_antecedente: Number(id),
    nome_antecedente: String(name),
    lista_itens_equipamento: String(list || ''),
    ouro_inicial_po: Number(gold || 0)
  };
}

async function run() {
  console.log('🔌 Conectando ao MongoDB...');
  await mongoose.connect(process.env.MONGODB_URI, {
    // as opções abaixo são ignoradas em drivers recentes, mas mantidas para retrocompatibilidade
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  console.log('✅ Conectado');

  try {
    // DBs e coleções
    const dbArcane = mongoose.connection; // database conforme MONGODB_URI (ex: arcane-registry)
    const dbPerson = mongoose.connection.useDb('person', { useCache: true });
    const dbEquips = mongoose.connection.useDb('equips', { useCache: true });

    // Possíveis coleções de origem
    const candidates = [
      { db: dbPerson, collName: 'antecedentes' },
      { db: dbArcane, collName: 'antecedentes' },
      { db: dbArcane, collName: 'person.antecedentes' },
    ];

    let source = null;
    for (const c of candidates) {
      try {
        const count = await c.db.db.collection(c.collName).countDocuments();
        if (count > 0) {
          source = c;
          console.log(`🔎 Fonte detectada: db='${c.db.name}' collection='${c.collName}' (docs: ${count})`);
          break;
        }
      } catch (_e) {}
    }

    if (!source) {
      console.error('❌ Não foi possível localizar a coleção de antecedentes (origens testadas: person.antecedentes/antecedentes).');
      process.exit(1);
    }

    const srcColl = source.db.db.collection(source.collName);
    const docs = await srcColl.find({}).toArray();
    console.log(`📦 Antecedentes carregados: ${docs.length}`);

    const mapped = docs
      .map(mapBackgroundToEquipAntc)
      .filter(Boolean);

    console.log(`🧭 Mapeados com campos necessários: ${mapped.length}`);

    if (mapped.length === 0) {
      console.warn('⚠️ Nada para inserir/atualizar. Verifique se os antecedentes possuem ao menos id_antecedente e nome.');
      process.exit(0);
    }

    const bulk = mapped.map(doc => ({
      updateOne: {
        filter: { id_antecedente: doc.id_antecedente },
        update: { $set: doc },
        upsert: true
      }
    }));

    const target = dbEquips.db.collection('equip_antc');
    const result = await target.bulkWrite(bulk, { ordered: false });
    console.log('✅ Upsert concluído em equips.equip_antc:', result.result || result);
  } catch (error) {
    console.error('❌ Erro no script:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Desconectado');
  }
}

run();


