const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config({ path: './config.env' });

// Import routes
const authRoutes = require('./routes/auth');
const characterRoutes = require('./routes/characters');
const userRoutes = require('./routes/users');
const classRoutes = require('./routes/classes');
const raceRoutes = require('./routes/races');
const characterIconsRoutes = require('./routes/characterIcons');
const subclassRoutes = require('./routes/subclasses');
const classPericRoutes = require('./routes/classPeric');
const backgroundRoutes = require('./routes/backgrounds');
const equipmentRoutes = require('./routes/equipments');

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());

// Rate limiting - mais permissivo para desenvolvimento
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'development' ? 1000 : 100, // mais requisições em desenvolvimento
  message: 'Muitas tentativas, tente novamente em 15 minutos'
});
app.use(limiter);

// CORS configuration
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:8080',
    'http://localhost:8080',
    'http://localhost:8081', 
    'http://localhost:8082',
    'http://localhost:8083',
    'http://localhost:8084',
    'http://localhost:8085'
  ],
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ Conectado ao MongoDB com sucesso!');
})
.catch((error) => {
  console.error('❌ Erro ao conectar com MongoDB:', error);
  process.exit(1);
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/characters', characterRoutes);
app.use('/api/users', userRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/races', raceRoutes);
app.use('/api/character-icons', characterIconsRoutes);
app.use('/api/subclasses', subclassRoutes);
app.use('/api/class-peric', classPericRoutes);
app.use('/api/backgrounds', backgroundRoutes);
app.use('/api/equipments', equipmentRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Arcane Registry Backend está funcionando!',
    timestamp: new Date().toISOString()
  });
});

// MongoDB test endpoint
app.get('/api/test-mongodb', async (req, res) => {
  try {
    const User = require('./models/User');
    
    // Usar timestamp para email único
    const testEmail = `test-${Date.now()}@example.com`;
    
    // Testar conexão criando um usuário de teste
    const testUser = new User({
      name: 'Test User',
      email: testEmail,
      password: 'test123',
      isActive: true
    });
    
    await testUser.save();
    console.log('✅ Teste MongoDB: Usuário criado com sucesso');
    
    // Deletar o usuário de teste
    await User.deleteOne({ email: testEmail });
    console.log('✅ Teste MongoDB: Usuário de teste removido');
    
    res.json({
      status: 'OK',
      message: 'MongoDB está funcionando perfeitamente!',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Erro no teste MongoDB:', error);
    res.status(500).json({
      status: 'ERROR',
      message: 'Erro ao testar MongoDB',
      error: error.message
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Erro:', err.stack);
  res.status(500).json({ 
    message: 'Erro interno do servidor',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Algo deu errado'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Rota não encontrada' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📱 Frontend URL: ${process.env.FRONTEND_URL}`);
  console.log(`🌍 Ambiente: ${process.env.NODE_ENV}`);
});

module.exports = app;
