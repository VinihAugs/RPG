require('dotenv').config({ path: './config.env' });
const mongoose = require('mongoose');

const main = async () => {
  try {
    console.log('🔌 Testando conexão com MongoDB Atlas...');
    console.log('URI:', process.env.MONGODB_URI.replace(/\/\/.*@/, '//***:***@'));
    
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Conectado ao MongoDB Atlas com sucesso!');

    // Testar banco person
    const personDb = mongoose.connection.useDb('person');
    const collections = await personDb.db.listCollections().toArray();
    
    console.log('\n📊 Collections encontradas no banco person:');
    for (const collection of collections) {
      const count = await personDb.collection(collection.name).countDocuments();
      console.log(`  - ${collection.name}: ${count} documentos`);
    }
    
    // Testar uma query simples
    const classes = await personDb.collection('class').find({}).limit(3).toArray();
    console.log('\n🎲 Exemplo de classes:');
    classes.forEach(cls => {
      console.log(`  - ${cls.name_class} (ID: ${cls.id})`);
    });
    
    console.log('\n🎉 Teste de conexão concluído com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro na conexão:', error.message);
    
    if (error.message.includes('authentication failed')) {
      console.log('\n💡 Dicas para resolver:');
      console.log('1. Verifique o username e password no MongoDB Atlas');
      console.log('2. Confirme que o usuário tem permissões de leitura/escrita');
    }
    
    if (error.message.includes('network')) {
      console.log('\n💡 Dicas para resolver:');
      console.log('1. Verifique se o IP está liberado no Network Access');
      console.log('2. Adicione 0.0.0.0/0 para permitir acesso de qualquer lugar');
    }
    
  } finally {
    console.log('\n🔌 Desconectando...');
    await mongoose.disconnect();
  }
};

main();
