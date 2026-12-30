const fs = require('fs');
const path = require('path');

// Caminho para a collection
const collectionPath = 'c:\\Users\\vini1\\Downloads\\API_collection\\collection.postman.json';

try {
  // Ler o arquivo
  const data = fs.readFileSync(collectionPath, 'utf8');
  const collection = JSON.parse(data);
  
  console.log('=== ANÁLISE DA COLLECTION POSTMAN ===\n');
  
  // Informações básicas
  console.log('📋 Nome da Collection:', collection.info?.name || 'N/A');
  console.log('📝 Descrição:', collection.info?.description || 'N/A');
  console.log('📊 Total de Items:', collection.item?.length || 0);
  console.log('\n');
  
  // Listar todos os endpoints
  console.log('🔗 ENDPOINTS ENCONTRADOS:\n');
  
  function analyzeItems(items, level = 0) {
    items.forEach((item, index) => {
      const indent = '  '.repeat(level);
      
      if (item.request) {
        // É um endpoint
        const method = item.request.method || 'GET';
        const url = item.request.url?.raw || item.request.url || 'N/A';
        console.log(`${indent}${index + 1}. [${method}] ${item.name}`);
        console.log(`${indent}   URL: ${url}`);
        
        // Headers
        if (item.request.header && item.request.header.length > 0) {
          console.log(`${indent}   Headers: ${item.request.header.length} headers`);
        }
        
        // Body
        if (item.request.body) {
          console.log(`${indent}   Body: ${item.request.body.mode || 'N/A'}`);
        }
        
        console.log('');
      } else if (item.item) {
        // É uma pasta
        console.log(`${indent}📁 ${item.name} (${item.item.length} items)`);
        analyzeItems(item.item, level + 1);
      }
    });
  }
  
  if (collection.item) {
    analyzeItems(collection.item);
  }
  
  // Variáveis de ambiente
  if (collection.variable && collection.variable.length > 0) {
    console.log('\n🔧 VARIÁVEIS DE AMBIENTE:');
    collection.variable.forEach((variable, index) => {
      console.log(`${index + 1}. ${variable.key}: ${variable.value || 'N/A'}`);
    });
  }
  
  // Eventos
  if (collection.event && collection.event.length > 0) {
    console.log('\n⚡ EVENTOS:');
    collection.event.forEach((event, index) => {
      console.log(`${index + 1}. ${event.listen}: ${event.script?.exec?.length || 0} linhas`);
    });
  }
  
} catch (error) {
  console.error('❌ Erro ao analisar a collection:', error.message);
}
