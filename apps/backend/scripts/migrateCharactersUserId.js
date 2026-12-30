require('dotenv').config({ path: './config.env' });
const mongoose = require('mongoose');

// Uso:
//  node scripts/migrateCharactersUserId.js <OLD_USER_ID> <NEW_USER_ID>
// ou com variáveis de ambiente:
//  OLD_USER_ID=... NEW_USER_ID=... node scripts/migrateCharactersUserId.js

async function main() {
  const oldId = process.env.OLD_USER_ID || process.argv[2];
  const newId = process.env.NEW_USER_ID || process.argv[3];

  if (!oldId || !newId) {
    console.error('\n❌ Informe OLD_USER_ID e NEW_USER_ID (args ou env).');
    console.error('Exemplos:');
    console.error('  node scripts/migrateCharactersUserId.js 68f9707146a5803e670e294d 6903b8aff229ca4fcee1f0f2');
    console.error('  OLD_USER_ID=68f... NEW_USER_ID=6903... node scripts/migrateCharactersUserId.js');
    process.exit(1);
  }

  try {
    console.log('🔌 Conectando ao MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Conectado!');

    // database lógico "test"
    const testDb = mongoose.connection.useDb('test');
    const characters = testDb.collection('characters');

    const { ObjectId } = mongoose.Types;
    const oldObjectId = ObjectId.createFromHexString(oldId);
    const newObjectId = ObjectId.createFromHexString(newId);

    const totalOld = await characters.countDocuments({ userId: oldObjectId });
    console.log(`📊 Personagens com userId antigo (${oldId}): ${totalOld}`);

    if (totalOld === 0) {
      console.log('ℹ️ Nada para migrar. Encerrando.');
      return;
    }

    const res = await characters.updateMany(
      { userId: oldObjectId },
      { $set: { userId: newObjectId } }
    );

    console.log(`✅ Migração concluída. Modificados: ${res.modifiedCount}`);

    const totalNew = await characters.countDocuments({ userId: newObjectId });
    console.log(`📊 Total agora com userId novo (${newId}): ${totalNew}`);
  } catch (err) {
    console.error('❌ Erro na migração:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Desconectado do MongoDB');
  }
}

main();


