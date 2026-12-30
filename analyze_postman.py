import json
import os

# Caminho para a collection
collection_path = r'c:\Users\vini1\Downloads\API_collection\collection.postman.json'

try:
    with open(collection_path, 'r', encoding='utf-8') as f:
        collection = json.load(f)
    
    print('=== ANÁLISE DA COLLECTION POSTMAN ===\n')
    
    # Informações básicas
    print(f'📋 Nome: {collection.get("info", {}).get("name", "N/A")}')
    print(f'📝 Descrição: {collection.get("info", {}).get("description", "N/A")}')
    print(f'📊 Total de Items: {len(collection.get("item", []))}')
    print('\n')
    
    # Função para analisar items recursivamente
    def analyze_items(items, level=0):
        indent = '  ' * level
        for i, item in enumerate(items):
            if 'request' in item:
                # É um endpoint
                method = item['request'].get('method', 'GET')
                url = item['request'].get('url', {})
                if isinstance(url, dict):
                    url_str = url.get('raw', str(url))
                else:
                    url_str = str(url)
                
                print(f'{indent}{i+1}. [{method}] {item.get("name", "N/A")}')
                print(f'{indent}   URL: {url_str}')
                
                # Headers
                headers = item['request'].get('header', [])
                if headers:
                    print(f'{indent}   Headers: {len(headers)} headers')
                
                # Body
                body = item['request'].get('body', {})
                if body:
                    print(f'{indent}   Body: {body.get("mode", "N/A")}')
                
                print('')
                
            elif 'item' in item:
                # É uma pasta
                print(f'{indent}📁 {item.get("name", "N/A")} ({len(item["item"])} items)')
                analyze_items(item['item'], level + 1)
    
    # Analisar todos os items
    if 'item' in collection:
        analyze_items(collection['item'])
    
    # Variáveis
    variables = collection.get('variable', [])
    if variables:
        print('\n🔧 VARIÁVEIS:')
        for var in variables:
            print(f'  - {var.get("key", "N/A")}: {var.get("value", "N/A")}')
    
    print('\n✅ Análise concluída!')
    
except Exception as e:
    print(f'❌ Erro: {e}')
