import React, { useState, useEffect } from 'react';
import { ShoppingCart, Wallet, Plus, Trash2, Coins, Search, Filter, Loader2, Info, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import { useToast } from '../../hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../ui/dialog';
import { Label } from '../ui/label';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '../ui/pagination';
import { translateItem, translateCategory, translateDescription } from '../../lib/dndTranslations';
import { api } from '../../lib/api';

interface DnDItem {
  index: string;
  name: string;
  url: string;
  price?: number;
  cost?: string | { quantity: number; unit: string };
  weight?: number;
  category?: string;
  description?: string;
}

interface ItemDetails {
  name: string;
  description?: string;
  cost?: string | { quantity: number; unit: string };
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

interface WalletContentProps {
  characterId: string;
}

const WalletContent: React.FC<WalletContentProps> = ({ characterId }) => {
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
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  const { toast } = useToast();

  // Carregar wallet quando characterId mudar
  useEffect(() => {
    const loadWallet = async () => {
      if (!characterId) return;

      try {
        setLoadingWallet(true);
        const response = await api.getWallet(characterId);
        setBalance(response.wallet.balance);
      } catch (error: any) {
        console.error('Erro ao carregar wallet:', error);
        setBalance(500); // Valor padrão
      } finally {
        setLoadingWallet(false);
      }
    };

    loadWallet();
  }, [characterId]);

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
          const price = Math.floor(Math.random() * 50) + 1;
          
          return {
            ...item,
            name: translateItem({ ...item, name: item.name }).name,
            price,
            category: 'Geral',
          };
        });

        // Ordenar itens por nome (alfabeticamente)
        const sortedItems = translatedItems.sort((a, b) => {
          return a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' });
        });

        setItems(sortedItems);
        setFilteredItems(sortedItems);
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
        setItemDetails(null);
        const response = await fetch(`${DND_API_BASE}${selectedItem.url}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const detailData = await response.json();
        console.log('Detalhes do item recebidos:', detailData);
        
        let price = 0;
        if (detailData.cost) {
          const costMatch = detailData.cost.quantity?.toString().match(/(\d+)/);
          if (costMatch) {
            price = parseInt(costMatch[1], 10);
            if (detailData.cost.unit === 'cp') price = price / 100;
            else if (detailData.cost.unit === 'sp') price = price / 10;
            else if (detailData.cost.unit === 'ep') price = price / 2;
            else if (detailData.cost.unit === 'pp') price = price * 10;
          }
        }
        
        if (price === 0) {
          price = selectedItem.price || Math.floor(Math.random() * 50) + 1;
        }

        const descText = detailData.desc && detailData.desc.length > 0 
          ? detailData.desc.join(' ')
          : detailData.content 
          ? detailData.content
          : '';
        
        // Formatar o custo corretamente
        const formatCost = (cost: any): string | undefined => {
          if (!cost) return undefined;
          if (typeof cost === 'string') return cost;
          if (typeof cost === 'object' && cost.quantity !== undefined && cost.unit !== undefined) {
            const unitMap: { [key: string]: string } = {
              'gp': 'PO',
              'sp': 'PP',
              'cp': 'PC',
              'ep': 'PE'
            };
            return `${cost.quantity} ${unitMap[cost.unit] || cost.unit}`;
          }
          return undefined;
        };

        const translatedDetails: ItemDetails = {
          name: translateItem({ name: detailData.name || selectedItem.name }).name,
          description: descText ? translateDescription(descText) : undefined,
          cost: formatCost(detailData.cost),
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
        };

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
    console.log('handleInfoClick chamado com item:', item);
    setSelectedItem(item);
    setItemDetails(null);
    setDialogOpen(true);
    console.log('Dialog aberto, dialogOpen:', true);
  };

  const handleDeposit = async () => {
    if (!characterId) {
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
      const response = await api.deposit(characterId, amount);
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
    if (!characterId) {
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
      const response = await api.withdraw(characterId, amount);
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
    if (!characterId) return;

    try {
      setLoadingTransactions(true);
      const response = await api.getTransactions(characterId, 1, 100);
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
    if (!characterId) {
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

    // Ordenar itens filtrados por nome (alfabeticamente)
    const sortedFiltered = filtered.sort((a, b) => {
      return a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' });
    });

    setFilteredItems(sortedFiltered);
    setCurrentPage(1);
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
    if (!characterId) {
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
        cost: typeof item.cost === 'string' ? item.cost : 
              (typeof item.cost === 'object' && item.cost?.quantity !== undefined) 
                ? `${item.cost.quantity} ${item.cost.unit === 'gp' ? 'PO' : item.cost.unit === 'sp' ? 'PP' : item.cost.unit === 'cp' ? 'PC' : item.cost.unit === 'ep' ? 'PE' : item.cost.unit}`
                : undefined,
        weight: item.weight,
        category: item.category,
        description: item.description,
        quantity: 1
      }));

      const response = await api.purchaseItems(characterId, itemsToPurchase);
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

  return (
    <div className="space-y-6">
      {/* Header & Wallet */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border pb-6">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold text-foreground">Mercado de Pandora</h1>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDepositDialogOpen(true)}
              className="gap-2"
            >
              <ArrowDownCircle className="h-4 w-4" />
              Depositar
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setWithdrawDialogOpen(true)}
              className="gap-2"
            >
              <ArrowUpCircle className="h-4 w-4" />
              Retirar
            </Button>
          </div>
          <p className="text-muted-foreground">Equipe seu herói para a próxima dungeon.</p>
        </div>
        <Card 
          className="bg-card border-border cursor-pointer hover:bg-accent/50 transition-colors"
          onClick={handleHistoryClick}
        >
          <CardContent className="p-4 flex items-center gap-3">
            <Wallet className="text-primary h-6 w-6" />
            <div>
              <p className="text-xs text-muted-foreground uppercase">Saldo Disponível</p>
              {loadingWallet ? (
                <Loader2 className="h-6 w-6 animate-spin text-primary mt-1" />
              ) : (
                <p className="text-2xl font-mono font-bold text-foreground">{balance} PO</p>
              )}
              <p className="text-xs text-muted-foreground mt-1">Clique para ver histórico</p>
            </div>
          </CardContent>
        </Card>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Catálogo */}
        <div className="lg:col-span-2 space-y-4">
          {/* Filtros */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Buscar itens..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as categorias</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Lista de Itens */}
          <div>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Coins className="h-5 w-5" /> Itens Disponíveis ({filteredItems.length})
            </h2>
            
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <span className="ml-2 text-muted-foreground">Carregando itens do plano astral...</span>
              </div>
            ) : filteredItems.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <p className="text-muted-foreground">Nenhum item encontrado.</p>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentItems.map((item) => (
                    <Card key={item.index} className="hover:shadow-lg transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <CardTitle className="text-lg">{item.name}</CardTitle>
                            {item.category && item.category !== 'Geral' && (
                              <Badge variant="secondary" className="mt-1">
                                {item.category}
                              </Badge>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleInfoClick(item)}
                            >
                              <Info className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => addToCart(item)}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">Preço:</span>
                            <span className="text-lg font-bold text-primary">{item.price || 0} PO</span>
                          </div>
                          {item.weight && (
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-muted-foreground">Peso:</span>
                              <span className="text-sm">{Math.round(item.weight * 0.453592 * 10) / 10} kg ({item.weight} lbs)</span>
                            </div>
                          )}
                          {item.description && (
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-2">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                
                {/* Paginação */}
                {totalPages > 1 && (
                  <div className="mt-6 flex justify-center">
                    <Pagination>
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious
                            onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
                            className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                          />
                        </PaginationItem>
                        
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                          if (
                            page === 1 ||
                            page === totalPages ||
                            (page >= currentPage - 1 && page <= currentPage + 1)
                          ) {
                            return (
                              <PaginationItem key={page}>
                                <PaginationLink
                                  onClick={() => handlePageChange(page)}
                                  isActive={currentPage === page}
                                  className="cursor-pointer"
                                >
                                  {page}
                                </PaginationLink>
                              </PaginationItem>
                            );
                          } else if (
                            page === currentPage - 2 ||
                            page === currentPage + 2
                          ) {
                            return (
                              <PaginationItem key={page}>
                                <span className="px-2">...</span>
                              </PaginationItem>
                            );
                          }
                          return null;
                        })}
                        
                        <PaginationItem>
                          <PaginationNext
                            onClick={() => currentPage < totalPages && handlePageChange(currentPage + 1)}
                            className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                          />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </div>
                )}
                
                <div className="mt-4 text-center text-sm text-muted-foreground">
                  Mostrando {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, filteredItems.length)} de {filteredItems.length} itens
                </div>
              </>
            )}
          </div>
        </div>

        {/* Carrinho / Checkout */}
        <div className="lg:sticky lg:top-4 h-fit">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" /> Seu Carrinho
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ScrollArea className="h-[400px] pr-4">
                {cart.length === 0 ? (
                  <div className="text-center py-8">
                    <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground mb-2 opacity-50" />
                    <p className="text-muted-foreground italic">Carrinho vazio...</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {cart.map((item, index) => (
                      <div
                        key={`${item.index}-${index}`}
                        className="flex justify-between items-start gap-2 p-3 bg-muted rounded-lg"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{item.name}</p>
                          <p className="text-xs text-muted-foreground">{item.price || 0} PO</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFromCart(index)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>

              <div className="border-t border-border pt-4 space-y-4">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total:</span>
                  <span className="text-primary">{totalCost} PO</span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Saldo após compra:</span>
                  <span className={balance - totalCost < 0 ? 'text-destructive' : ''}>
                    {balance - totalCost} PO
                  </span>
                </div>
                <Button
                  onClick={handlePurchase}
                  disabled={cart.length === 0 || balance < totalCost}
                  className="w-full"
                  size="lg"
                >
                  {balance < totalCost ? 'Saldo Insuficiente' : 'Finalizar Compra'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modal de Detalhes do Item */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {!selectedItem ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-muted-foreground">Nenhum item selecionado.</p>
            </div>
          ) : loadingDetails ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2 text-muted-foreground">Carregando detalhes...</span>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl">
                  {itemDetails?.name || selectedItem?.name || 'Detalhes do Item'}
                </DialogTitle>
                {(itemDetails?.category || selectedItem?.category) && (
                  <div className="mt-2">
                    <Badge variant="secondary">
                      {itemDetails?.category || selectedItem?.category || 'Geral'}
                    </Badge>
                  </div>
                )}
              </DialogHeader>
              
              <div className="space-y-4">
                {/* Informações Básicas do Item */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Preço</p>
                    <p className="text-lg font-semibold">
                      {(() => {
                        // Formatar o custo corretamente se for um objeto
                        if (itemDetails?.cost) {
                          if (typeof itemDetails.cost === 'string') {
                            return itemDetails.cost;
                          }
                          if (typeof itemDetails.cost === 'object' && itemDetails.cost.quantity !== undefined) {
                            const unitMap: { [key: string]: string } = {
                              'gp': 'PO',
                              'sp': 'PP',
                              'cp': 'PC',
                              'ep': 'PE'
                            };
                            return `${itemDetails.cost.quantity} ${unitMap[itemDetails.cost.unit] || itemDetails.cost.unit}`;
                          }
                        }
                        return selectedItem?.price ? `${selectedItem.price} PO` : 'N/A';
                      })()}
                    </p>
                  </div>
                  {(itemDetails?.weight !== undefined && itemDetails?.weight !== null) || 
                   (selectedItem?.weight !== undefined && selectedItem?.weight !== null) ? (
                    <div>
                      <p className="text-sm text-muted-foreground">Peso</p>
                      <p className="text-lg font-semibold">
                        {itemDetails?.weight !== undefined && itemDetails?.weight !== null
                          ? `${Math.round(itemDetails.weight * 0.453592 * 10) / 10} kg (${itemDetails.weight} lbs)`
                          : selectedItem?.weight !== undefined && selectedItem?.weight !== null
                          ? `${Math.round(selectedItem.weight * 0.453592 * 10) / 10} kg (${selectedItem.weight} lbs)`
                          : 'N/A'}
                      </p>
                    </div>
                  ) : null}
                </div>

                {/* Descrição */}
                <div>
                  <p className="text-sm font-semibold mb-2">Descrição</p>
                  {itemDetails?.description ? (
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {itemDetails.description}
                    </p>
                  ) : selectedItem?.description ? (
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {selectedItem.description}
                    </p>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">
                      Este item não possui descrição detalhada na API. Consulte o Manual do Jogador para mais informações.
                    </p>
                  )}
                </div>

                {/* Propriedades */}
                {itemDetails?.properties && itemDetails.properties.length > 0 && (
                  <div>
                    <p className="text-sm font-semibold mb-2">Propriedades</p>
                    <div className="flex flex-wrap gap-2">
                      {itemDetails.properties.map((prop, idx) => (
                        <Badge key={idx} variant="outline">
                          {prop}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Dano (para armas) */}
                {itemDetails?.damage && (
                  <div>
                    <p className="text-sm font-semibold mb-2">Dano</p>
                    <p className="text-sm text-muted-foreground">
                      {itemDetails.damage.damage_dice} {itemDetails.damage.damage_type?.name ? 
                        translateDescription(itemDetails.damage.damage_type.name) : ''}
                    </p>
                  </div>
                )}

                {/* Alcance (para armas) */}
                {itemDetails?.range && (
                  <div>
                    <p className="text-sm font-semibold mb-2">Alcance</p>
                    <p className="text-sm text-muted-foreground">
                      {itemDetails.range.normal && `${itemDetails.range.normal} pés`}
                      {itemDetails.range.long && ` / ${itemDetails.range.long} pés (longo alcance)`}
                    </p>
                  </div>
                )}

                {/* Classe de Armadura (para armaduras) */}
                {itemDetails?.armor_class && (
                  <div>
                    <p className="text-sm font-semibold mb-2">Classe de Armadura (CA)</p>
                    <p className="text-sm text-muted-foreground">
                      {itemDetails.armor_class.base} {itemDetails.armor_class.dex_bonus ? '(com bônus de Destreza)' : ''}
                      {itemDetails.armor_class.max_bonus && ` (máximo ${itemDetails.armor_class.max_bonus})`}
                    </p>
                  </div>
                )}

                {/* Penalidade de Furtividade */}
                {itemDetails?.stealth && (
                  <div>
                    <p className="text-sm font-semibold mb-2">Furtividade</p>
                    <p className="text-sm text-muted-foreground">
                      {itemDetails.stealth === 'disadvantage' ? 'Desvantagem em testes de Furtividade' : 
                       itemDetails.stealth === 'advantage' ? 'Vantagem em testes de Furtividade' : 
                       translateDescription(itemDetails.stealth)}
                    </p>
                  </div>
                )}

                {/* Conteúdo (para itens especiais) */}
                {itemDetails?.content && (
                  <div>
                    <p className="text-sm font-semibold mb-2">Conteúdo</p>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {itemDetails.content}
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal de Depósito */}
      <Dialog open={depositDialogOpen} onOpenChange={setDepositDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Depositar Moedas</DialogTitle>
            <DialogDescription>
              Adicione moedas de ouro à sua carteira.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="deposit-amount">Valor (PO)</Label>
              <Input
                id="deposit-amount"
                type="number"
                min="1"
                placeholder="Digite o valor a depositar"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleDeposit();
                  }
                }}
              />
            </div>
            <div className="text-sm text-muted-foreground">
              Saldo atual: <span className="font-semibold text-foreground">{balance} PO</span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDepositDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleDeposit}>
              Depositar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de Retirada */}
      <Dialog open={withdrawDialogOpen} onOpenChange={setWithdrawDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Retirar Moedas</DialogTitle>
            <DialogDescription>
              Retire moedas de ouro da sua carteira.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="withdraw-amount">Valor (PO)</Label>
              <Input
                id="withdraw-amount"
                type="number"
                min="1"
                max={balance}
                placeholder="Digite o valor a retirar"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleWithdraw();
                  }
                }}
              />
            </div>
            <div className="text-sm text-muted-foreground">
              Saldo atual: <span className="font-semibold text-foreground">{balance} PO</span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setWithdrawDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleWithdraw}>
              Retirar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de Histórico/Extrato */}
      <Dialog open={historyDialogOpen} onOpenChange={setHistoryDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Histórico de Transações</DialogTitle>
            <DialogDescription>
              Extrato completo das transações do personagem
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {loadingTransactions ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <span className="ml-2 text-muted-foreground">Carregando histórico...</span>
              </div>
            ) : transactions.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Nenhuma transação encontrada.</p>
              </div>
            ) : (
              <ScrollArea className="h-[500px] pr-4">
                <div className="space-y-3">
                  {transactions.map((transaction) => {
                    const isPositive = transaction.type === 'deposit' || transaction.type === 'sale';
                    const typeLabels: Record<string, string> = {
                      deposit: 'Depósito',
                      withdraw: 'Retirada',
                      purchase: 'Compra',
                      sale: 'Venda'
                    };

                    return (
                      <Card key={transaction._id} className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant={isPositive ? 'default' : 'secondary'}>
                                {typeLabels[transaction.type] || transaction.type}
                              </Badge>
                              <span className="text-sm text-muted-foreground">
                                {new Date(transaction.createdAt).toLocaleString('pt-BR')}
                              </span>
                            </div>
                            <p className="text-sm font-medium mb-1">{transaction.description}</p>
                            {transaction.items && transaction.items.length > 0 && (
                              <div className="mt-2 space-y-1">
                                {transaction.items.map((item: any, idx: number) => (
                                  <p key={idx} className="text-xs text-muted-foreground">
                                    • {item.name} - {item.quantity}x - {item.price} PO cada
                                  </p>
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="text-right">
                            <p className={`text-lg font-bold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                              {isPositive ? '+' : '-'}{transaction.amount} PO
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Saldo: {transaction.balanceAfter} PO
                            </p>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </ScrollArea>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default WalletContent;

