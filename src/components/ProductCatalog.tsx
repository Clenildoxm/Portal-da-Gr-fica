import { Product } from '../types';
import { Sparkles, ArrowRight, Printer, Tag, ShieldCheck } from 'lucide-react';

interface ProductCatalogProps {
  products: Product[];
  onSelectProduct: (productId: string) => void;
  onOpenAssistant: () => void;
}

export default function ProductCatalog({ products, onSelectProduct, onOpenAssistant }: ProductCatalogProps) {
  // Extract unique categories
  const categories = Array.from(new Set(products.map(p => p.category)));

  return (
    <div className="space-y-12 py-6">
      {/* Hero Banner Section */}
      <div className="relative bg-slate-900 border-l-4 border-cyan-400 p-8 md:p-12 shadow-none overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-magenta-500/10 pointer-events-none transform translate-x-8 -translate-y-8 rotate-45"></div>
        <div className="absolute bottom-0 right-12 w-16 h-16 bg-yellow-400/10 pointer-events-none transform translate-y-4"></div>
        <div className="relative z-10 max-w-2xl space-y-5 text-white">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 bg-slate-800 rounded-none text-[9px] font-black tracking-widest uppercase border border-slate-700">
            <Sparkles className="h-3 w-3 text-cyan-400" />
            <span>Consultoria de Impressos I.A.</span>
          </div>
          <h1 className="font-display font-black text-3xl md:text-5xl leading-tight tracking-tighter">
            SEUS IMPRESSOS CORPORATIVOS COM RIGOR GEOMÉTRICO.
          </h1>
          <p className="text-slate-400 text-xs md:text-sm leading-relaxed font-mono max-w-lg">
            De cartões de visita sofisticados com verniz localizado a lonas gigantes para fachadas. Use nossa Inteligência Artificial para planejar seus materiais gratuitamente.
          </p>
          <div className="pt-3 flex flex-wrap gap-2">
            <button
              onClick={onOpenAssistant}
              className="px-5 py-3 bg-magenta-500 hover:bg-magenta-600 text-white rounded-none font-bold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center space-x-2"
            >
              <span>Falar com Consultor I.A.</span>
              <Sparkles className="h-4 w-4" />
            </button>
            <a
              href="#catalogo-secao"
              className="px-5 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-none font-bold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center space-x-1"
            >
              <span>Explorar Catálogo</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Trust Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="flex items-start space-x-3.5 p-5 bg-white border border-slate-200 rounded-none">
          <div className="p-2.5 bg-slate-100 text-cyan-600 rounded-none border border-slate-200">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-display font-black text-xs uppercase tracking-wider text-slate-900">Garantia de Fidelidade de Cor</h4>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed font-mono">Calibração industrial precisa em impressoras de última geração offset/digital.</p>
          </div>
        </div>
        <div className="flex items-start space-x-3.5 p-5 bg-white border border-slate-200 rounded-none">
          <div className="p-2.5 bg-slate-100 text-magenta-500 rounded-none border border-slate-200">
            <Printer className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-display font-black text-xs uppercase tracking-wider text-slate-900">Amostra Física ou Digital</h4>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed font-mono">Veja um mockup interativo tridimensional 3D da sua arte antes de ir para a chapa.</p>
          </div>
        </div>
        <div className="flex items-start space-x-3.5 p-5 bg-white border border-slate-200 rounded-none">
          <div className="p-2.5 bg-slate-100 text-yellow-500 rounded-none border border-slate-200">
            <Tag className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-display font-black text-xs uppercase tracking-wider text-slate-900">Preço com Desconto Progressivo</h4>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed font-mono">Quanto maior a tiragem de panfletos ou adesivos, menor o custo unitário.</p>
          </div>
        </div>
      </div>

      {/* Products Section */}
      <div id="catalogo-secao" className="space-y-8 scroll-mt-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <h2 className="font-display font-black text-xl md:text-2xl text-slate-900 uppercase tracking-tight">
              NOSSO CATÁLOGO DE IMPRESSÃO
            </h2>
            <p className="text-xs text-slate-500 mt-1 font-mono">
              Selecione um produto para calcular o valor exato instantaneamente com suas configurações personalizadas.
            </p>
          </div>
          
          {/* Quick Filters */}
          <div className="flex flex-wrap gap-1.5 items-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mr-1">Filtros:</span>
            {categories.map(cat => (
              <span 
                key={cat}
                className="text-[10px] font-black uppercase tracking-wider text-slate-600 bg-slate-50 py-1 px-2.5 rounded-none border border-slate-200"
              >
                {cat}
              </span>
            ))}
          </div>
        </div>

        {/* Catalog Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="products-grid">
          {products.map(product => {
            const minQty = product.options.quantities[product.options.quantities.length - 1].count;
            const minFactor = product.options.quantities[product.options.quantities.length - 1].discountFactor;
            const approxUnitCost = ((product.basePrice * minFactor) / minQty).toFixed(2);

            return (
              <div 
                key={product.id}
                className="bg-white rounded-none border border-slate-200 hover:border-slate-900 transition-all overflow-hidden flex flex-col group"
                id={`product-card-${product.id}`}
              >
                {/* Product Image */}
                <div className="relative h-48 bg-slate-100 overflow-hidden border-b border-slate-200">
                  <img
                    src={product.image}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-all duration-500 group-hover:scale-102"
                  />
                  <span className="absolute top-3 left-3 bg-slate-900 px-2.5 py-1 rounded-none text-[9px] font-black uppercase tracking-widest text-white border border-slate-700">
                    {product.category}
                  </span>
                </div>

                {/* Body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="font-display font-black text-base text-slate-900 group-hover:text-cyan-600 transition-colors uppercase tracking-tight">
                      {product.name}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>
                  </div>

                  {/* Highlights/Details */}
                  <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-500">
                    <div className="flex items-center space-x-1">
                      <span className="font-bold text-slate-700 uppercase">Formatos:</span>
                      <span className="truncate">{product.options.formats.length} opções</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <span className="font-bold text-slate-700 uppercase">Papéis:</span>
                      <span className="truncate">{product.options.papers.length} tipos</span>
                    </div>
                  </div>

                  {/* Pricing / CTA */}
                  <div className="flex items-center justify-between pt-2">
                    <div>
                      <span className="text-[9px] uppercase font-bold text-slate-400 block leading-none tracking-wider">A partir de</span>
                      <span className="font-display font-black text-base text-slate-900">
                        R$ {product.basePrice.toFixed(2)}
                      </span>
                      <span className="text-[9px] text-slate-500 block font-mono mt-0.5">
                        R$ {approxUnitCost}/unidade
                      </span>
                    </div>
                    <button
                      onClick={() => onSelectProduct(product.id)}
                      className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-none text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center space-x-1"
                    >
                      <span>Simular Preço</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
