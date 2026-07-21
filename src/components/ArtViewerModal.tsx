import React, { useState, useEffect } from 'react';
import { Order, OrderItem, Product } from '../types';
import { productsData } from '../data/products';
import { 
  X, Upload, Check, Trash2, Eye, Sliders, Info, Sparkles, 
  ChevronRight, RefreshCw, Layers, Printer, FileText, CheckCircle2
} from 'lucide-react';
import * as Icons from 'lucide-react';

interface ArtViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order;
  onSaveOrder: (updatedOrder: Order) => void;
  adminMultiplier: number;
}

// Available icon options for procedurally designed logo
const LOGO_ICONS = [
  { name: 'Sparkles', label: 'Estrela / Brilho' },
  { name: 'Scale', label: 'Balança (Advocacia)' },
  { name: 'ShoppingBag', label: 'Sacola (Moda / Varejo)' },
  { name: 'Coffee', label: 'Café (Cafeteria / Bistrô)' },
  { name: 'Pizza', label: 'Pizza / Alimentos' },
  { name: 'Flame', label: 'Fogo (Hamburgueria)' },
  { name: 'Printer', label: 'Impressora (Gráfica)' },
  { name: 'Briefcase', label: 'Maleta (Negócios)' },
  { name: 'Wrench', label: 'Chave (Serviços / Mecânica)' },
  { name: 'Heart', label: 'Coração (Estética / Saúde)' },
  { name: 'Palette', label: 'Paleta (Design / Artes)' },
  { name: 'Shield', label: 'Escudo (Segurança)' }
];

// Available theme colors for logo background/accent
const LOGO_COLORS = [
  { hex: '#0f172a', name: 'Charcoal Slate' },
  { hex: '#1e3a8a', name: 'Classic Blue' },
  { hex: '#14532d', name: 'Imperial Green' },
  { hex: '#7c2d12', name: 'Copper Orange' },
  { hex: '#581c87', name: 'Royal Violet' },
  { hex: '#b91c1c', name: 'Ruby Red' },
  { hex: '#d97706', name: 'Golden Amber' },
  { hex: '#0891b2', name: 'Cyber Cyan' },
  { hex: '#db2777', name: 'Hot Magenta' }
];

// Available typographic preset styles for the logo
const LOGO_STYLES = [
  { id: 'modern', name: 'Modern Minimalist', fontClass: 'font-sans font-black tracking-wider uppercase', subtitleClass: 'font-mono text-[8px] uppercase tracking-widest text-slate-400' },
  { id: 'golden', name: 'Elite Serif', fontClass: 'font-serif font-bold italic tracking-wide', subtitleClass: 'font-serif text-[9px] uppercase tracking-wider text-yellow-500' },
  { id: 'cyber', name: 'Cyber Tech', fontClass: 'font-mono font-bold tracking-tighter text-cyan-400', subtitleClass: 'font-mono text-[8px] uppercase text-magenta-400' },
  { id: 'rustic', name: 'Rustic Vintage', fontClass: 'font-serif font-black uppercase tracking-widest', subtitleClass: 'font-sans text-[7px] font-bold uppercase tracking-widest text-slate-400' }
];

