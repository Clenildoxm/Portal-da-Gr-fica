import React, { useState, useEffect } from 'react';
import { productsData } from './data/products';
import { Order, OrderItem, ChatMessage, BrandIdentity, Product } from './types';
import Header from './components/Header';
import ProductCatalog from './components/ProductCatalog';
import QuotationCalculator from './components/QuotationCalculator';
import AiAssistant from './components/AiAssistant';
import OrderTracker from './components/OrderTracker';
import AdminPanel from './components/AdminPanel';
import CartDrawer from './components/CartDrawer';
import IdentityEditor from './components/IdentityEditor';
import { Sparkles, LayoutGrid, Calculator, HelpCircle, History, ShieldAlert, CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  message: string;
  description?: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export default function App() {
  // Views: 'catalog', 'calculator', 'assistant', 'orders', 'admin', 'identity'
  const [currentView, setView] = useState<string>('catalog');
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  // Toast notifications state
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (message: string, description?: string, type: ToastMessage['type'] = 'success') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, description, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 6000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Profile
  const [userProfile, setUserProfile] = useState({
    name: 'Clenildo Xavier',
    email: 'Clenildoxm@gmail.com'
  });

  // Dynamic Brand Identity (State synchronized with localStorage)
  const [brandIdentity, setBrandIdentity] = useState<BrandIdentity>({
    brandName: 'PRINT/OS',
    tagline: 'Portal da Gráfica',
    logoType: 'default',
    primaryColor: '#0f172a'
  });

  // State arrays loaded from localStorage
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [adminMultiplier, setAdminMultiplier] = useState<number>(1.15); // Default 15% margin
  const [activeProductId, setActiveProductId] = useState<string>('cartao_visita');
  
  // Suggested print setup received from Gemini AI
  const [aiSuggestion, setAiSuggestion] = useState<any>(null);

  // Pre-load data and seed database mock with some beautiful initial orders
  useEffect(() => {
    const savedCart = localStorage.getItem('grafica_cart');
    const savedOrders = localStorage.getItem('grafica_orders');
    const savedProfile = localStorage.getItem('grafica_profile');
    const savedMult = localStorage.getItem('grafica_mult');
    const savedBrand = localStorage.getItem('grafica_brand');
    const savedProducts = localStorage.getItem('grafica_products');

    if (savedCart) setCart(JSON.parse(savedCart));
    if (savedProfile) setUserProfile(JSON.parse(savedProfile));
    if (savedMult) setAdminMultiplier(parseFloat(savedMult));
    if (savedBrand) setBrandIdentity(JSON.parse(savedBrand));

    if (savedProducts) {
      let loadedProducts: Product[] = JSON.parse(savedProducts);
      // Ensure "cartao_visita" has the updated minimum quantity of 1000 and above
      loadedProducts = loadedProducts.map(prod => {
        if (prod.id === 'cartao_visita') {
          const hasOldQty = prod.options.quantities.some(q => q.count < 1000);
          if (hasOldQty) {
            return {
              ...prod,
              options: {
                ...prod.options,
                quantities: [
                  { count: 1000, discountFactor: 1.0 },
                  { count: 2000, discountFactor: 0.85 },
                  { count: 5000, discountFactor: 0.72 },
                  { count: 10000, discountFactor: 0.60 }
                ]
              }
            };
          }
        }
        return prod;
      });
      setProducts(loadedProducts);
      localStorage.setItem('grafica_products', JSON.stringify(loadedProducts));
    } else {
      setProducts(productsData);
      localStorage.setItem('grafica_products', JSON.stringify(productsData));
    }

    if (savedOrders) {
      setOrders(JSON.parse(savedOrders));
    } else {
      // Seed with some nice default orders
      const seedOrders: Order[] = [
        {
          id: '10294',
          createdAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
          clientName: 'Clenildo Xavier',
          clientEmail: 'Clenildoxm@gmail.com',
          clientPhone: '(11) 98888-7777',
          status: 'in_production',
          paymentStatus: 'paid',
          paymentMethod: 'pix',
          totalPrice: 115.50,
          items: [
            {
              productId: 'cartao_visita',
              productName: 'Cartões de Visita',
              format: 'Padrão (9x5 cm)',
              paper: 'Couché 300g (Firme e resistente)',
              color: '4x4 - Colorido Frente e Verso',
              finishings: ['Laminação Fosca (Toque Macio)', 'Cantos Arredondados'],
              quantity: 250,
              calculatedPrice: 115.50,
              deliveryType: 'pickup',
              deliveryPrice: 0,
              artworkType: 'user_upload',
              artworkFile: { name: 'meu_layout_advocacia.pdf', size: '2.4 MB' },
              deliveryDays: 3
            }
          ]
        },
        {
          id: '10295',
          createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
          clientName: 'Clenildo Xavier',
          clientEmail: 'Clenildoxm@gmail.com',
          clientPhone: '(11) 98888-7777',
          status: 'pending_payment',
          paymentStatus: 'pending',
          paymentMethod: 'pix',
          totalPrice: 212.00,
          items: [
            {
              productId: 'flyer_panfleto',
              productName: 'Panfletos e Flyers',
              format: 'A5 (14x20 cm)',
              paper: 'Couché Brilho 115g (Tradicional Leve)',
              color: '4x0 - Colorido Apenas Frente',
              finishings: ['Dobra Central (Vinco de dobra)'],
              quantity: 500,
              calculatedPrice: 212.00,
              deliveryType: 'delivery',
              deliveryPrice: 25.00,
              artworkType: 'needs_design',
              artworkText: 'Burguer Delivery: Sabor inigualável! Compre 1 leve outro de terça a quinta. Tel: 9999-8888',
              deliveryDays: 5
            }
          ],
          deliveryAddress: {
            street: 'Rua das Flores, 451',
            city: 'São Paulo',
            state: 'SP',
            zipCode: '01234-567'
          }
        }
      ];
      setOrders(seedOrders);
      localStorage.setItem('grafica_orders', JSON.stringify(seedOrders));
    }
  }, []);

  // Sync to local storage
  useEffect(() => {
    if (cart.length > 0) localStorage.setItem('grafica_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (orders.length > 0) localStorage.setItem('grafica_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('grafica_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('grafica_mult', adminMultiplier.toString());
  }, [adminMultiplier]);

  useEffect(() => {
    localStorage.setItem('grafica_brand', JSON.stringify(brandIdentity));
  }, [brandIdentity]);

  useEffect(() => {
    if (products.length > 0) {
      localStorage.setItem('grafica_products', JSON.stringify(products));
    }
  }, [products]);

  // AI Chat History state
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    {
      sender: 'assistant',
      text: "Olá! Sou seu **Consultor de Design e Impressos do Portal da Gráfica**, movido por Inteligência Artificial (Gemini).\n\nMe conte: o que você precisa produzir hoje? \n\n*Exemplos:* \n- \"Preciso de cartões de visita premium para um escritório de advocacia nas cores dourado e preto.\"\n- \"Vou lançar uma hamburgueria, que tipo de panfleto e adesivos você sugere para embalagem?\"\n- \"Quero produzir banners e lonas para a fachada da minha loja de roupas com ilhós.\"",
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  // Operations handlers
  const handleSelectProduct = (productId: string) => {
    setActiveProductId(productId);
    setView('calculator');
  };

  const handleOpenAssistant = () => {
    setView('assistant');
  };

  const handleApplySuggestion = (suggestion: any) => {
    setAiSuggestion(suggestion);
    setActiveProductId(suggestion.productId);
    setView('calculator');
  };

  const handleAddProductToCart = (item: OrderItem) => {
    const updated = [...cart, item];
    setCart(updated);
    localStorage.setItem('grafica_cart', JSON.stringify(updated));
    setIsCartOpen(true);
  };

  const handleRemoveFromCart = (idx: number) => {
    const updated = cart.filter((_, i) => i !== idx);
    setCart(updated);
    localStorage.setItem('grafica_cart', JSON.stringify(updated));
  };

  const handlePlaceOrder = (orderData: Omit<Order, 'id' | 'createdAt' | 'status' | 'paymentStatus'>) => {
    const newOrder: Order = {
      ...orderData,
      id: Math.floor(10000 + Math.random() * 90000).toString(),
      createdAt: new Date().toISOString(),
      status: orderData.paymentMethod === 'pix' ? 'pending_payment' : 'preparing_artwork',
      paymentStatus: orderData.paymentMethod === 'pix' ? 'pending' : 'paid'
    };

    const updated = [newOrder, ...orders];
    setOrders(updated);
    setCart([]);
    localStorage.removeItem('grafica_cart');
    localStorage.setItem('grafica_orders', JSON.stringify(updated));
    setView('orders');
  };

  const handleUpdateOrderStatus = (orderId: string, status: Order['status']) => {
    const oldOrder = orders.find(o => o.id === orderId);
    if (oldOrder) {
      const isPending = oldOrder.status === 'pending_payment' || oldOrder.status === 'preparing_artwork';
      if (isPending && status === 'in_production') {
        addToast(
          'Pedido em Produção! 🚀',
          `O status do pedido #${orderId} de "${oldOrder.clientName}" foi alterado para "Em Produção".`,
          'success'
        );
      }
    }
    const updated = orders.map(o => o.id === orderId ? { ...o, status } : o);
    setOrders(updated);
    localStorage.setItem('grafica_orders', JSON.stringify(updated));
  };

  const handleUpdatePaymentStatus = (orderId: string, paid: 'paid' | 'pending') => {
    const updated = orders.map(o => o.id === orderId ? { 
      ...o, 
      paymentStatus: paid,
      status: paid === 'paid' && o.status === 'pending_payment' ? 'preparing_artwork' as const : o.status 
    } : o);
    setOrders(updated);
    localStorage.setItem('grafica_orders', JSON.stringify(updated));
  };

  const handlePayOrder = (orderId: string) => {
    const updated = orders.map(o => o.id === orderId ? { 
      ...o, 
      paymentStatus: 'paid' as const, 
      status: 'preparing_artwork' as const 
    } : o);
    setOrders(updated);
    localStorage.setItem('grafica_orders', JSON.stringify(updated));
  };

  const handleUpdateOrder = (updatedOrder: Order) => {
    const oldOrder = orders.find(o => o.id === updatedOrder.id);
    if (oldOrder) {
      const isPending = oldOrder.status === 'pending_payment' || oldOrder.status === 'preparing_artwork';
      if (isPending && updatedOrder.status === 'in_production') {
        addToast(
          'Pedido em Produção! 🚀',
          `O status do pedido #${updatedOrder.id} de "${updatedOrder.clientName}" foi alterado para "Em Produção".`,
          'success'
        );
      }
    }
    const updated = orders.map(o => o.id === updatedOrder.id ? updatedOrder : o);
    setOrders(updated);
    localStorage.setItem('grafica_orders', JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-800">
      {/* Navbar Header */}
      <Header
        currentView={currentView}
        setView={setView}
        cartCount={cart.length}
        openCart={() => setIsCartOpen(true)}
        isAdmin={isAdmin}
        setIsAdmin={setIsAdmin}
        userProfile={userProfile}
        setUserProfile={setUserProfile}
        brandIdentity={brandIdentity}
      />

      {/* Main Viewport Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        
        {/* Role Quick Switch Alert info for visual awareness */}
        {isAdmin && (
          <div className="mt-4 bg-amber-500 text-white rounded-xl p-3 text-xs font-semibold flex items-center space-x-2 animate-pulse shadow-sm shadow-amber-500/10">
            <ShieldAlert className="h-4 w-4" />
            <span>Você está operando como Administrador da Gráfica. Clique em "Modo Admin: Ativo" na barra superior para retornar ao modo cliente.</span>
          </div>
        )}

        {/* View Router switcher */}
        {(() => {
          if (isAdmin) {
            return (
              <AdminPanel
                orders={orders}
                products={products}
                onAddProduct={(newProd: Product) => {
                  setProducts(prev => [...prev, newProd]);
                  addToast('Produto Cadastrado!', `O produto "${newProd.name}" foi adicionado com sucesso ao catálogo.`, 'success');
                }}
                onEditProduct={(updatedProd: Product) => {
                  setProducts(prev => prev.map(p => p.id === updatedProd.id ? updatedProd : p));
                  addToast('Produto Atualizado!', `O produto "${updatedProd.name}" foi atualizado com sucesso.`, 'success');
                }}
                adminMultiplier={adminMultiplier}
                setAdminMultiplier={setAdminMultiplier}
                onUpdateOrderStatus={handleUpdateOrderStatus}
                onUpdatePaymentStatus={handleUpdatePaymentStatus}
                brandIdentity={brandIdentity}
              />
            );
          }

          switch (currentView) {
            case 'catalog':
              return (
                <ProductCatalog
                  products={products}
                  onSelectProduct={handleSelectProduct}
                  onOpenAssistant={handleOpenAssistant}
                />
              );
            case 'calculator':
              return (
                <QuotationCalculator
                  products={products}
                  selectedProductId={activeProductId}
                  onAddProductToCart={handleAddProductToCart}
                  adminMultiplier={adminMultiplier}
                  initialSuggestion={aiSuggestion}
                  clearSuggestion={() => setAiSuggestion(null)}
                />
              );
            case 'assistant':
              return (
                <AiAssistant
                  chatHistory={chatHistory}
                  setChatHistory={setChatHistory}
                  onApplySuggestion={handleApplySuggestion}
                />
              );
            case 'identity':
              return (
                <IdentityEditor
                  brandIdentity={brandIdentity}
                  onSaveIdentity={setBrandIdentity}
                  userProfileName={userProfile.name}
                />
              );
            case 'orders':
              return (
                <OrderTracker
                  orders={orders}
                  onPayOrder={handlePayOrder}
                  onUpdateOrder={handleUpdateOrder}
                  adminMultiplier={adminMultiplier}
                />
              );
            default:
              return (
                <ProductCatalog
                  products={productsData}
                  onSelectProduct={handleSelectProduct}
                  onOpenAssistant={handleOpenAssistant}
                />
              );
          }
        })()}

      </main>

      {/* Cart Slider Overlay */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onRemoveFromCart={handleRemoveFromCart}
        onPlaceOrder={handlePlaceOrder}
        userProfile={userProfile}
      />

      {/* Floating help advice widget bottom right for dynamic reassurance */}
      {!isAdmin && currentView !== 'assistant' && (
        <button
          onClick={() => setView('assistant')}
          className="fixed bottom-6 right-6 p-4 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl shadow-xl shadow-brand-500/30 flex items-center space-x-2 transition-all transform hover:-translate-y-1 hover:scale-105 z-30 cursor-pointer"
        >
          <Sparkles className="h-5 w-5 text-yellow-300 animate-pulse" />
          <span className="text-xs font-bold font-display">Dúvida Técnica? Fale com a I.A.</span>
        </button>
      )}

      {/* Humblest micro credits info bar - architectural honesty and literal titles */}
      <footer className="bg-white border-t border-gray-100 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400 font-medium">
          <span>© 2026 Portal da Gráfica. Todos os direitos reservados.</span>
          <div className="flex space-x-4">
            <span className="hover:text-gray-600 cursor-pointer">Termos de Uso</span>
            <span>•</span>
            <span className="hover:text-gray-600 cursor-pointer">Política de Privacidade</span>
            <span>•</span>
            <span className="hover:text-gray-600 cursor-pointer" onClick={() => setIsAdmin(true)}>Acesso Restrito</span>
          </div>
        </div>
      </footer>

      {/* Floating Toast Notification Stack (Top-Right) */}
      <div className="fixed top-24 right-6 z-50 flex flex-col gap-3 max-w-md w-full pointer-events-none" id="toast-notifications-portal">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className="pointer-events-auto p-4 shadow-2xl flex items-start space-x-3 bg-slate-950 border border-slate-800 text-white animate-slide-in relative overflow-hidden"
            style={{ borderLeftColor: brandIdentity.primaryColor !== '#0f172a' ? brandIdentity.primaryColor : '#06b6d4', borderLeftWidth: '4px' }}
          >
            <div className="shrink-0 mt-0.5">
              {toast.type === 'success' ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              ) : (
                <Info className="h-5 w-5 text-cyan-400 animate-pulse" />
              )}
            </div>
            
            <div className="flex-1 space-y-1">
              <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-100">
                {toast.message}
              </h5>
              {toast.description && (
                <p className="text-[10px] text-slate-300 font-mono leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>

            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-500 hover:text-white transition-colors cursor-pointer self-start p-0.5"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
