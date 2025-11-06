// API Client para o backend MongoDB
const API_BASE_URL = 'http://localhost:3001/api';

// Tipos de dados
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  lastLogin?: string;
  createdAt: string;
}

export interface Character {
  _id: string;
  userId: string;
  name: string;
  race: string;
  class: string;
  subclass?: string;
  level: number;
  experience: number;
  attributes: {
    strength: number;
    dexterity: number;
    constitution: number;
    intelligence: number;
    wisdom: number;
    charisma: number;
  };
  combat: {
    maxHp: number;
    currentHp: number;
    armorClass: number;
  };
  avatarUrl?: string;
  appearanceUrl?: string;
  background?: string;
  alignment?: string;
  skills?: string[];
  savingThrows?: string[];
  languages?: string[];
  equipment?: Array<{
    name: string;
    type: string;
    description: string;
    quantity: number;
  }>;
  spells?: Array<{
    name: string;
    level: number;
    description: string;
    prepared: boolean;
  }>;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface GoogleAuthData {
  id: string;
  name: string;
  email: string;
  avatar: string;
  emailVerified: boolean;
  credential: string;
}

export interface ApiError {
  message: string;
  errors?: Array<{
    field: string;
    message: string;
  }>;
}

// Classe para gerenciar tokens
class TokenManager {
  private static TOKEN_KEY = 'rpg_auth_token';

  static getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  static setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  static removeToken(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }

  static isAuthenticated(): boolean {
    return !!this.getToken();
  }
}

// Classe principal da API
class ApiClient {
  private baseURL: string;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = TokenManager.getToken();
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(`${this.baseURL}${endpoint}`, config);
    
    if (!response.ok) {
      const error: ApiError = await response.json();
      throw new Error(error.message || 'Erro na requisição');
    }

    return response.json();
  }

  // Métodos de autenticação
  async register(data: {
    name: string;
    email: string;
    password: string;
  }): Promise<AuthResponse> {
    const response = await this.request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    TokenManager.setToken(response.token);
    return response;
  }

  async login(data: {
    email: string;
    password: string;
  }): Promise<AuthResponse> {
    const response = await this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    TokenManager.setToken(response.token);
    return response;
  }

