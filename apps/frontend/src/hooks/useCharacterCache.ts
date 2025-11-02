import { useCallback } from 'react';

const CACHE_KEY = 'characterCreationData';

export const useCharacterCache = () => {
  const saveCharacterDataToCache = useCallback((data: any) => {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Erro ao salvar dados no cache:', error);
    }
  }, []);

  const loadCharacterDataFromCache = useCallback(() => {
    try {
      const cachedData = localStorage.getItem(CACHE_KEY);
      return cachedData ? JSON.parse(cachedData) : null;
    } catch (error) {
      console.error('Erro ao carregar dados do cache:', error);
      return null;
    }
  }, []);

  const clearCharacterCache = useCallback(() => {
    try {
      localStorage.removeItem(CACHE_KEY);
    } catch (error) {
      console.error('Erro ao limpar cache:', error);
    }
  }, []);

  return {
    saveCharacterDataToCache,
    loadCharacterDataFromCache,
    clearCharacterCache,
  };
};
