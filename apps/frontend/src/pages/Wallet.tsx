import React, { useState, useEffect } from 'react';
import { ShoppingCart, Wallet, Plus, Trash2, Coins, Search, Filter, Loader2, Info, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { ScrollArea } from '../components/ui/scroll-area';
import { useToast } from '../hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '../components/ui/pagination';
import { translateItem, translateCategory, translateDescription } from '../lib/dndTranslations';
import { api, Character } from '../lib/api';
import { useNavigate } from 'react-router-dom';
import { TokenManager } from '../lib/api';
import SidebarMenu from '../components/ui/sidebar-menu';
import WalletContent from '../components/wallet/WalletContent';

interface DnDItem {
  index: string;
  name: string;
  url: string;
  price?: number;
  cost?: string;
  weight?: number;
  category?: string;
  description?: string;
}

interface ItemDetails {
  name: string;
  description?: string;
  cost?: string;
  weight?: number;
  category?: string;
  properties?: string[];
  damage?: any;
  range?: any;
  armor_class?: any;
  stealth?: string;
  content?: string;
  contents?: any[];
  [key: string]: any;
}

const DND_API_BASE = 'https://www.dnd5eapi.co';

const WalletPage = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<DnDItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<DnDItem[]>([]);
  const [cart, setCart] = useState<DnDItem[]>([]);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingWallet, setLoadingWallet] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedItem, setSelectedItem] = useState<DnDItem | null>(null);
  const [itemDetails, setItemDetails] = useState<ItemDetails | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(12);
  const [depositDialogOpen, setDepositDialogOpen] = useState(false);
  const [withdrawDialogOpen, setWithdrawDialogOpen] = useState(false);
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const [depositAmount, setDepositAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [characters, setCharacters] = useState<Character[]>([]);
  const [selectedCharacterId, setSelectedCharacterId] = useState<string>('');
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  const { toast } = useToast();

  // Verificar autenticação e carregar personagens
  useEffect(() => {
    const loadCharacters = async () => {
      if (!TokenManager.isAuthenticated()) {
        navigate('/auth');
        return;
      }

      try {
        const response = await api.getCharacters();
        setCharacters(response.characters);
        if (response.characters.length > 0) {
          setSelectedCharacterId(response.characters[0]._id);
        }
      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Erro ao carregar personagens',
          description: error.message,
        });
      }
    };

    loadCharacters();
  }, [navigate, toast]);

  // Carregar wallet quando personagem for selecionado
  useEffect(() => {
    const loadWallet = async () => {
      if (!selectedCharacterId) return;

      try {
        setLoadingWallet(true);
        const response = await api.getWallet(selectedCharacterId);
        setBalance(response.wallet.balance);
      } catch (error: any) {
        console.error('Erro ao carregar wallet:', error);
        // Se não existir wallet, será criada automaticamente na próxima operação
        setBalance(500); // Valor padrão
      } finally {
        setLoadingWallet(false);
      }
    };

    loadWallet();
  }, [selectedCharacterId]);

  // Salvar carrinho no localStorage
  useEffect(() => {
    localStorage.setItem('wallet_cart', JSON.stringify(cart));
  }, [cart]);

  // Carregar carrinho do localStorage ao montar
  useEffect(() => {
    const savedCart = localStorage.getItem('wallet_cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error('Erro ao carregar carrinho:', e);
      }
    }
  }, []);

  // Busca itens da API de D&D
  useEffect(() => {
    const fetchItems = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${DND_API_BASE}/api/equipment`);
        const data = await response.json();
        
        // Traduzir apenas os nomes e categorias básicas, sem buscar detalhes
        const translatedItems = data.results.map((item: DnDItem) => {
          // Gerar preço aleatório inicial (será atualizado quando necessário)
          const price = Math.floor(Math.random() * 50) + 1;
          
          return {
            ...item,
            name: translateItem({ ...item, name: item.name }).name,
            price,
            category: 'Geral', // Será atualizado quando buscar detalhes
          };
        });

        setItems(translatedItems);
        setFilteredItems(translatedItems);
        setLoading(false);
      } catch (error) {
        console.error('Erro ao buscar itens:', error);
        toast({
          variant: 'destructive',
          title: 'Erro ao carregar itens',
          description: 'Não foi possível carregar os itens do mercado.',
        });
        setLoading(false);
      }
    };

    fetchItems();
  }, [toast]);

  // Buscar detalhes do item quando o modal abrir
  useEffect(() => {
    const fetchItemDetails = async () => {
      if (!selectedItem || !dialogOpen) return;

      try {
        setLoadingDetails(true);
        setItemDetails(null); // Limpar detalhes anteriores
        const response = await fetch(`${DND_API_BASE}${selectedItem.url}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const detailData = await response.json();
        console.log('Detalhes do item recebidos:', detailData);
        
        // Converter custo para número (ex: "10 gp" -> 10)
        let price = 0;
        if (detailData.cost) {
          const costMatch = detailData.cost.quantity?.toString().match(/(\d+)/);
          if (costMatch) {
            price = parseInt(costMatch[1], 10);
            // Ajustar baseado na unidade (cp, sp, ep, gp, pp)
            if (detailData.cost.unit === 'cp') price = price / 100;
            else if (detailData.cost.unit === 'sp') price = price / 10;
            else if (detailData.cost.unit === 'ep') price = price / 2;
            else if (detailData.cost.unit === 'pp') price = price * 10;
          }
        }
        
        // Se não tiver preço, usar o preço do item
        if (price === 0) {
          price = selectedItem.price || Math.floor(Math.random() * 50) + 1;
        }

        // Traduzir os detalhes
        const descText = detailData.desc && detailData.desc.length > 0 
          ? detailData.desc.join(' ')
          : detailData.content 
          ? detailData.content
          : '';
        
        const translatedDetails: ItemDetails = {
          name: translateItem({ name: detailData.name || selectedItem.name }).name,
          description: descText ? translateDescription(descText) : undefined,
          cost: detailData.cost 
            ? `${detailData.cost.quantity} ${detailData.cost.unit === 'gp' ? 'PO' : detailData.cost.unit === 'sp' ? 'PP' : detailData.cost.unit === 'cp' ? 'PC' : detailData.cost.unit === 'ep' ? 'PE' : detailData.cost.unit}`
            : undefined,
          weight: detailData.weight,
          category: detailData.equipment_category?.name 
            ? translateCategory(detailData.equipment_category.name)
            : detailData.gear_category?.name
            ? translateCategory(detailData.gear_category.name)
            : 'Geral',
          properties: detailData.properties && detailData.properties.length > 0
            ? detailData.properties.map((p: any) => {
                if (typeof p === 'string') return translateDescription(p);
                return translateDescription(p.name || JSON.stringify(p));
              })
            : undefined,
          damage: detailData.damage,
          range: detailData.range,
          armor_class: detailData.armor_class,
          stealth: detailData.stealth,
          content: detailData.contents && detailData.contents.length > 0
            ? detailData.contents.map((c: any) => typeof c === 'string' ? c : c.name || JSON.stringify(c)).join(', ')
            : undefined,
          ...detailData,
        };

        // Atualizar o item na lista com os detalhes
        setItems(prevItems => 
          prevItems.map(item => 
            item.index === selectedItem.index
              ? {
                  ...item,
                  price: Math.round(price),
                  cost: translatedDetails.cost,
                  weight: translatedDetails.weight,
                  category: translatedDetails.category,
                  description: translatedDetails.description,
                }
              : item
          )
        );

        setItemDetails(translatedDetails);
        setLoadingDetails(false);
      } catch (error) {
        console.error('Erro ao buscar detalhes do item:', error);
        toast({
          variant: 'destructive',
          title: 'Erro ao carregar detalhes',
          description: 'Não foi possível carregar os detalhes do item.',
        });
        setLoadingDetails(false);
      }
    };

    fetchItemDetails();
  }, [selectedItem, dialogOpen, toast]);

  const handleInfoClick = (item: DnDItem) => {
    setSelectedItem(item);
    setItemDetails(null);
    setDialogOpen(true);
  };

  const handleDeposit = async () => {
    if (!selectedCharacterId) {
      toast({
        variant: 'destructive',
        title: 'Personagem não selecionado',
        description: 'Por favor, selecione um personagem.',
      });
      return;
    }

    const amount = parseInt(depositAmount, 10);
    if (isNaN(amount) || amount <= 0) {
      toast({
        variant: 'destructive',
        title: 'Valor inválido',
        description: 'Por favor, insira um valor válido maior que zero.',
      });
      return;
    }

    try {
      const response = await api.deposit(selectedCharacterId, amount);
      setBalance(response.wallet.balance);
      setDepositAmount('');
      setDepositDialogOpen(false);
      toast({
        title: 'Depósito realizado!',
        description: `Você depositou ${amount} PO. Seu novo saldo é ${response.wallet.balance} PO.`,
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao depositar',
        description: error.message,
      });
    }
  };

  const handleWithdraw = async () => {
    if (!selectedCharacterId) {
      toast({
        variant: 'destructive',
        title: 'Personagem não selecionado',
        description: 'Por favor, selecione um personagem.',
      });
      return;
    }

    const amount = parseInt(withdrawAmount, 10);
    if (isNaN(amount) || amount <= 0) {
      toast({
        variant: 'destructive',
        title: 'Valor inválido',
        description: 'Por favor, insira um valor válido maior que zero.',
      });
      return;
    }

    try {
      const response = await api.withdraw(selectedCharacterId, amount);
      setBalance(response.wallet.balance);
      setWithdrawAmount('');
      setWithdrawDialogOpen(false);
      toast({
        title: 'Retirada realizada!',
        description: `Você retirou ${amount} PO. Seu novo saldo é ${response.wallet.balance} PO.`,
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao retirar',
        description: error.message,
      });
    }
  };

  const loadTransactions = async () => {
    if (!selectedCharacterId) return;

    try {
      setLoadingTransactions(true);
      const response = await api.getTransactions(selectedCharacterId, 1, 100);
      setTransactions(response.transactions);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao carregar histórico',
        description: error.message,
      });
    } finally {
      setLoadingTransactions(false);
    }
  };

  const handleHistoryClick = () => {
    if (!selectedCharacterId) {
      toast({
        variant: 'destructive',
        title: 'Personagem não selecionado',
        description: 'Por favor, selecione um personagem.',
      });
      return;
    }
    setHistoryDialogOpen(true);
    loadTransactions();
  };

  // Filtrar itens por busca e categoria
  useEffect(() => {
    let filtered = items;

    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(item => {
        const itemCategory = item.category || 'Geral';
        return itemCategory.toLowerCase() === selectedCategory.toLowerCase();
      });
    }

    setFilteredItems(filtered);
  }, [searchTerm, selectedCategory, items]);

  const addToCart = (item: DnDItem) => {
    setCart([...cart, item]);
    toast({
      title: 'Item adicionado!',
      description: `${item.name} foi adicionado ao carrinho.`,
    });
  };

  const removeFromCart = (index: number) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
    toast({
      title: 'Item removido',
      description: 'Item foi removido do carrinho.',
    });
  };

  const totalCost = cart.reduce((acc, item) => acc + (item.price || 0), 0);

  const handlePurchase = async () => {
    if (!selectedCharacterId) {
      toast({
        variant: 'destructive',
        title: 'Personagem não selecionado',
        description: 'Por favor, selecione um personagem.',
      });
      return;
    }

    if (cart.length === 0) {
      toast({
        variant: 'destructive',
        title: 'Carrinho vazio',
        description: 'Adicione itens ao carrinho antes de comprar.',
      });
      return;
    }

    try {
      const itemsToPurchase = cart.map(item => ({
        name: item.name,
        index: item.index,
        url: item.url,
        price: item.price || 0,
        cost: item.cost,
        weight: item.weight,
        category: item.category,
        description: item.description,
        quantity: 1
      }));

      const response = await api.purchaseItems(selectedCharacterId, itemsToPurchase);
      setBalance(response.wallet.balance);
      setCart([]);
      toast({
        title: 'Compra realizada!',
        description: `Você gastou ${totalCost} PO. Que os deuses guiem sua jornada!`,
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erro ao comprar',
        description: error.message,
      });
    }
  };

  // Calcular itens paginados
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredItems.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const categories = Array.from(new Set(items.map(item => item.category || 'Geral')));

  // Se não houver personagem selecionado, mostrar mensagem
  if (!selectedCharacterId && characters.length > 0) {
    return (
      <div className="min-h-screen bg-background relative">
        <SidebarMenu activeSection="wallet" />
        <div className="max-w-7xl mx-auto p-8 pt-20">
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground mb-4">Por favor, selecione um personagem para acessar a wallet.</p>
              <Select value={selectedCharacterId} onValueChange={setSelectedCharacterId}>
                <SelectTrigger className="w-[300px] mx-auto">
                  <SelectValue placeholder="Selecione um personagem" />
                </SelectTrigger>
                <SelectContent>
                  {characters.map((char) => (
                    <SelectItem key={char._id} value={char._id}>
                      {char.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Se não houver personagens, mostrar mensagem
  if (characters.length === 0 && !loading) {
    return (
      <div className="min-h-screen bg-background relative">
        <SidebarMenu activeSection="wallet" />
        <div className="max-w-7xl mx-auto p-8 pt-20">
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">Você não possui personagens. Crie um personagem primeiro.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative">
      <SidebarMenu activeSection="wallet" characterId={selectedCharacterId || undefined} />
      <div className="max-w-7xl mx-auto p-8 pt-20">
        {selectedCharacterId ? (
          <WalletContent characterId={selectedCharacterId} />
        ) : (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2 text-muted-foreground">Carregando...</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default WalletPage;

