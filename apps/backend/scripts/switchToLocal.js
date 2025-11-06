const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, '../config.env');

let config = fs.readFileSync(configPath, 'utf8');

config = config.replace(
  /# Para desenvolvimento local \(comentado\)\n# MONGODB_URI=mongodb:\/\/vinicius:J3sus1%40%408@127\.0\.0\.1:27017\/admin\?authMechanism=SCRAM-SHA-256\n\n# Para produção \(MongoDB Atlas\)\nMONGODB_URI=mongodb\+srv:\/\/arcane-registry-cluster:<db_password>@arcane-registry-cluster\.un4qjas\.mongodb\.net\/\?retryWrites=true&w=majority&appName=arcane-registry-cluster/,
  `# Para desenvolvimento local
MONGODB_URI=mongodb://vinicius:J3sus1%40%408@127.0.0.1:27017/admin?authMechanism=SCRAM-SHA-256

# Para produção (MongoDB Atlas) - comentado
# MONGODB_URI=mongodb+srv://arcane-registry-cluster:<db_password>@arcane-registry-cluster.un4qjas.mongodb.net/?retryWrites=true&w=majority&appName=arcane-registry-cluster`
);

fs.writeFileSync(configPath, config);

console.log('✅ Configuração alterada para MongoDB local!');
console.log('📋 Agora você pode usar o banco local para desenvolvimento');
