import React, { useState, useEffect } from 'react';
import { Product, OrderItem } from '../types';
import { 
  Calculator, Check, AlertCircle, Sparkles, Upload, 
  Trash2, ShieldCheck, Truck, HelpCircle, Eye, RefreshCw 
} from 'lucide-react';

interface QuotationCalculatorProps {
  products: Product[];
  selectedProductId: string;
  onAddProductToCart: (item: OrderItem) => void;
  adminMultiplier: number;
  initialSuggestion?: any; // To receive configuration from Gemini
  clearSuggestion?: () => void;
}

export default function QuotationCalculator({
  products,
  selectedProductId,
  onAddProductToCart,
  adminMultiplier,
  initialSuggestion,
  clearSuggestion
}: QuotationCalculatorProps) {
  // Select active product
  const [activeProduct, setActiveProduct] = useState<Product>(
    products.find(p => p.id === selectedProductId) || products[0]
  );

  // States for options
  const [format, setFormat] = useState('');
  const [paper, setPaper] = useState('');
  const [color, setColor] = useState('');
  const [selectedFinishings, setSelectedFinishings] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(0);

  // Delivery & Artwork States
  const [deliveryType, setDeliveryType] = useState<'pickup' | 'delivery' | 'express'>('pickup');
  const [artworkType, setArtworkType] = useState<'user_upload' | 'needs_design'>('user_upload');
  const [artworkFile, setArtworkFile] = useState<{ name: string; size: string; previewUrl?: string } | null>(null);
  const [artworkText, setArtworkText] = useState('');
  const [showNotification, setShowNotification] = useState(false);

  // Set default configurations whenever product changes
  useEffect(() => {
    const prod = products.find(p => p.id === activeProduct.id) || products[0];
    setActiveProduct(prod);
    setFormat(prod.options.formats[0]?.name || '');
    setPaper(prod.options.papers[0]?.name || '');
    setColor(prod.options.colors[0]?.name || '');
    setSelectedFinishings([prod.options.finishings[0]?.name || '']);
    setQuantity(prod.options.quantities[0]?.count || 50);
  }, [activeProduct.id]);

  // Handle Gemini auto-suggestion application
  useEffect(() => {
    if (initialSuggestion && initialSuggestion.productId === activeProduct.id) {
      if (initialSuggestion.format) setFormat(initialSuggestion.format);
      if (initialSuggestion.paper) setPaper(initialSuggestion.paper);
      if (initialSuggestion.color) setColor(initialSuggestion.color);
      if (initialSuggestion.finishings) setSelectedFinishings(initialSuggestion.finishings);
      if (initialSuggestion.quantity) setQuantity(initialSuggestion.quantity);
      if (initialSuggestion.artworkText) setArtworkText(initialSuggestion.artworkText);
      
      // Flash a little helper notification
      setShowNotification(true);
      const t = setTimeout(() => setShowNotification(false), 4000);
      if (clearSuggestion) clearSuggestion();
      return () => clearTimeout(t);
    }
  }, [initialSuggestion, activeProduct.id]);

  // Calculate pricing
  const calculateTotal = () => {
    const selectedFormatObj = activeProduct.options.formats.find(f => f.name === format);
    const selectedPaperObj = activeProduct.options.papers.find(p => p.name === paper);
    const selectedColorObj = activeProduct.options.colors.find(c => c.name === color);

    const formatMultiplier = selectedFormatObj ? selectedFormatObj.multiplier : 1.0;
    const paperMultiplier = selectedPaperObj ? selectedPaperObj.multiplier : 1.0;
    const colorMultiplier = selectedColorObj ? selectedColorObj.multiplier : 1.0;

    // Sum of finishing additions
    let finishingAdditionSum = 0;
    selectedFinishings.forEach(finName => {
      const finObj = activeProduct.options.finishings.find(f => f.name === finName);
      if (finObj) {
        finishingAdditionSum += finObj.priceAdd;
      }
    });

    // Quantity discount factor
    let qtyDiscountFactor = 1.0;
    const qtyObj = activeProduct.options.quantities.find(q => q.count === quantity);
    if (qtyObj) {
      qtyDiscountFactor = qtyObj.discountFactor;
    } else {
      // Find closest or interpolate roughly
      const sortedQ = [...activeProduct.options.quantities].sort((a,b) => b.count - a.count);
      const match = sortedQ.find(q => quantity >= q.count);
      if (match) qtyDiscountFactor = match.discountFactor;
    }

    // Base cost formula: (BasePrice * dimensions_multiplier * paper_multiplier * colors_multiplier * quantity_count) * discount + finishing_additions
    const baseUnitCost = activeProduct.basePrice * formatMultiplier * paperMultiplier * colorMultiplier;
    const itemsCost = (baseUnitCost * quantity) * qtyDiscountFactor + (finishingAdditionSum * (quantity / 100 + 1));
    
    // Add Design Service Fee if requested
    const designFee = artworkType === 'needs_design' ? 45.00 : 0;

    // Delivery Fee
    let deliveryFee = 0;
    if (deliveryType === 'delivery') deliveryFee = 25.00;
    if (deliveryType === 'express') deliveryFee = 45.00;

    const subtotal = itemsCost * adminMultiplier;
    const grandTotal = subtotal + designFee + deliveryFee;

    return {
      unitCost: subtotal / quantity,
      subtotal: subtotal,
      designFee: designFee,
      deliveryFee: deliveryFee,
      grandTotal: grandTotal,
      deliveryDays: deliveryType === 'express' ? 2 : deliveryType === 'delivery' ? 5 : 3
    };
  };

  const { unitCost, subtotal, designFee, deliveryFee, grandTotal, deliveryDays } = calculateTotal();

  // Handle Multi-finishing select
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

  // Mock File Upload
  const handleFileUploadSim = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const mockUrl = URL.createObjectURL(file);
      setArtworkFile({
        name: file.name,
        size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
        previewUrl: mockUrl
      });
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDropSim = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const mockUrl = URL.createObjectURL(file);
      setArtworkFile({
        name: file.name,
        size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
        previewUrl: mockUrl
      });
    }
  };

  const handleAddToCart = () => {
    const item: OrderItem = {
      productId: activeProduct.id,
      productName: activeProduct.name,
      format,
      paper,
      color,
      finishings: selectedFinishings,
      quantity,
      calculatedPrice: grandTotal,
      deliveryType,
      deliveryPrice: deliveryFee + designFee,
      artworkType,
      artworkFile: artworkFile || undefined,
      artworkText: artworkText || undefined,
      deliveryDays
    };
    onAddProductToCart(item);
  };

  return (
    <div className="py-6 space-y-8">
      {/* Gemini Integration Banner Alert */}
      {showNotification && (
        <div className="bg-slate-900 border-l-4 border-emerald-500 p-4 flex items-start space-x-3 text-white">
          <Sparkles className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
          <div className="text-xs font-mono">
            <span className="font-bold text-emerald-400 uppercase tracking-wider">Configurações de I.A. Aplicadas!</span>
            <p className="mt-0.5 text-slate-300">
              O assistente Gemini configurou automaticamente os parâmetros ideais sugeridos para {activeProduct.name}.
            </p>
          </div>
        </div>
      )}

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Form & Configuration (8 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-none border border-slate-200 p-6 md:p-8 space-y-6">
          
          {/* Product Picker Header */}
          <div className="border-b border-slate-200 pb-5 space-y-3">
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400">Produto Selecionado</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {products.map(p => (
                <button
                  key={p.id}
                  onClick={() => setActiveProduct(p)}
                  className={`px-3 py-2.5 rounded-none border text-xs font-black uppercase tracking-wider transition-all ${
                    activeProduct.id === p.id
                      ? 'bg-cyan-500 text-white border-cyan-500'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-900 hover:text-slate-900'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500 pt-1 font-mono">{activeProduct.description}</p>
          </div>

          {/* Core Configuration Form */}
          <div className="space-y-6">
            <h3 className="font-display font-black text-sm uppercase tracking-wider text-slate-900 flex items-center space-x-2 border-b border-slate-100 pb-2">
              <Calculator className="h-4 w-4 text-cyan-500" />
              <span>Personalize seu Orçamento</span>
            </h3>

            {/* Formato / Tamanho */}
            <div className="space-y-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">1. Formato (Dimensões)</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeProduct.options.formats.map(f => (
                  <button
                    key={f.name}
                    onClick={() => setFormat(f.name)}
                    className={`p-3 rounded-none border text-left text-xs font-bold transition-all flex justify-between items-center ${
                      format === f.name
                        ? 'bg-slate-50 text-slate-900 border-cyan-500 ring-1 ring-cyan-500'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-900'
                    }`}
                  >
                    <span>{f.name}</span>
                    {f.multiplier !== 1.0 && (
                      <span className="text-[9px] font-black text-cyan-600 bg-cyan-100/50 px-1.5 py-0.5 rounded-none">
                        {f.multiplier > 1.0 ? `+${Math.round((f.multiplier - 1)*100)}%` : `-${Math.round((1 - f.multiplier)*100)}%`}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Tipo de Papel / Material */}
            <div className="space-y-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">2. Papel ou Substrato</span>
              <div className="space-y-2">
                {activeProduct.options.papers.map(p => (
                  <button
                    key={p.name}
                    onClick={() => setPaper(p.name)}
                    className={`w-full p-3 rounded-none border text-left transition-all flex items-start space-x-3 ${
                      paper === p.name
                        ? 'bg-slate-50 text-slate-900 border-cyan-500 ring-1 ring-cyan-500'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-900'
                    }`}
                  >
                    <div className={`h-4 w-4 rounded-none border flex items-center justify-center shrink-0 mt-0.5 ${
                      paper === p.name ? 'border-cyan-500 bg-cyan-500 text-white' : 'border-slate-300'
                    }`}>
                      {paper === p.name && <Check className="h-2.5 w-2.5" />}
                    </div>
                    <div>
                      <div className="text-xs font-bold flex items-center space-x-2">
                        <span>{p.name}</span>
                        {p.multiplier !== 1.0 && (
                          <span className="text-[9px] font-black bg-cyan-100 text-cyan-700 px-1 rounded-none">
                            x{p.multiplier}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{p.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Opções de Cores */}
            {activeProduct.options.colors.length > 0 && (
              <div className="space-y-2">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">3. Cores de Impressão</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {activeProduct.options.colors.map(c => (
                    <button
                      key={c.name}
                      onClick={() => setColor(c.name)}
                      className={`p-3 rounded-none border text-left text-xs font-bold transition-all flex justify-between items-center ${
                        color === c.name
                          ? 'bg-slate-50 text-slate-900 border-cyan-500 ring-1 ring-cyan-500'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-900'
                      }`}
                    >
                      <div className="flex items-center space-x-2">
                        <span className="px-1.5 py-0.5 bg-slate-900 text-white text-[9px] font-black uppercase rounded-none">{c.code}</span>
                        <span>{c.name.split(' - ')[1] || c.name}</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">x{c.multiplier}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Acabamentos Nobres */}
            <div className="space-y-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">4. Acabamentos Especiais</span>
              <p className="text-[11px] text-slate-400 mt-0.5 font-mono">Selecione quantos desejar para enriquecer sua peça:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeProduct.options.finishings.map(f => {
                  const isSelected = selectedFinishings.includes(f.name);
                  return (
                    <button
                      key={f.name}
                      onClick={() => toggleFinishing(f.name)}
                      className={`p-3 rounded-none border text-left transition-all flex flex-col space-y-0.5 ${
                        isSelected
                          ? 'bg-slate-50 text-slate-900 border-cyan-500 ring-1 ring-cyan-500'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-900'
                      }`}
                    >
                      <div className="flex justify-between items-center w-full">
                        <span className="text-xs font-bold">{f.name}</span>
                        <span className="text-[9px] font-black uppercase tracking-wider text-cyan-600 bg-cyan-50 px-1.5 py-0.5 rounded-none border border-cyan-100">
                          {f.priceAdd === 0 ? 'Incluso' : `+ R$ ${f.priceAdd.toFixed(2)}`}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500">{f.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantidade (Desconto Progressivo) */}
            <div className="space-y-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">5. Quantidade & Tiragem</span>
              <div className="grid grid-cols-4 gap-2">
                {activeProduct.options.quantities.map(q => (
                  <button
                    key={q.count}
                    onClick={() => setQuantity(q.count)}
                    className={`py-3 rounded-none border text-center transition-all flex flex-col items-center justify-center ${
                      quantity === q.count
                        ? 'bg-cyan-500 text-white border-cyan-500'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-900'
                    }`}
                  >
                    <span className="text-sm font-black block">{q.count}</span>
                    <span className={`text-[8px] uppercase tracking-wider font-bold mt-0.5 block ${quantity === q.count ? 'text-white/90' : 'text-slate-400 font-mono'}`}>
                      {q.discountFactor === 1.0 ? 'Básico' : `-${Math.round((1 - q.discountFactor)*100)}% Desc`}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Envio de Arte / Criação de Layout */}
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">6. Arquivo de Arte & Design</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setArtworkType('user_upload')}
                  className={`p-3 rounded-none border text-xs font-bold uppercase tracking-wider text-center transition-all ${
                    artworkType === 'user_upload'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-900'
                  }`}
                >
                  Já tenho a Arte Pronta
                </button>
                <button
                  onClick={() => setArtworkType('needs_design')}
                  className={`p-3 rounded-none border text-xs font-bold uppercase tracking-wider text-center transition-all ${
                    artworkType === 'needs_design'
                      ? 'bg-yellow-500 text-slate-950 border-yellow-500'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-900'
                  }`}
                >
                  Criar Arte p/ mim (+R$ 45,00)
                </button>
              </div>

              {artworkType === 'user_upload' ? (
                /* Drag & Drop Upload Zone */
                <div 
                  onDragOver={handleDragOver}
                  onDrop={handleDropSim}
                  className="border border-dashed border-slate-300 rounded-none p-6 text-center hover:bg-slate-50 transition-colors cursor-pointer relative"
                >
                  <input 
                    type="file" 
                    accept="image/*,application/pdf" 
                    onChange={handleFileUploadSim}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  {artworkFile ? (
                    <div className="space-y-2 flex flex-col items-center">
                      {artworkFile.previewUrl ? (
                        <img 
                          src={artworkFile.previewUrl} 
                          alt="preview" 
                          className="h-16 w-16 object-cover rounded-none border border-slate-200" 
                        />
                      ) : (
                        <Upload className="h-8 w-8 text-cyan-500" />
                      )}
                      <div>
                        <span className="text-xs font-bold text-slate-900 block truncate max-w-xs">{artworkFile.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{artworkFile.size}</span>
                      </div>
                      <button 
                        type="button" 
                        onClick={(e) => { e.stopPropagation(); e.preventDefault(); setArtworkFile(null); }}
                        className="px-2 py-1 bg-red-100 text-red-700 hover:bg-red-200 rounded-none text-[10px] font-bold uppercase tracking-wider flex items-center space-x-1"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Remover</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="mx-auto h-10 w-10 bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-900 rounded-none">
                        <Upload className="h-5 w-5" />
                      </div>
                      <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">Arraste seu arquivo PDF, PNG ou JPG aqui</p>
                      <p className="text-[10px] text-slate-400 font-mono">Ou clique para navegar em seu computador (Tamanho máx: 50MB)</p>
                    </div>
                  )}
                </div>
              ) : (
                /* Text instructions for custom design creation */
                <div className="space-y-2">
                  <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400">Escreva as informações para colocarmos na arte:</label>
                  <textarea
                    rows={3}
                    placeholder="Ex: Nome da minha empresa, telefone, slogan, cores que prefiro..."
                    className="w-full border border-slate-200 rounded-none p-3 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500 font-semibold"
                    value={artworkText}
                    onChange={(e) => setArtworkText(e.target.value)}
                  />
                </div>
              )}
            </div>

            {/* Delivery Methods */}
            <div className="pt-4 border-t border-slate-200 space-y-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">7. Forma de Entrega</span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setDeliveryType('pickup')}
                  className={`p-3 rounded-none border text-left transition-all flex flex-col justify-between ${
                    deliveryType === 'pickup'
                      ? 'bg-slate-50 text-slate-900 border-cyan-500 ring-1 ring-cyan-500'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-900'
                  }`}
                >
                  <span className="text-xs font-bold uppercase tracking-wider">Retirada</span>
                  <span className="text-[10px] text-slate-400 font-mono block mt-1">Grátis (3 dias)</span>
                </button>
                <button
                  onClick={() => setDeliveryType('delivery')}
                  className={`p-3 rounded-none border text-left transition-all flex flex-col justify-between ${
                    deliveryType === 'delivery'
                      ? 'bg-slate-50 text-slate-900 border-cyan-500 ring-1 ring-cyan-500'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-900'
                  }`}
                >
                  <span className="text-xs font-bold uppercase tracking-wider">Entrega</span>
                  <span className="text-[10px] text-slate-400 font-mono block mt-1">+ R$ 25,00 (5 dias)</span>
                </button>
                <button
                  onClick={() => setDeliveryType('express')}
                  className={`p-3 rounded-none border text-left transition-all flex flex-col justify-between ${
                    deliveryType === 'express'
                      ? 'bg-slate-50 text-slate-900 border-cyan-500 ring-1 ring-cyan-500'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-900'
                  }`}
                >
                  <span className="text-xs font-bold uppercase tracking-wider">Express</span>
                  <span className="text-[10px] text-slate-400 font-mono block mt-1">+ R$ 45,00 (2 dias)</span>
                </button>
              </div>
            </div>

          </div>

        </div>

        {/* Right Column: Interactive Mockup & Price Summary (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Virtual 3D Mockup Box */}
          <div className="bg-slate-900 text-white rounded-none p-6 border border-slate-800 shadow-none relative overflow-hidden flex flex-col justify-between min-h-[340px]">
            <div className="absolute top-4 right-4 bg-white/10 px-2 py-1 rounded-none text-[9px] font-black text-slate-300 uppercase tracking-widest flex items-center space-x-1 border border-white/5">
              <Eye className="h-3.5 w-3.5" />
              <span>Simulador 3D Virtual</span>
            </div>

            <div className="space-y-1">
              <h4 className="font-display font-black text-xs uppercase tracking-wider text-slate-200">Amostra Física Virtual</h4>
              <p className="text-[10px] text-slate-400 font-mono leading-normal">Aspecto físico aproximado da peça.</p>
            </div>

            {/* Real Graphic Mockup Arena */}
            <div className="my-8 flex justify-center items-center h-40">
              {activeProduct.id === 'cartao_visita' && (
                /* Card Shape */
                <div className={`w-64 h-36 bg-linear-to-tr from-slate-800 to-slate-950 rounded-none p-5 flex flex-col justify-between shadow-2xl relative border border-slate-700 transition-all ${
                  selectedFinishings.includes('Verniz Localizado + Laminação Fosca') ? 'ring-2 ring-cyan-400 shadow-cyan-500/10' : ''
                }`}>
                  <div className="flex justify-between items-start">
                    <div className="h-6 w-6 rounded-none bg-magenta-500 flex items-center justify-center font-black text-[10px] text-white">G</div>
                    <span className="text-[9px] font-mono tracking-widest text-slate-400">COUCHÉ 300G</span>
                  </div>
                  
                  {/* Mock Text Details */}
                  <div className="space-y-1">
                    <div className="h-2 w-28 bg-slate-600 rounded-none" />
                    <div className="h-1.5 w-16 bg-slate-700 rounded-none" />
                  </div>

                  <div className="flex justify-between items-end border-t border-slate-800 pt-2 text-[8px] font-mono text-slate-500">
                    <span>{format}</span>
                    <span>{color.split(' - ')[0]}</span>
                  </div>

                  {selectedFinishings.includes('Verniz Localizado + Laminação Fosca') && (
                    <div className="absolute inset-0 bg-linear-to-r from-transparent via-cyan-400/10 to-transparent animate-pulse pointer-events-none" />
                  )}
                </div>
              )}

              {activeProduct.id === 'flyer_panfleto' && (
                /* Flyer A5 Folded or Rect */
                <div className="w-48 h-64 bg-linear-to-b from-slate-100 to-slate-200 rounded-none border border-slate-300 shadow-2xl p-4 flex flex-col justify-between text-slate-800 relative">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-1">
                      <div className="h-2 w-2 rounded-none bg-magenta-500" />
                      <div className="h-2.5 w-24 bg-slate-400 rounded-none" />
                    </div>
                    <div className="h-1.5 w-full bg-slate-300 rounded-none" />
                    <div className="h-1.5 w-full bg-slate-300 rounded-none" />
                    <div className="h-1.5 w-4/5 bg-slate-300 rounded-none" />
                  </div>

                  {selectedFinishings.includes('Dobra Central (Vinco de dobra)') && (
                    <div className="absolute inset-y-0 left-1/2 w-0.5 border-l-2 border-dashed border-magenta-500/50 -translate-x-1/2" />
                  )}

                  <div className="text-[8px] font-mono text-slate-500 flex justify-between items-center">
                    <span>PANFLETARIA</span>
                    <span>{format}</span>
                  </div>
                </div>
              )}

              {activeProduct.id === 'adesivos' && (
                /* Adhesive Shape circular */
                <div className={`w-40 h-40 bg-yellow-400 flex flex-col items-center justify-center text-slate-900 border-2 border-white shadow-2xl text-center p-3 transition-all ${
                  format.includes('Redondo') ? 'rounded-full' : 'rounded-none'
                }`}>
                  <span className="font-display font-black text-xs tracking-wider">MARCA SLOGAN</span>
                  <span className="text-[8px] uppercase tracking-widest text-slate-800 font-bold mt-1">Vinil Adesivo</span>
                  <div className="h-1 w-10 bg-slate-900 mt-2" />
                </div>
              )}

              {activeProduct.id === 'banner_lona' && (
                /* Banner with stick or grommets */
                <div className="w-52 h-44 bg-slate-800 rounded-none border-2 border-slate-700 shadow-2xl relative p-3 flex flex-col justify-between">
                  {selectedFinishings.includes('Bastão e Cordão (Pronto p/ Pendurar)') && (
                    <div className="absolute -top-3 inset-x-4 h-1 bg-yellow-400 flex items-center justify-between">
                      <div className="h-3 w-0.5 bg-slate-600 -mt-1" />
                      <div className="h-3 w-0.5 bg-slate-600 -mt-1" />
                    </div>
                  )}

                  {selectedFinishings.includes('Ilhós em toda volta (Anéis de Metal)') && (
                    <div className="absolute inset-1 border border-dotted border-cyan-400/50 pointer-events-none rounded-none" />
                  )}

                  <div className="flex-1 flex flex-col justify-center items-center">
                    <span className="font-display font-black text-sm text-cyan-400 uppercase tracking-widest">COMUNICAÇÃO</span>
                    <span className="text-[9px] text-slate-400 mt-1 uppercase tracking-wider font-bold">Visual Lona</span>
                  </div>

                  <div className="text-[7px] font-mono text-slate-500 text-center uppercase">
                    {format} • Lona 440g
                  </div>
                </div>
              )}

              {activeProduct.id === 'caneca_porcelana' && (
                /* Mug Shape */
                <div className="flex items-center space-x-1">
                  <div className="w-32 h-36 bg-slate-100 rounded-none border-2 border-slate-200 shadow-2xl p-4 text-slate-800 flex flex-col justify-between overflow-hidden">
                    <div className="h-2 w-full bg-slate-300 rounded-none" />
                    <div className="text-center">
                      <span className="text-[9px] font-black uppercase text-magenta-500 block">Sua Estampa</span>
                      <span className="text-[7px] text-slate-400 block uppercase font-bold tracking-wider">Sublimação</span>
                    </div>
                    <div className="h-1 w-full bg-slate-200" />
                  </div>
                  {/* Mug Handle */}
                  <div className="w-8 h-24 border-4 border-l-0 border-slate-200 bg-transparent" />
                </div>
              )}

              {activeProduct.id === 'caderno_agenda' && (
                /* Notebook Capa dura */
                <div className="w-40 h-52 bg-slate-800 rounded-none border-2 border-slate-700 shadow-2xl p-4 flex justify-between relative">
                  {/* Wire-O spine */}
                  <div className="absolute -left-2.5 inset-y-4 w-4 flex flex-col justify-between">
                    {[1,2,3,4,5,6,7,8,9,10].map(i => (
                      <div key={i} className="h-2 w-3 bg-slate-400 rounded-none border border-slate-600" />
                    ))}
                  </div>

                  <div className="flex flex-col justify-between w-full pl-2">
                    <div className="space-y-1">
                      <h5 className="font-display font-black text-xs tracking-wider text-cyan-400 uppercase">CADERNO</h5>
                      <span className="text-[8px] text-slate-400 uppercase font-bold tracking-wider">Capa Personalizada</span>
                    </div>

                    {selectedFinishings.includes('Elástico de Fechamento Colorido') && (
                      <div className="absolute right-3 inset-y-0 w-2 bg-magenta-500 shadow-none" />
                    )}

                    <span className="text-[8px] font-mono text-slate-400 text-right mt-auto">{format}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Selected specs bottom banner */}
            <div className="bg-white/5 border border-white/5 rounded-none p-3 text-[11px] text-slate-300 flex items-center justify-between font-mono">
              <span className="truncate max-w-[210px]"><span className="text-slate-400 font-bold uppercase">Acabamento:</span> {selectedFinishings.join(', ')}</span>
              <span className="shrink-0 text-cyan-400 font-bold">{quantity} un</span>
            </div>
          </div>

          {/* Pricing calculation summary card */}
          <div className="bg-white border border-slate-200 rounded-none p-6 shadow-none space-y-4">
            <h4 className="font-display font-black text-xs uppercase tracking-widest text-slate-900 border-b border-slate-100 pb-2">Resumo de Valores</h4>
            
            <div className="space-y-2 text-xs font-semibold">
              <div className="flex justify-between text-slate-600">
                <span className="uppercase tracking-wider text-[10px] text-slate-400">Subtotal ({quantity}x un):</span>
                <span>R$ {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-600 font-mono">
                <span className="uppercase tracking-wider text-[10px] text-slate-400 font-sans">Custo Unitário Líquido:</span>
                <span>R$ {unitCost.toFixed(2)} / un</span>
              </div>
              {artworkType === 'needs_design' && (
                <div className="flex justify-between text-yellow-600 font-bold">
                  <span className="uppercase tracking-wider text-[10px] text-yellow-500">Criação de Arte:</span>
                  <span>R$ {designFee.toFixed(2)}</span>
                </div>
              )}
              {deliveryFee > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span className="uppercase tracking-wider text-[10px] text-slate-400">Entrega ({deliveryType === 'express' ? 'Expressa' : 'Normal'}):</span>
                  <span>R$ {deliveryFee.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-400 text-[10px] border-t border-slate-100 pt-2 font-mono">
                <span>PRAZO ESTIMADO DE PRODUÇÃO:</span>
                <span className="text-slate-950 font-black">{deliveryDays} DIAS ÚTEIS</span>
              </div>
            </div>

            {/* Total */}
            <div className="border-t border-slate-200 pt-3 flex items-baseline justify-between">
              <span className="text-xs font-black uppercase tracking-widest text-slate-900">Total Geral:</span>
              <div className="text-right">
                <span className="font-display font-black text-2xl text-slate-900 block">
                  R$ {grandTotal.toFixed(2)}
                </span>
                <span className="text-[9px] text-slate-400 uppercase tracking-wider font-bold block">PIX, Boleto ou Cartão s/ juros</span>
              </div>
            </div>

            {/* Add to basket CTA */}
            <button
              onClick={handleAddToCart}
              className="w-full py-4 bg-slate-950 hover:bg-slate-900 text-white rounded-none text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center space-x-2 cursor-pointer border border-slate-950 hover:border-slate-900"
              id="btn-add-to-cart"
            >
              <Check className="h-4 w-4" />
              <span>Adicionar Orçamento ao Carrinho</span>
            </button>

            {/* Safe Badges */}
            <div className="pt-2 flex items-center justify-center space-x-1.5 text-[9px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
              <span>Gráfica Certificada • 100% Garantido</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