  async loginWithGoogle(data: GoogleAuthData): Promise<AuthResponse> {
    const response = await this.request<AuthResponse>('/auth/google', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    TokenManager.setToken(response.token);
    return response;
  }

  async logout(): Promise<void> {
    TokenManager.removeToken();
  }

  async getCurrentUser(): Promise<{ user: User }> {
    return this.request<{ user: User }>('/auth/me');
  }

  async updateProfile(data: {
    name?: string;
    avatar?: string;
  }): Promise<{ message: string; user: User }> {
    return this.request<{ message: string; user: User }>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async changePassword(data: {
    currentPassword: string;
    newPassword: string;
  }): Promise<{ message: string }> {
    return this.request<{ message: string }>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Métodos de personagens
  async getCharacters(): Promise<{ characters: Character[]; count: number }> {
    return this.request<{ characters: Character[]; count: number }>('/characters');
  }

  async getCharacter(id: string): Promise<{ character: Character }> {
    return this.request<{ character: Character }>(`/characters/${id}`);
  }

  async createCharacter(data: {
    name: string;
    race: string;
    class: string;
    level?: number;
    experience?: number;
    attributes?: {
      strength?: number;
      dexterity?: number;
      constitution?: number;
      intelligence?: number;
      wisdom?: number;
      charisma?: number;
    };
    avatarUrl?: string;
    background?: string;
    alignment?: string;
    gender?: string;
    skills?: string[];
    savingThrows?: string[];
    languages?: string[];
    equipment?: Array<{
      name: string;
      type: string;
      description: string;
      quantity: number;
    }>;
  }): Promise<{ message: string; character: Character }> {
    return this.request<{ message: string; character: Character }>('/characters', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateCharacter(
    id: string,
    data: Partial<Character>
  ): Promise<{ message: string; character: Character }> {
    return this.request<{ message: string; character: Character }>(`/characters/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteCharacter(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/characters/${id}`, {
      method: 'DELETE',
    });
  }

  async healCharacter(id: string, amount: number): Promise<{ message: string; character: Character }> {
    return this.request<{ message: string; character: Character }>(`/characters/${id}/heal`, {
      method: 'POST',
      body: JSON.stringify({ amount }),
    });
  }

  async damageCharacter(id: string, amount: number): Promise<{ message: string; character: Character }> {
    return this.request<{ message: string; character: Character }>(`/characters/${id}/damage`, {
      method: 'POST',
      body: JSON.stringify({ amount }),
    });
  }

  // Métodos de usuário
  async getUserStats(): Promise<{
    stats: {
      characterCount: number;
      averageLevel: number;
      totalLevels: number;
      classStats: Array<{ _id: string; count: number }>;
      raceStats: Array<{ _id: string; count: number }>;
    };
    recentCharacters: Character[];
  }> {
    return this.request<{
      stats: {
        characterCount: number;
        averageLevel: number;
        totalLevels: number;
        classStats: Array<{ _id: string; count: number }>;
        raceStats: Array<{ _id: string; count: number }>;
      };
      recentCharacters: Character[];
    }>('/users/stats');
  }

  async exportUserData(): Promise<Blob> {
    const response = await fetch(`${this.baseURL}/users/export`, {
      headers: {
        'Authorization': `Bearer ${TokenManager.getToken()}`,
      },
    });

    if (!response.ok) {
      throw new Error('Erro ao exportar dados');
    }

    return response.blob();
  }

  // Classes de personagem (com cache)
  private classesCache: { id: number; name_class: string }[] | null = null;
  
  async getCharacterClasses(): Promise<{ id: number; name_class: string }[]> {
    // Retornar cache se disponível
    if (this.classesCache) {
      return this.classesCache;
    }
    
    const response = await this.request<{
      success: boolean;
      data: { id: number; name_class: string }[];
      count: number;
    }>('/classes');

    // Armazenar no cache
    this.classesCache = response.data;
    return response.data;
  }

  // Raças de personagem (com cache)
  private racesCache: { id: number; raca_subraca: string; deslocamento: string; bonus_pv_por_nivel_racial: number }[] | null = null;
  
  async getRaces(): Promise<{ id: number; raca_subraca: string; deslocamento: string; bonus_pv_por_nivel_racial: number }[]> {
    // Retornar cache se disponível
    if (this.racesCache) {
      return this.racesCache;
    }
    
    const response = await this.request<{
      success: boolean;
      data: { id: number; raca_subraca: string; deslocamento: string; bonus_pv_por_nivel_racial: number }[];
      count: number;
    }>('/races');

    // Armazenar no cache
    this.racesCache = response.data;
    return response.data;
  }

  // Buscar raça completa com atributos e habilidades
  async getRaceComplete(id: number): Promise<any> {
    const response = await this.request<{
      success: boolean;
      data: any;
    }>(`/races/${id}/complete`);

    return response.data;
  }

  // Buscar dados completos de uma classe específica
  async getClassData(className: string): Promise<{ dado_vida: number } | null> {
    try {
      const classes = await this.getCharacterClasses();
      const selectedClass = classes.find(cls => cls.name_class === className);
      
      if (!selectedClass) {
        return null;
      }

      const response = await this.request<{
        success: boolean;
        data: { dado_vida: number };
      }>(`/classes/${selectedClass.id}`);

      if (!response.success) {
        return null;
      }

      return response.data;
    } catch (error) {
      console.error('Erro ao buscar dados da classe:', error);
      return null;
    }
  }

  // Buscar dados completos de uma raça específica
  async getRaceData(raceName: string): Promise<{ bonus_pv_por_nivel_racial: number } | null> {
    try {
      const races = await this.getRaces();
      const selectedRace = races.find(race => race.raca_subraca === raceName);
      
      if (!selectedRace) {
        return null;
      }

      // Retornar dados diretamente do cache (já inclui bonus_pv_por_nivel_racial)
      return {
        bonus_pv_por_nivel_racial: selectedRace.bonus_pv_por_nivel_racial
      };
    } catch (error) {
      console.error('Erro ao buscar dados da raça:', error);
      return null;
    }
  }

  // Proficiências de classe (com cache)
  private classPericCache: { [key: number]: any } = {};
  
  async getClassPeric(classId: number): Promise<any | null> {
    try {
      // Retornar cache se disponível
      if (this.classPericCache[classId]) {
        return this.classPericCache[classId];
      }

      const response = await this.request<{
        success: boolean;
        data: any;
      }>(`/class-peric/${classId}`);

      if (!response.success) {
        return null;
      }

      // Armazenar no cache
      this.classPericCache[classId] = response.data;
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar proficiências da classe:', error);
      return null;
    }
  }

  // Ícones de personagem (com cache)
  private characterIconsCache: { id_raca: number; id_classe: number; genero: string; imagem_arquivo_placeholder: string }[] | null = null;
  
  async getCharacterIcons(): Promise<{ id_raca: number; id_classe: number; genero: string; imagem_arquivo_placeholder: string }[]> {
    // Retornar cache se disponível
    if (this.characterIconsCache) {
      return this.characterIconsCache;
    }
    
    const response = await this.request<{
      success: boolean;
      data: { id_raca: number; id_classe: number; genero: string; imagem_arquivo_placeholder: string }[];
      count: number;
    }>('/character-icons');

    // Armazenar no cache
    this.characterIconsCache = response.data;
    return response.data;
  }

  // Buscar ícone específico por raça, classe e gênero
  async getCharacterIcon(id_raca: number, id_classe: number, genero: string): Promise<{ id_raca: number; id_classe: number; genero: string; imagem_arquivo_placeholder: string } | null> {
    try {
      const response = await this.request<{
        success: boolean;
        data: { id_raca: number; id_classe: number; genero: string; imagem_arquivo_placeholder: string };
      }>(`/character-icons/${id_raca}/${id_classe}/${genero}`);

      return response.data;
    } catch (error) {
      console.error('Erro ao buscar ícone:', error);
      return null;
    }
  }

  // Buscar ícones por raça
  async getCharacterIconsByRace(id_raca: number): Promise<{ id_raca: number; id_classe: number; genero: string; imagem_arquivo_placeholder: string }[]> {
    const response = await this.request<{
      success: boolean;
      data: { id_raca: number; id_classe: number; genero: string; imagem_arquivo_placeholder: string }[];
      count: number;
    }>(`/character-icons/race/${id_raca}`);

    return response.data;
  }

  // Buscar ícones por classe
  async getCharacterIconsByClass(id_classe: number): Promise<{ id_raca: number; id_classe: number; genero: string; imagem_arquivo_placeholder: string }[]> {
    const response = await this.request<{
      success: boolean;
      data: { id_raca: number; id_classe: number; genero: string; imagem_arquivo_placeholder: string }[];
      count: number;
    }>(`/character-icons/class/${id_classe}`);

    return response.data;
  }

  // Buscar combinações únicas de raça/classe
  async getCharacterIconCombinations(): Promise<{ _id: { id_raca: number; id_classe: number }; generos: string[]; total: number }[]> {
    const response = await this.request<{
      success: boolean;
      data: { _id: { id_raca: number; id_classe: number }; generos: string[]; total: number }[];
      count: number;
    }>('/character-icons/combinations');

    return response.data;
  }

  // Subclasses de personagem (com cache)
  private subclassesCache: { id_subclasse: number; id_classe: number; nome_subclasse: string; nivel_escolha: number }[] | null = null;
  
  async getSubclasses(): Promise<{ id_subclasse: number; id_classe: number; nome_subclasse: string; nivel_escolha: number }[]> {
    // Retornar cache se disponível
    if (this.subclassesCache) {
      return this.subclassesCache;
    }
    
    const response = await this.request<{
      success: boolean;
      data: { id_subclasse: number; id_classe: number; nome_subclasse: string; nivel_escolha: number }[];
      count: number;
    }>('/subclasses');

    // Armazenar no cache
    this.subclassesCache = response.data;
    return response.data;
  }

  // Buscar subclasses por classe específica
  async getSubclassesByClass(id_classe: number): Promise<{ id_subclasse: number; id_classe: number; nome_subclasse: string; nivel_escolha: number }[]> {
    const response = await this.request<{
      success: boolean;
      data: { id_subclasse: number; id_classe: number; nome_subclasse: string; nivel_escolha: number }[];
      count: number;
    }>(`/subclasses/class/${id_classe}`);

    return response.data;
  }

  // Buscar subclasse específica
  async getSubclass(id_subclasse: number): Promise<{ id_subclasse: number; id_classe: number; nome_subclasse: string; nivel_escolha: number } | null> {
    try {
      const response = await this.request<{
        success: boolean;
        data: { id_subclasse: number; id_classe: number; nome_subclasse: string; nivel_escolha: number };
      }>(`/subclasses/${id_subclasse}`);

      return response.data;
    } catch (error) {
      console.error('Erro ao buscar subclasse:', error);
      return null;
    }
  }

  // Antecedentes de personagem (com cache)
  private backgroundsCache: { id_antecedente: number; nome_antecedente: string; prof_pericias: string; prof_ferramentas_idiomas: string; caracteristica_especial: string; equipamento: string }[] | null = null;
  
  async getBackgrounds(): Promise<{ id_antecedente: number; nome_antecedente: string; prof_pericias: string; prof_ferramentas_idiomas: string; caracteristica_especial: string; equipamento: string }[]> {
    // Retornar cache se disponível
    if (this.backgroundsCache) {
      return this.backgroundsCache;
    }
    
    const response = await this.request<{
      success: boolean;
      data: { id_antecedente: number; nome_antecedente: string; prof_pericias: string; prof_ferramentas_idiomas: string; caracteristica_especial: string; equipamento: string }[];
      count: number;
    }>('/backgrounds');

    // Armazenar no cache
    this.backgroundsCache = response.data;
    return response.data;
  }

  // Buscar antecedente específico
  async getBackground(id_antecedente: number): Promise<{ id_antecedente: number; nome_antecedente: string; prof_pericias: string; prof_ferramentas_idiomas: string; caracteristica_especial: string; equipamento: string } | null> {
    try {
      const response = await this.request<{
        success: boolean;
        data: { id_antecedente: number; nome_antecedente: string; prof_pericias: string; prof_ferramentas_idiomas: string; caracteristica_especial: string; equipamento: string };
      }>(`/backgrounds/${id_antecedente}`);

      return response.data;
    } catch (error) {
      console.error('Erro ao buscar antecedente:', error);
      return null;
    }
  }

  // Equipamentos por antecedente
  async getEquipmentByBackground(id_antecedente: number, name?: string): Promise<{
    choices: Array<{
      id: string;
      name: string;
      description: string;
      options: Array<{
        id: number;
        name: string;
        description: string;
      }>;
    }>;
    fixed: Array<{
      id: number;
      name: string;
      description: string;
    }>;
  } | null> {
    try {
      const url = `/equipments/background/${id_antecedente}${name ? `?name=${encodeURIComponent(name)}` : ''}`;
      console.log('[api] → GET', url, { id_antecedente, name });
      const response = await this.request<{
        success: boolean;
        data: {
          choices: Array<{
            id: string;
            name: string;
            description: string;
            options: Array<{
              id: number;
              name: string;
              description: string;
            }>;
          }>;
          fixed: Array<{
            id: number;
            name: string;
            description: string;
          }>;
        };
        }>(url);

      console.log('[api] ← /equipments/background response', response);
      return response.data;
    } catch (error) {
      console.error('[api] ✖ erro getEquipmentByBackground', { id_antecedente, name, error });
      return null;
    }
  }

  // Equipamentos por classe
  async getEquipmentByClass(id_classe: number): Promise<{
    choices: Array<{
      id: string;
      name: string;
      description: string;
      options: Array<{
        id: number;
        name: string;
        description: string;
      }>;
    }>;
    fixed: Array<{
      id: number;
      name: string;
      description: string;
    }>;
  } | null> {
    try {
      const response = await this.request<{
        success: boolean;
        data: {
          choices: Array<{
            id: string;
            name: string;
            description: string;
            options: Array<{
              id: number;
              name: string;
              description: string;
            }>;
          }>;
          fixed: Array<{
            id: number;
            name: string;
            description: string;
          }>;
        };
      }>(`/equipments/class/${id_classe}`);

      return response.data;
    } catch (error) {
      console.error('Erro ao buscar equipamentos da classe:', error);
      return null;
    }
  }

  // Opções de equipamento específico
  async getEquipmentOptions(choiceId: string): Promise<Array<{
    id: number;
    name: string;
    description: string;
    type: string;
  }> | null> {
    try {
      const response = await this.request<{
        success: boolean;
        data: Array<{
          id: number;
          name: string;
          description: string;
          type: string;
        }>;
      }>(`/equipments/options/${choiceId}`);

      return response.data;
    } catch (error) {
      console.error('Erro ao buscar opções de equipamento:', error);
      return null;
    }
  }

  // Buscar classes
  async getClasses(): Promise<Array<{
    _id: string;
    id: number;
    name_class: string;
  }>> {
    try {
      const response = await this.request<{
        success: boolean;
        data: Array<{
          _id: string;
          id: number;
          name_class: string;
        }>;
        count: number;
      }>('/classes');

      return response.data;
    } catch (error) {
      console.error('Erro ao buscar classes:', error);
      return [];
    }
  }

  // Buscar vídeo da taverna
  async getVideoTavern(): Promise<{ success: boolean; video: string }> {
    try {
      const response = await this.request<{
        success: boolean;
        video: string;
      }>('/video-tavern');
      return response;
    } catch (error: any) {
      console.error('Erro ao buscar vídeo da taverna:', error);
      throw new Error(error.message || 'Erro ao buscar vídeo da taverna');
    }
  }

  // Atualizar vídeo da taverna
  async updateVideoTavern(video: string): Promise<{ success: boolean; message: string; video: string }> {
    try {
      const response = await this.request<{
        success: boolean;
        message: string;
        video: string;
      }>('/video-tavern', {
        method: 'PUT',
        body: JSON.stringify({ video }),
      });
      return response;
    } catch (error: any) {
      console.error('Erro ao atualizar vídeo da taverna:', error);
      throw new Error(error.message || 'Erro ao atualizar vídeo da taverna');
    }
  }
}

// Instância singleton da API
export const api = new ApiClient();

// Exportar TokenManager para uso em outros lugares
export { TokenManager };
