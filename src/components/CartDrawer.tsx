import { OrderItem, Order } from '../types';
import { 
  X, ShoppingBag, Trash2, ArrowRight, Truck, 
  MapPin, Check, CreditCard, Sparkles, AlertCircle 
} from 'lucide-react';
import React, { useState } from 'react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: OrderItem[];
  onRemoveFromCart: (idx: number) => void;
  onPlaceOrder: (order: Omit<Order, 'id' | 'createdAt' | 'status' | 'paymentStatus'>) => void;
  userProfile: { name: string; email: string };
}

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  onRemoveFromCart,
  onPlaceOrder,
  userProfile
}: CartDrawerProps) {
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'credit_card'>('pix');
  const [deliveryMethod, setDeliveryMethod] = useState<'pickup' | 'delivery'>('pickup');
  
  // Shipping Address Fields
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');

  // Credit Card Fields
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Client Validation Fields
  const [email, setEmail] = useState(userProfile.email || '');
  const [phone, setPhone] = useState('(11) 98888-7777');
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');

  const [checkoutStep, setCheckoutStep] = useState<'review' | 'details' | 'success'>('review');

  if (!isOpen) return null;

  const totalCartValue = cart.reduce((sum, item) => sum + item.calculatedPrice, 0);

  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, '');
    const limited = digits.slice(0, 11);
    
    if (limited.length === 0) return '';
    if (limited.length <= 2) return `(${limited}`;
    if (limited.length <= 6) return `(${limited.slice(0, 2)}) ${limited.slice(2)}`;
    if (limited.length <= 10) return `(${limited.slice(0, 2)}) ${limited.slice(2, 6)}-${limited.slice(6)}`;
    return `(${limited.slice(0, 2)}) ${limited.slice(2, 7)}-${limited.slice(7)}`;
  };

  const isValidEmail = (emailStr: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(emailStr);
  };

  const isValidPhone = (phoneStr: string) => {
    const digits = phoneStr.replace(/\D/g, '');
    return digits.length === 10 || digits.length === 11;
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();

    let valid = true;
    
    if (!email.trim()) {
      setEmailError('O e-mail é obrigatório para notificações do pedido.');
      valid = false;
    } else if (!isValidEmail(email)) {
      setEmailError('Por favor, digite um e-mail válido (ex: voce@exemplo.com).');
      valid = false;
    } else {
      setEmailError('');
    }

    if (!phone.trim()) {
      setPhoneError('O telefone é obrigatório para contato de entrega.');
      valid = false;
    } else if (!isValidPhone(phone)) {
      setPhoneError('Por favor, digite um telefone válido com DDD (10 ou 11 dígitos).');
      valid = false;
    } else {
      setPhoneError('');
    }

    if (!valid) return;
    
    const deliveryAddress = deliveryMethod === 'delivery' ? {
      street,
      city,
      state,
      zipCode
    } : undefined;

    onPlaceOrder({
      items: cart,
      totalPrice: totalCartValue,
      clientName: userProfile.name,
      clientEmail: email,
      clientPhone: phone,
      paymentMethod,
      deliveryAddress
    });

    setCheckoutStep('success');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" id="cart-drawer-overlay">
      <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-xs" onClick={onClose} />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white border-l border-slate-200 shadow-none flex flex-col h-full">
          
          {/* Header */}
          <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 bg-slate-100 text-slate-900 rounded-none border border-slate-200">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <h2 className="font-display font-black text-sm uppercase tracking-wider text-slate-900">Seu Carrinho</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-900 transition-colors cursor-pointer rounded-none border border-transparent hover:border-slate-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Cart Contents conditional on step */}
          {checkoutStep === 'review' && (
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {cart.length === 0 ? (
                <div className="py-20 text-center space-y-3">
                  <div className="h-10 w-10 bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 mx-auto rounded-none">
                    <ShoppingBag className="h-5 w-5" />
                  </div>
                  <p className="text-xs text-slate-500 font-mono uppercase tracking-wider">Seu carrinho está vazio.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 space-y-4">
                  {cart.map((item, idx) => (
                    <div key={idx} className="flex items-start justify-between gap-4 py-3 first:pt-0">
                      <div className="space-y-1">
                        <span className="text-xs font-black uppercase tracking-wider text-slate-900">{item.productName}</span>
                        <div className="text-[10px] text-slate-500 font-mono space-y-0.5 uppercase">
                          <p>{item.format} • {item.paper}</p>
                          <p>Cores: {item.color.split(' - ')[0]}</p>
                          {item.finishings && item.finishings.length > 0 && (
                            <p className="text-cyan-600 font-bold truncate max-w-[260px]">
                              {item.finishings.join(', ')}
                            </p>
                          )}
                          <p className="font-black text-slate-700">{item.quantity} un</p>
                        </div>
                      </div>

                      <div className="text-right shrink-0 flex flex-col justify-between h-full items-end">
                        <button
                          onClick={() => onRemoveFromCart(idx)}
                          className="p-1 text-slate-400 hover:text-red-600 hover:bg-slate-50 rounded-none border border-transparent hover:border-slate-200"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        <span className="font-mono text-xs font-black text-slate-900 block mt-3">
                          R$ {item.calculatedPrice.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {checkoutStep === 'details' && (
            <form onSubmit={handleSubmitOrder} className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
              
              {/* Client Identification and Contact Info with Validation */}
              <div className="bg-slate-50 p-4 rounded-none border border-slate-200 space-y-4">
                <span className="block text-[10px] font-black text-slate-900 uppercase tracking-widest border-b border-slate-200 pb-1.5">
                  Identificação do Cliente
                </span>
                
                <div>
                  <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest">
                    E-mail de Contato
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="voce@exemplo.com"
                    className={`w-full bg-white border p-2 rounded-none text-xs mt-1 focus:outline-none focus:ring-1 font-bold ${
                      emailError ? 'border-red-500 focus:ring-red-500 bg-red-50/10' : 'border-slate-200 focus:ring-cyan-500'
                    }`}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError('');
                    }}
                    onBlur={() => {
                      if (!email.trim()) {
                        setEmailError('O e-mail é obrigatório para notificações do pedido.');
                      } else if (!isValidEmail(email)) {
                        setEmailError('Por favor, digite um e-mail válido (ex: voce@exemplo.com).');
                      } else {
                        setEmailError('');
                      }
                    }}
                  />
                  {emailError && (
                    <p className="text-[10px] text-red-600 font-mono mt-1 flex items-center gap-1 font-semibold">
                      <AlertCircle className="h-3.5 w-3.5 text-red-500 shrink-0" />
                      <span>{emailError}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest">
                    Telefone / WhatsApp
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="(11) 99999-9999"
                    className={`w-full bg-white border p-2 rounded-none text-xs mt-1 focus:outline-none focus:ring-1 font-bold ${
                      phoneError ? 'border-red-500 focus:ring-red-500 bg-red-50/10' : 'border-slate-200 focus:ring-cyan-500'
                    }`}
                    value={phone}
                    onChange={(e) => {
                      const formatted = formatPhone(e.target.value);
                      setPhone(formatted);
                      if (phoneError) setPhoneError('');
                    }}
                    onBlur={() => {
                      if (!phone.trim()) {
                        setPhoneError('O telefone é obrigatório para contato de entrega.');
                      } else if (!isValidPhone(phone)) {
                        setPhoneError('Por favor, digite um telefone válido com DDD (10 ou 11 dígitos).');
                      } else {
                        setPhoneError('');
                      }
                    }}
                  />
                  {phoneError && (
                    <p className="text-[10px] text-red-600 font-mono mt-1 flex items-center gap-1 font-semibold">
                      <AlertCircle className="h-3.5 w-3.5 text-red-500 shrink-0" />
                      <span>{phoneError}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Delivery Choice */}
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Método de Entrega</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('pickup')}
                    className={`p-3 rounded-none border text-xs font-bold uppercase tracking-wider text-center transition-all ${
                      deliveryMethod === 'pickup' ? 'bg-slate-50 text-slate-900 border-cyan-500 ring-1 ring-cyan-500' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-900'
                    }`}
                  >
                    Retirar na Gráfica (Grátis)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod('delivery')}
                    className={`p-3 rounded-none border text-xs font-bold uppercase tracking-wider text-center transition-all ${
                      deliveryMethod === 'delivery' ? 'bg-slate-50 text-slate-900 border-cyan-500 ring-1 ring-cyan-500' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-900'
                    }`}
                  >
                    Entrega em Endereço
                  </button>
                </div>
              </div>

              {/* Delivery Address fields */}
              {deliveryMethod === 'delivery' && (
                <div className="bg-slate-50 p-4 rounded-none border border-slate-200 space-y-3">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Rua e Número</label>
                    <input
                      type="text"
                      required
                      placeholder="Av. Paulista, 1000 - Apto 51"
                      className="w-full bg-white border border-slate-200 p-2 rounded-none text-xs mt-1 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-bold"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Cidade</label>
                      <input
                        type="text"
                        required
                        placeholder="São Paulo"
                        className="w-full bg-white border border-slate-200 p-2 rounded-none text-xs mt-1 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-bold"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Estado</label>
                      <input
                        type="text"
                        required
                        placeholder="SP"
                        className="w-full bg-white border border-slate-200 p-2 rounded-none text-xs mt-1 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-bold"
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">CEP</label>
                    <input
                      type="text"
                      required
                      placeholder="01310-100"
                      className="w-full bg-white border border-slate-200 p-2 rounded-none text-xs mt-1 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-bold"
                      value={zipCode}
                      onChange={(e) => setZipCode(e.target.value)}
                    />
                  </div>
                </div>
              )}

              {/* Payment choice */}
              <div className="space-y-2">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Método de Pagamento</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('pix')}
                    className={`p-3 rounded-none border text-xs font-bold uppercase tracking-wider text-center transition-all flex items-center justify-center space-x-1.5 ${
                      paymentMethod === 'pix' ? 'bg-slate-50 text-slate-900 border-cyan-500 ring-1 ring-cyan-500' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-900'
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5 text-cyan-500" />
                    <span>PIX Instantâneo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('credit_card')}
                    className={`p-3 rounded-none border text-xs font-bold uppercase tracking-wider text-center transition-all flex items-center justify-center space-x-1.5 ${
                      paymentMethod === 'credit_card' ? 'bg-slate-50 text-slate-900 border-cyan-500 ring-1 ring-cyan-500' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-900'
                    }`}
                  >
                    <CreditCard className="h-3.5 w-3.5 text-slate-800" />
                    <span>Cartão de Crédito</span>
                  </button>
                </div>
              </div>

              {/* Credit Card inputs */}
              {paymentMethod === 'credit_card' && (
                <div className="bg-slate-50 p-4 rounded-none border border-slate-200 space-y-3">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Número do Cartão</label>
                    <input
                      type="text"
                      required
                      placeholder="4000 1234 5678 9010"
                      className="w-full bg-white border border-slate-200 p-2 rounded-none text-xs mt-1 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-bold"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Nome impresso no Cartão</label>
                    <input
                      type="text"
                      required
                      placeholder="JOÃO DA SILVA"
                      className="w-full bg-white border border-slate-200 p-2 rounded-none text-xs mt-1 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-bold"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Validade</label>
                      <input
                        type="text"
                        required
                        placeholder="12/30"
                        className="w-full bg-white border border-slate-200 p-2 rounded-none text-xs mt-1 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-bold"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">CVV</label>
                      <input
                        type="text"
                        required
                        placeholder="123"
                        className="w-full bg-white border border-slate-200 p-2 rounded-none text-xs mt-1 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-bold"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Submit panel */}
              <div className="bg-slate-900 border-l-4 border-cyan-500 p-4 text-[11px] text-slate-300 font-mono">
                <div className="flex items-start space-x-2">
                  <AlertCircle className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>
                    O pedido será enviado para a fila de produção da gráfica rápida. Para pedidos via PIX, o código gerado estará disponível na sua tela de pedidos.
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-slate-950 hover:bg-slate-900 text-white font-black uppercase tracking-widest text-xs transition-all flex items-center justify-center space-x-1.5 border border-slate-950 hover:border-slate-900 cursor-pointer"
              >
                <Check className="h-4 w-4" />
                <span>Confirmar e Enviar Pedido</span>
              </button>

            </form>
          )}

          {checkoutStep === 'success' && (
            <div className="flex-1 flex flex-col justify-center items-center px-6 py-4 space-y-4 text-center">
              <div className="h-14 w-14 bg-emerald-100 text-emerald-600 border border-emerald-200 flex items-center justify-center rounded-none shadow-none">
                <Check className="h-7 w-7" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-display font-black text-sm uppercase tracking-wider text-slate-900">Pedido Recebido!</h3>
                <p className="text-xs text-slate-500 font-mono leading-relaxed">
                  Agradecemos a preferência! Seu orçamento foi convertido em ordem de serviço operacional. Você pode conferir os detalhes na aba "Meus Pedidos" ou simular o pagamento.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCheckoutStep('review');
                  onClose();
                }}
                className="px-5 py-3 bg-slate-950 hover:bg-slate-900 text-white text-xs font-black uppercase tracking-widest transition-all border border-slate-950 hover:border-slate-900 cursor-pointer"
              >
                Ver meus Pedidos
              </button>
            </div>
          )}

          {/* Bottom Summary Bar */}
          {cart.length > 0 && checkoutStep !== 'success' && (
            <div className="p-6 border-t border-slate-200 space-y-4 bg-slate-50">
              <div className="flex items-baseline justify-between font-bold">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Subtotal do Carrinho:</span>
                <span className="font-display font-black text-lg text-slate-950">
                  R$ {totalCartValue.toFixed(2)}
                </span>
              </div>

              {checkoutStep === 'review' && (
                <button
                  onClick={() => setCheckoutStep('details')}
                  className="w-full py-4 bg-slate-950 hover:bg-slate-900 text-white text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center space-x-1.5 border border-slate-950 hover:border-slate-900 cursor-pointer"
                >
                  <span>Ir para Identificação & Entrega</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
