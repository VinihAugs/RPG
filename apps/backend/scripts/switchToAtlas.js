const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, '../config.env');

// Ler o arquivo atual
let config = fs.readFileSync(configPath, 'utf8');

// Substituir a configuração local pela do Atlas
config = config.replace(
  /# Para desenvolvimento local \(comentado\)\n# MONGODB_URI=mongodb:\/\/vinicius:J3sus1%40%408@127\.0\.0\.1:27017\/admin\?authMechanism=SCRAM-SHA-256\n\n# Para produção \(MongoDB Atlas\)\nMONGODB_URI=mongodb\+srv:\/\/arcane-registry-cluster:<db_password>@arcane-registry-cluster\.un4qjas\.mongodb\.net\/\?retryWrites=true&w=majority&appName=arcane-registry-cluster/,
  `# Para desenvolvimento local (comentado)
# MONGODB_URI=mongodb://vinicius:J3sus1%40%408@127.0.0.1:27017/admin?authMechanism=SCRAM-SHA-256

# Para produção (MongoDB Atlas)
MONGODB_URI=mongodb+srv://arcane-registry-cluster:<db_password>@arcane-registry-cluster.un4qjas.mongodb.net/?retryWrites=true&w=majority&appName=arcane-registry-cluster`
);

// Salvar o arquivo
fs.writeFileSync(configPath, config);

console.log('✅ Configuração alterada para MongoDB Atlas!');
console.log('⚠️  Lembre-se de substituir <db_password> pela senha real!');
console.log('📋 Próximos passos:');
console.log('1. Edite config.env e substitua <db_password> pela senha real');
console.log('2. Execute: node scripts/testAtlasConnection.js');
console.log('3. Execute: node scripts/importToAtlas.js');