export default function ArtViewerModal({
  isOpen,
  onClose,
  order,
  onSaveOrder,
  adminMultiplier
}: ArtViewerModalProps) {
  // Select active item index (if the order has multiple items)
  const [activeItemIndex, setActiveItemIndex] = useState(0);
  const currentItem = order.items[activeItemIndex] || order.items[0];

  // If order changed or item index changed, reset internal edit states
  const [logoText, setLogoText] = useState('');
  const [logoSubtext, setLogoSubtext] = useState('');
  const [logoColor, setLogoColor] = useState('#0f172a');
  const [logoIconName, setLogoIconName] = useState('Sparkles');
  const [logoStyle, setLogoStyle] = useState('modern');

  // Spec states
  const [format, setFormat] = useState('');
  const [paper, setPaper] = useState('');
  const [color, setColor] = useState('');
  const [selectedFinishings, setSelectedFinishings] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [artworkType, setArtworkType] = useState<'user_upload' | 'needs_design'>('user_upload');
  const [artworkFile, setArtworkFile] = useState<{ name: string; size: string; previewUrl?: string } | null>(null);
  const [artworkText, setArtworkText] = useState('');

  const [saveSuccess, setSaveSuccess] = useState(false);

  // Load state when active item or order changes
  useEffect(() => {
    if (currentItem) {
      setLogoText(currentItem.logoText || order.clientName || 'Minha Empresa');
      setLogoSubtext(currentItem.logoSubtext || 'Design & Qualidade');
      setLogoColor(currentItem.logoColor || '#0f172a');
      setLogoIconName(currentItem.logoIconName || 'Sparkles');
      setLogoStyle(currentItem.logoStyle || 'modern');

      setFormat(currentItem.format);
      setPaper(currentItem.paper);
      setColor(currentItem.color);
      setSelectedFinishings(currentItem.finishings || []);
      setQuantity(currentItem.quantity);
      setArtworkType(currentItem.artworkType);
      setArtworkFile(currentItem.artworkFile || null);
      setArtworkText(currentItem.artworkText || '');
    }
  }, [activeItemIndex, order, currentItem]);

  if (!isOpen || !currentItem) return null;

  // Find associated product config
  const productConfig = productsData.find(p => p.id === currentItem.productId) || productsData[0];

  // Handle Dynamic Pricing Recalculation
  const calculateEditedPrice = () => {
    if (!productConfig) return 0;

    const selectedFormatObj = productConfig.options.formats.find(f => f.name === format);
    const selectedPaperObj = productConfig.options.papers.find(p => p.name === paper);
    const selectedColorObj = productConfig.options.colors.find(c => c.name === color);

    const formatMultiplier = selectedFormatObj ? selectedFormatObj.multiplier : 1.0;
    const paperMultiplier = selectedPaperObj ? selectedPaperObj.multiplier : 1.0;
    const colorMultiplier = selectedColorObj ? selectedColorObj.multiplier : 1.0;

    // Sum of finishing additions
    let finishingAdditionSum = 0;
    selectedFinishings.forEach(finName => {
      const finObj = productConfig.options.finishings.find(f => f.name === finName);
      if (finObj) {
        finishingAdditionSum += finObj.priceAdd;
      }
    });

    // Quantity discount factor
    let qtyDiscountFactor = 1.0;
    const qtyObj = productConfig.options.quantities.find(q => q.count === quantity);
    if (qtyObj) {
      qtyDiscountFactor = qtyObj.discountFactor;
    } else {
      const sortedQ = [...productConfig.options.quantities].sort((a,b) => b.count - a.count);
      const match = sortedQ.find(q => quantity >= q.count);
      if (match) qtyDiscountFactor = match.discountFactor;
    }

    // Base cost formula: (BasePrice * dimensions_multiplier * paper_multiplier * colors_multiplier * quantity_count) * discount + finishing_additions
    const baseUnitCost = productConfig.basePrice * formatMultiplier * paperMultiplier * colorMultiplier;
    const itemsCost = (baseUnitCost * quantity) * qtyDiscountFactor + (finishingAdditionSum * (quantity / 100 + 1));
    
    // Add Design Service Fee if requested
    const designFee = artworkType === 'needs_design' ? 45.00 : 0;

    // Delivery Fee calculation
    let deliveryFee = 0;
    if (currentItem.deliveryType === 'delivery') deliveryFee = 25.00;
    if (currentItem.deliveryType === 'express') deliveryFee = 45.00;

    const subtotal = itemsCost * adminMultiplier;
    const grandTotal = subtotal + designFee + deliveryFee;

    return grandTotal;
  };

  const calculatedNewPrice = calculateEditedPrice();
  const priceChanged = Math.abs(calculatedNewPrice - currentItem.calculatedPrice) > 0.01;

  // Toggle Finishing
  const toggleFinishing = (finName: string) => {
    if (finName === 'Sem Acabamento (Básico)') {
      setSelectedFinishings(['Sem Acabamento (Básico)']);
      return;
    }
    
    let updated = selectedFinishings.filter(f => f !== 'Sem Acabamento (Básico)');
    if (updated.includes(finName)) {
      updated = updated.filter(f => f !== finName);
      if (updated.length === 0) {
        updated = ['Sem Acabamento (Básico)'];
      }
    } else {
      updated.push(finName);
    }
    setSelectedFinishings(updated);
  };

  // Mock File Upload conversion to base64
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setArtworkFile({
          name: file.name,
          size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
          previewUrl: reader.result as string
        });
        setArtworkType('user_upload');
      };
      reader.readAsDataURL(file);
    }
  };

  // Drag and Drop simulated
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setArtworkFile({
          name: file.name,
          size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
          previewUrl: reader.result as string
        });
        setArtworkType('user_upload');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    // Build updated item
    const updatedItem: OrderItem = {
      ...currentItem,
      format,
      paper,
      color,
      finishings: selectedFinishings,
      quantity,
      calculatedPrice: calculatedNewPrice,
      artworkType,
      artworkFile: artworkFile || undefined,
      artworkText: artworkText || undefined,
      // Custom logo details
      logoText,
      logoSubtext,
      logoColor,
      logoIconName,
      logoStyle
    };

    // Replace in items array
    const updatedItems = order.items.map((it, idx) => idx === activeItemIndex ? updatedItem : it);
    
    // Recalculate order total
    const updatedTotalPrice = updatedItems.reduce((sum, item) => sum + item.calculatedPrice, 0);

    const updatedOrder: Order = {
      ...order,
      items: updatedItems,
      totalPrice: updatedTotalPrice
    };

    onSaveOrder(updatedOrder);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 3000);
  };

  // Helper to render the dynamic logo icon
  const renderLogoIcon = (iconName: string, className: string = "h-8 w-8 text-white") => {
    const IconComponent = (Icons as any)[iconName] || Icons.Sparkles;
    return <IconComponent className={className} />;
  };

  // Get active styling preset for preview text
  const activeStylePreset = LOGO_STYLES.find(s => s.id === logoStyle) || LOGO_STYLES[0];

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-none w-full max-w-6xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-fade-in" id="art-viewer-workspace">
        
        {/* Modal Header */}
        <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-yellow-400 text-slate-950 rounded-none">
              <Eye className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display font-black text-xs uppercase tracking-widest text-yellow-400">Visualizador de Arte & Logotipos</h2>
              <p className="text-[10px] font-mono text-slate-400 uppercase mt-0.5">Pedido #{order.id} • Edição com Autonomia Total</p>
            </div>
          </div>
          
          <button 
            onClick={onClose}
            className="p-1 hover:bg-slate-900 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Multi-item tabs indicator if more than 1 item exists in the order */}
        {order.items.length > 1 && (
          <div className="bg-slate-900 px-6 py-2 flex space-x-2 overflow-x-auto border-b border-slate-800 shrink-0">
            {order.items.map((item, idx) => (
              <button
                key={idx}
                onClick={() => setActiveItemIndex(idx)}
                className={`px-3 py-1.5 text-[9px] font-black uppercase tracking-wider transition-all rounded-none border ${
                  activeItemIndex === idx
                    ? 'bg-yellow-400 text-slate-950 border-yellow-400'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                Item {idx + 1}: {item.productName}
              </button>
            ))}
          </div>
        )}

        {/* Scrollable Workspace Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          
          {/* LEFT PANEL (Lg: 5 Cols): Real-time Graphic Preview & Logo Customizer */}
          <div className="lg:col-span-5 bg-slate-50 border-r border-slate-200 p-6 space-y-6 overflow-y-auto">
            <div className="space-y-1">
              <span className="text-[9px] font-mono font-black text-slate-400 uppercase tracking-widest block">Prévia Visual Ativa</span>
              <h3 className="font-display font-black text-sm uppercase tracking-wider text-slate-900">Amostra Digital do Impresso</h3>
            </div>

            {/* Interactive Physical-styled Canvas Preview */}
            <div className="bg-slate-900 border border-slate-800 rounded-none p-6 flex flex-col items-center justify-center min-h-[220px] relative overflow-hidden shadow-inner">
              
              {/* Product Background Context Graphic */}
              <span className="absolute top-3 left-3 text-[8px] font-mono text-slate-500 uppercase tracking-widest">
                Mockup: {currentItem.productName}
              </span>

              {/* Real Interactive Image Preview or Custom Created Logo */}
              {artworkType === 'user_upload' && artworkFile?.previewUrl ? (
                /* User image upload display */
                <div className="relative group max-w-full">
                  <img 
                    src={artworkFile.previewUrl} 
                    alt="Upload Arte" 
                    className="max-h-48 object-contain border border-slate-700 shadow-xl"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="text-[10px] font-mono text-white uppercase tracking-wider bg-slate-950/80 px-2.5 py-1">Imagem Carregada</span>
                  </div>
                </div>
              ) : (
                /* Procedural customized logo canvas */
                <div 
                  className="w-64 h-36 p-5 flex flex-col justify-between shadow-xl relative transition-all border border-slate-700/50"
                  style={{ backgroundColor: logoColor }}
                >
                  <div className="flex justify-between items-start">
                    {/* Rendered Dynamic Icon */}
                    <div className="p-1.5 bg-white/10 rounded-none border border-white/10">
                      {renderLogoIcon(logoIconName, "h-5 w-5 text-white")}
                    </div>
                    <span className="text-[7px] font-mono tracking-widest text-white/50 uppercase">
                      {currentItem.productName.split(' ')[0]} • PRÓXIMO
                    </span>
                  </div>

                  {/* Logo typography body */}
                  <div className="my-1.5">
                    <h4 className={`${activeStylePreset.fontClass} text-white leading-tight truncate text-sm`}>
                      {logoText}
                    </h4>
                    <p className={`${activeStylePreset.subtitleClass} mt-0.5 truncate`}>
                      {logoSubtext}
                    </p>
                  </div>

                  {/* Micro bottom layout bar */}
                  <div className="flex justify-between items-end border-t border-white/10 pt-1.5 text-[7px] font-mono text-white/40">
                    <span>{format.split(' ')[0]}</span>
                    <span>{color.split(' ')[0]}</span>
                  </div>

                  {/* Subtle gloss effect */}
                  <div className="absolute inset-0 bg-linear-to-tr from-white/0 via-white/5 to-white/0 pointer-events-none" />
                </div>
              )}

              {/* Status info overlay */}
              <div className="mt-4 text-center">
                <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest">
                  {artworkType === 'user_upload' ? 'Arte Fornecida via Upload' : 'Arte Criada pelo Editor Integrado'}
                </span>
              </div>
            </div>

            {/* ARTWORK CUSTOMIZER CONTROLS */}
            <div className="space-y-4 border-t border-slate-200 pt-5">
              <h4 className="font-display font-black text-xs uppercase tracking-widest text-slate-900 flex items-center space-x-1.5">
                <Sliders className="h-4 w-4 text-cyan-500" />
                <span>Autonomia de Arte & Logotipo</span>
              </h4>

              {/* Toggle upload vs custom design */}
              <div className="grid grid-cols-2 gap-2 text-center text-[10px] font-black uppercase tracking-wider">
                <button
                  onClick={() => setArtworkType('user_upload')}
                  className={`p-2.5 border rounded-none transition-all ${
                    artworkType === 'user_upload'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-950'
                  }`}
                >
                  Carregar Imagem / Logo
                </button>
                <button
                  onClick={() => setArtworkType('needs_design')}
                  className={`p-2.5 border rounded-none transition-all ${
                    artworkType === 'needs_design'
                      ? 'bg-yellow-400 text-slate-950 border-yellow-400'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-950'
                  }`}
                >
                  Criar Logo No Painel
                </button>
              </div>

              {/* Conditional Panels */}
              {artworkType === 'user_upload' ? (
                /* File Upload Zone */
                <div 
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  className="border border-dashed border-slate-300 rounded-none p-5 text-center bg-white hover:bg-slate-100/50 transition-colors cursor-pointer relative"
                >
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleFileUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <div className="space-y-1.5">
                    <div className="mx-auto h-8 w-8 bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-900">
                      <Upload className="h-4 w-4 text-slate-600" />
                    </div>
                    <p className="text-[10px] font-black text-slate-800 uppercase tracking-wide">Selecione uma Imagem do Computador</p>
                    <p className="text-[9px] text-slate-400 font-mono leading-relaxed">Formatos suportados: PNG, JPG ou GIF. Conversão em tempo real.</p>
                  </div>

                  {artworkFile && (
                    <div className="mt-3 p-2 bg-slate-900 text-white text-left font-mono text-[9px] uppercase tracking-wider flex items-center justify-between">
                      <span className="truncate max-w-[180px]">{artworkFile.name} ({artworkFile.size})</span>
                      <button 
                        onClick={(e) => { e.stopPropagation(); setArtworkFile(null); }}
                        className="text-red-400 hover:text-red-300 p-0.5 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* Procedural Interactive Logo Builder Form */
                <div className="bg-white border border-slate-200 p-4 space-y-4">
                  
                  {/* Text Title */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Texto Principal do Logo</label>
                    <input 
                      type="text"
                      className="w-full border border-slate-200 text-xs font-semibold p-2 focus:outline-none focus:ring-1 focus:ring-cyan-500 rounded-none"
                      placeholder="Ex: Nome da sua Marca"
                      value={logoText}
                      onChange={(e) => setLogoText(e.target.value)}
                    />
                  </div>

                  {/* Text Subtitle */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Subtítulo / Descrição</label>
                    <input 
                      type="text"
                      className="w-full border border-slate-200 text-xs font-semibold p-2 focus:outline-none focus:ring-1 focus:ring-cyan-500 rounded-none"
                      placeholder="Ex: Advocacia & Consultoria"
                      value={logoSubtext}
                      onChange={(e) => setLogoSubtext(e.target.value)}
                    />
                  </div>

                  {/* Typography presets */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 block">Estilo Tipográfico</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {LOGO_STYLES.map(style => (
                        <button
                          key={style.id}
                          onClick={() => setLogoStyle(style.id)}
                          className={`p-1.5 text-[9px] border rounded-none text-center font-bold ${
                            logoStyle === style.id
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-slate-800'
                          }`}
                        >
                          {style.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Backdrop Color Grid */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 block">Cor do Fundo / Tema</label>
                    <div className="flex flex-wrap gap-1.5">
                      {LOGO_COLORS.map(color => (
                        <button
                          key={color.hex}
                          onClick={() => setLogoColor(color.hex)}
                          className={`h-6 w-6 rounded-none border transition-transform ${
                            logoColor === color.hex ? 'scale-110 border-white ring-2 ring-cyan-500' : 'border-slate-300'
                          }`}
                          style={{ backgroundColor: color.hex }}
                          title={color.name}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Symbol / Icon Selector */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400 block">Símbolo Gráfico</label>
                    <div className="grid grid-cols-4 gap-1.5 max-h-24 overflow-y-auto p-1 border border-slate-100 bg-slate-50">
                      {LOGO_ICONS.map(ic => (
                        <button
                          key={ic.name}
                          onClick={() => setLogoIconName(ic.name)}
                          className={`p-1 border rounded-none flex items-center justify-center transition-colors ${
                            logoIconName === ic.name 
                              ? 'bg-cyan-500 text-white border-cyan-500' 
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                          title={ic.label}
                        >
                          {renderLogoIcon(ic.name, "h-4 w-4")}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Manual Artwork details as instructions */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Instruções Adicionais da Arte</label>
                    <textarea 
                      rows={2}
                      className="w-full border border-slate-200 text-xs p-2 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-semibold rounded-none"
                      placeholder="Ex: Utilizar fontes cursivas se possível..."
                      value={artworkText}
                      onChange={(e) => setArtworkText(e.target.value)}
                    />
                  </div>

                </div>
              )}
            </div>
          </div>

          {/* RIGHT PANEL (Lg: 7 Cols): Especificações de Impressão ("Os Demais Itens") */}
          <div className="lg:col-span-7 p-6 md:p-8 space-y-6 overflow-y-auto">
            <div className="space-y-1">
              <span className="text-[9px] font-mono font-black text-slate-400 uppercase tracking-widest block">Configurações de Produto</span>
              <h3 className="font-display font-black text-sm uppercase tracking-wider text-slate-900">Editar Especificações de Impressão</h3>
            </div>

            {/* Product description read-only info card */}
            <div className="bg-slate-50 border border-slate-200 p-3 flex items-start space-x-2.5">
              <Info className="h-4 w-4 text-cyan-600 shrink-0 mt-0.5" />
              <div className="text-[11px] font-mono text-slate-600 uppercase leading-normal">
                Você está alterando as especificações do produto <strong className="text-slate-900 font-sans">{currentItem.productName}</strong>. Quaisquer alterações vão recalcular o valor do item proporcionalmente ao seu multiplicador global de site.
              </div>
            </div>

            <div className="space-y-5">
              
              {/* Formato / Tamanho */}
              {productConfig.options.formats.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">1. Formato (Dimensões)</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {productConfig.options.formats.map(f => (
                      <button
                        key={f.name}
                        onClick={() => setFormat(f.name)}
                        className={`p-2.5 rounded-none border text-left text-xs font-bold transition-all flex justify-between items-center ${
                          format === f.name
                            ? 'bg-slate-950 text-white border-slate-950'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-800'
                        }`}
                      >
                        <span>{f.name}</span>
                        <span className="text-[9px] font-mono text-slate-400">x{f.multiplier}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Papel / Material */}
              {productConfig.options.papers.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">2. Papel ou Substrato</span>
                  <div className="space-y-1.5">
                    {productConfig.options.papers.map(p => (
                      <button
                        key={p.name}
                        onClick={() => setPaper(p.name)}
                        className={`w-full p-2.5 rounded-none border text-left transition-all flex items-start space-x-2.5 ${
                          paper === p.name
                            ? 'bg-slate-950 text-white border-slate-950'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-800'
                        }`}
                      >
                        <div className={`h-3.5 w-3.5 rounded-none border flex items-center justify-center shrink-0 mt-0.5 ${
                          paper === p.name ? 'border-yellow-400 bg-yellow-400 text-slate-950' : 'border-slate-300'
                        }`}>
                          {paper === p.name && <Check className="h-2 w-2" />}
                        </div>
                        <div>
                          <div className="text-xs font-bold flex items-center space-x-1.5">
                            <span>{p.name}</span>
                            <span className="text-[9px] font-mono text-slate-400">x{p.multiplier}</span>
                          </div>
                          <p className="text-[10px] text-slate-400">{p.description}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Cores de Impressão */}
              {productConfig.options.colors.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">3. Cores de Impressão</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {productConfig.options.colors.map(c => (
                      <button
                        key={c.name}
                        onClick={() => setColor(c.name)}
                        className={`p-2.5 rounded-none border text-left text-xs font-bold transition-all flex justify-between items-center ${
                          color === c.name
                            ? 'bg-slate-950 text-white border-slate-950'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-800'
                        }`}
                      >
                        <div className="flex items-center space-x-1.5">
                          <span className="px-1 py-0.5 bg-slate-900 text-white text-[8px] font-black uppercase rounded-none">{c.code}</span>
                          <span className="truncate">{c.name.split(' - ')[1] || c.name}</span>
                        </div>
                        <span className="text-[9px] font-mono text-slate-400">x{c.multiplier}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Acabamentos Especiais */}
              {productConfig.options.finishings.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">4. Acabamentos Especiais</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {productConfig.options.finishings.map(f => {
                      const isSelected = selectedFinishings.includes(f.name);
                      return (
                        <button
                          key={f.name}
                          onClick={() => toggleFinishing(f.name)}
                          className={`p-2.5 rounded-none border text-left transition-all flex flex-col space-y-0.5 ${
                            isSelected
                              ? 'bg-slate-950 text-white border-slate-950'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-slate-800'
                          }`}
                        >
                          <div className="flex justify-between items-center w-full text-xs font-bold">
                            <span>{f.name}</span>
                            <span className="text-[8px] font-mono uppercase text-cyan-500 font-black">
                              {f.priceAdd === 0 ? 'Grátis' : `+R$${f.priceAdd}`}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 leading-normal">{f.description}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tiragem Quantidade */}
              {productConfig.options.quantities.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">5. Quantidade & Tiragem</span>
                  <div className="grid grid-cols-4 gap-2">
                    {productConfig.options.quantities.map(q => (
                      <button
                        key={q.count}
                        onClick={() => setQuantity(q.count)}
                        className={`py-2 rounded-none border text-center transition-all flex flex-col justify-center items-center ${
                          quantity === q.count
                            ? 'bg-cyan-500 text-white border-cyan-500'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-800'
                        }`}
                      >
                        <span className="text-xs font-black">{q.count}</span>
                        <span className="text-[8px] font-mono text-slate-400">x{q.discountFactor}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

            </div>

          </div>

        </div>

        {/* Modal Footer (Summary and actions) */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
          
          {/* Dynamic Pricing Comparison */}
          <div className="flex items-center space-x-4">
            <div>
              <span className="text-[9px] font-mono font-black text-slate-400 uppercase tracking-widest block leading-none">Custo Anterior do Item</span>
              <span className="text-slate-500 font-mono text-sm mt-1 block">R$ {currentItem.calculatedPrice.toFixed(2)}</span>
            </div>
            
            <ChevronRight className="h-5 w-5 text-slate-300" />
            
            <div>
              <span className="text-[9px] font-mono font-black text-slate-400 uppercase tracking-widest block leading-none">Novo Custo Calculado</span>
              <span className={`font-mono font-black text-lg mt-1 block ${priceChanged ? 'text-emerald-600 font-black' : 'text-slate-900'}`}>
                R$ {calculatedNewPrice.toFixed(2)}
              </span>
            </div>
            
            {priceChanged && (
              <span className="px-2 py-0.5 bg-emerald-100 border border-emerald-200 text-[8px] font-mono text-emerald-800 uppercase tracking-widest font-black self-end">
                Valor Alterado
              </span>
            )}
          </div>

          {/* Action Button cluster */}
          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-700 text-xs font-black uppercase tracking-wider rounded-none border border-slate-200 cursor-pointer transition-colors"
            >
              Cancelar
            </button>
            
            <button
              onClick={handleSave}
              className="px-5 py-2.5 bg-slate-950 hover:bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-none border border-slate-950 flex items-center space-x-1.5 cursor-pointer transition-colors"
            >
              <Check className="h-4 w-4 text-yellow-400" />
              <span>Confirmar & Salvar</span>
            </button>
          </div>

        </div>

        {/* Floating Success Alert */}
        {saveSuccess && (
          <div className="absolute bottom-6 right-6 p-4 bg-slate-900 border-l-4 border-emerald-500 shadow-2xl text-white flex items-center space-x-3 z-50 animate-fade-in font-mono text-xs uppercase">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            <div>
              <p className="font-bold text-emerald-400">Alterações Confirmadas!</p>
              <p className="text-[10px] text-slate-300 mt-0.5">Sua logo e as especificações foram atualizadas com sucesso.</p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
