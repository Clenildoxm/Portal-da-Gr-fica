import React, { useState } from 'react';
import { Printer, ShoppingCart, User, ShieldAlert, FileText, Sparkles, HelpCircle, Palette } from 'lucide-react';
import { OrderItem, BrandIdentity } from '../types';

interface HeaderProps {
  currentView: string;
  setView: (view: string) => void;
  cartCount: number;
  openCart: () => void;
  isAdmin: boolean;
  setIsAdmin: (isAdmin: boolean) => void;
  userProfile: { name: string; email: string };
  setUserProfile: (profile: { name: string; email: string }) => void;
  brandIdentity: BrandIdentity;
}

export default function Header({
  currentView,
  setView,
  cartCount,
  openCart,
  isAdmin,
  setIsAdmin,
  userProfile,
  setUserProfile,
  brandIdentity
}: HeaderProps) {
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [tempName, setTempName] = useState(userProfile.name);
  const [tempEmail, setTempEmail] = useState(userProfile.email);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setUserProfile({ name: tempName, email: tempEmail });
    setShowProfileModal(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div 
            onClick={() => { setView('catalog'); setIsAdmin(false); }}
            className="flex items-center space-x-3 cursor-pointer group"
            id="header-logo"
          >
            {brandIdentity.logoType === 'default' ? (
              <div className="w-8 h-8 flex flex-wrap shrink-0 mr-1 transition-transform group-hover:scale-105">
                <div className="w-4 h-4 bg-cyan-400"></div>
                <div className="w-4 h-4 bg-magenta-500"></div>
                <div className="w-4 h-4 bg-yellow-400"></div>
                <div className="w-4 h-4 bg-slate-900 border border-white/20"></div>
              </div>
            ) : brandIdentity.logoType === 'ai_generated' && brandIdentity.logoSvg ? (
              <div 
                className="w-8 h-8 flex items-center justify-center shrink-0 mr-1 transition-transform group-hover:scale-105 p-0.5 border border-slate-200 bg-white"
                style={{ color: brandIdentity.primaryColor }}
                dangerouslySetInnerHTML={{ __html: brandIdentity.logoSvg }}
              />
            ) : brandIdentity.logoUrl ? (
              <div className="w-8 h-8 flex items-center justify-center shrink-0 mr-1 transition-transform group-hover:scale-105 overflow-hidden border border-slate-200 bg-white p-0.5">
                <img src={brandIdentity.logoUrl} alt="Logo" className="max-w-full max-h-full object-contain" />
              </div>
            ) : (
              <div className="w-8 h-8 flex flex-wrap shrink-0 mr-1 transition-transform group-hover:scale-105">
                <div className="w-4 h-4 bg-cyan-400"></div>
                <div className="w-4 h-4 bg-magenta-500"></div>
                <div className="w-4 h-4 bg-yellow-400"></div>
                <div className="w-4 h-4 bg-slate-900 border border-white/20"></div>
              </div>
            )}
            <div>
              <span className="font-display font-black text-xl tracking-tighter text-slate-900 block leading-none" style={{ color: brandIdentity.primaryColor !== '#0f172a' ? brandIdentity.primaryColor : undefined }}>
                {brandIdentity.brandName}
              </span>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest block mt-1">
                {brandIdentity.tagline}
              </span>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="hidden md:flex items-center space-x-2" id="desktop-nav">
            <button
              onClick={() => { setView('catalog'); setIsAdmin(false); }}
              className={`px-4 py-2.5 rounded-none font-bold text-xs uppercase tracking-wider transition-all border-b-2 ${
                currentView === 'catalog' && !isAdmin
                  ? 'border-cyan-500 text-slate-900 bg-slate-50'
                  : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
              id="nav-catalog"
            >
              Catálogo de Produtos
            </button>
            <button
              onClick={() => { setView('calculator'); setIsAdmin(false); }}
              className={`px-4 py-2.5 rounded-none font-bold text-xs uppercase tracking-wider transition-all border-b-2 ${
                currentView === 'calculator' && !isAdmin
                  ? 'border-magenta-500 text-slate-900 bg-slate-50'
                  : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
              id="nav-calculator"
            >
              Calculadora de Orçamentos
            </button>
            <button
              onClick={() => { setView('assistant'); setIsAdmin(false); }}
              className={`px-4 py-2.5 rounded-none font-bold text-xs uppercase tracking-wider transition-all border-b-2 flex items-center space-x-1.5 ${
                currentView === 'assistant' && !isAdmin
                  ? 'border-yellow-400 text-slate-900 bg-slate-50'
                  : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
              id="nav-assistant"
            >
              <Sparkles className="h-3.5 w-3.5 text-magenta-500" />
              <span>Assistente I.A.</span>
            </button>
            <button
              onClick={() => { setView('identity'); setIsAdmin(false); }}
              className={`px-4 py-2.5 rounded-none font-bold text-xs uppercase tracking-wider transition-all border-b-2 flex items-center space-x-1.5 ${
                currentView === 'identity' && !isAdmin
                  ? 'border-cyan-500 text-slate-900 bg-slate-50'
                  : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
              id="nav-identity"
            >
              <Palette className="h-3.5 w-3.5 text-cyan-600 animate-pulse" />
              <span>Identidade Visual</span>
            </button>
            <button
              onClick={() => { setView('orders'); setIsAdmin(false); }}
              className={`px-4 py-2.5 rounded-none font-bold text-xs uppercase tracking-wider transition-all border-b-2 ${
                currentView === 'orders' && !isAdmin
                  ? 'border-slate-900 text-slate-900 bg-slate-50'
                  : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
              id="nav-orders"
            >
              Meus Pedidos
            </button>
          </nav>

          {/* Actions */}
          <div className="flex items-center space-x-2">
            {/* Admin Toggle */}
            <button
              onClick={() => {
                const targetState = !isAdmin;
                setIsAdmin(targetState);
                setView(targetState ? 'admin' : 'catalog');
              }}
              className={`p-2.5 rounded-none border text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center space-x-1.5 ${
                isAdmin
                  ? 'bg-amber-500 text-white border-amber-500'
                  : 'bg-white text-slate-500 border-slate-200 hover:border-slate-900 hover:text-slate-900'
              }`}
              title={isAdmin ? "Sair do Painel Admin" : "Entrar como Administrador da Gráfica"}
              id="btn-admin-toggle"
            >
              <ShieldAlert className="h-4 w-4" />
              <span className="hidden lg:inline">{isAdmin ? "Modo Admin: Ativo" : "Área Admin"}</span>
            </button>

            {/* Shopping Cart */}
            {!isAdmin && (
              <button
                onClick={openCart}
                className="relative p-2.5 rounded-none bg-white hover:bg-slate-50 text-slate-900 border border-slate-200 hover:border-slate-900 transition-all cursor-pointer"
                id="btn-cart-toggle"
              >
                <ShoppingCart className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-none bg-magenta-500 text-[10px] font-black text-white">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            {/* User Profile Info */}
            <button
              onClick={() => setShowProfileModal(true)}
              className="p-2.5 rounded-none bg-white hover:bg-slate-50 text-slate-900 border border-slate-200 hover:border-slate-900 transition-all cursor-pointer"
              title="Dados do Cliente"
              id="btn-profile-toggle"
            >
              <User className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navbar Bottom Rail */}
      <div className="md:hidden flex items-center justify-around bg-white border-t border-slate-200 py-3 px-2">
        <button
          onClick={() => { setView('catalog'); setIsAdmin(false); }}
          className={`flex flex-col items-center space-y-1 text-[10px] uppercase font-bold tracking-wider transition-all ${
            currentView === 'catalog' && !isAdmin ? 'text-cyan-600' : 'text-slate-400'
          }`}
        >
          <Printer className="h-4 w-4" />
          <span>Catálogo</span>
        </button>
        <button
          onClick={() => { setView('calculator'); setIsAdmin(false); }}
          className={`flex flex-col items-center space-y-1 text-[10px] uppercase font-bold tracking-wider transition-all ${
            currentView === 'calculator' && !isAdmin ? 'text-magenta-500' : 'text-slate-400'
          }`}
        >
          <FileText className="h-4 w-4" />
          <span>Calculadora</span>
        </button>
        <button
          onClick={() => { setView('assistant'); setIsAdmin(false); }}
          className={`flex flex-col items-center space-y-1 text-[10px] uppercase font-bold tracking-wider transition-all ${
            currentView === 'assistant' && !isAdmin ? 'text-magenta-500' : 'text-slate-400'
          }`}
        >
          <Sparkles className="h-4 w-4 text-magenta-500" />
          <span>I.A.</span>
        </button>
        <button
          onClick={() => { setView('identity'); setIsAdmin(false); }}
          className={`flex flex-col items-center space-y-1 text-[10px] uppercase font-bold tracking-wider transition-all ${
            currentView === 'identity' && !isAdmin ? 'text-cyan-600 font-black' : 'text-slate-400'
          }`}
        >
          <Palette className="h-4 w-4 text-cyan-600 animate-pulse" />
          <span>Identidade</span>
        </button>
        <button
          onClick={() => { setView('orders'); setIsAdmin(false); }}
          className={`flex flex-col items-center space-y-1 text-[10px] uppercase font-bold tracking-wider transition-all ${
            currentView === 'orders' && !isAdmin ? 'text-slate-900' : 'text-slate-400'
          }`}
        >
          <FileText className="h-4 w-4" />
          <span>Pedidos</span>
        </button>
      </div>

      {/* User Info Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 animate-fade-in backdrop-blur-xs">
          <div className="bg-white rounded-none max-w-md w-full p-6 shadow-none border border-slate-200">
            <h3 className="font-display font-black text-lg text-slate-900 mb-2 flex items-center space-x-2">
              <User className="h-5 w-5 text-cyan-600" />
              <span>Identificação do Cliente</span>
            </h3>
            <p className="text-xs text-slate-500 mb-4 font-medium">
              Estes dados serão utilizados para registrar seus orçamentos e simulações de compra.
            </p>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Nome Completo</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-none focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 text-sm font-semibold"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">E-mail</label>
                <input
                  type="email"
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-none focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 text-sm font-semibold"
                  value={tempEmail}
                  onChange={(e) => setTempEmail(e.target.value)}
                />
              </div>
              <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-500 rounded-none text-xs font-bold uppercase tracking-wider hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-cyan-600 text-white rounded-none text-xs font-bold uppercase tracking-wider hover:bg-cyan-700"
                >
                  Confirmar Dados
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
