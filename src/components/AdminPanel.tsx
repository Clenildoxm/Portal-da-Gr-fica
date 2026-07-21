import React, { useState } from 'react';
import { Order, Product, BrandIdentity } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Cell, PieChart, Pie 
} from 'recharts';
import { 
  TrendingUp, CircleDollarSign, ClipboardList, Scissors, 
  Percent, Sliders, ChevronRight, Check, Printer, ShieldAlert, Sparkles, Download,
  Plus, Package, Trash2, X
} from 'lucide-react';
import { jsPDF } from 'jspdf';

const CATEGORY_PRESETS: { [key: string]: {
  formats: Array<{ name: string; multiplier: number }>;
  papers: Array<{ name: string; multiplier: number; description: string }>;
  colors: Array<{ name: string; multiplier: number; code: string }>;
  finishings: Array<{ name: string; priceAdd: number; description: string }>;
  quantities: Array<{ count: number; discountFactor: number }>;
}} = {
  'Papelaria Corporal': {
    formats: [
      { name: 'Padrão (9x5 cm)', multiplier: 1.0 },
      { name: 'Quadrado (6x6 cm)', multiplier: 1.2 },
      { name: 'Mini (8.5x4.5 cm)', multiplier: 0.95 }
    ],
    papers: [
      { name: 'Couché 300g (Firme e resistente)', multiplier: 1.0, description: 'Papel encorpado ideal para cartões profissionais.' },
      { name: 'Couché 250g (Mais leve)', multiplier: 0.85, description: 'Papel clássico levemente brilhante.' },
      { name: 'Reciclato 240g (Ecológico)', multiplier: 1.15, description: 'Papel 100% reciclado, textura rústica e elegante.' }
    ],
    colors: [
      { name: '4x4 - Colorido Frente e Verso', multiplier: 1.3, code: '4x4' },
      { name: '4x0 - Colorido Frente (Verso Branco)', multiplier: 1.0, code: '4x0' }
    ],
    finishings: [
      { name: 'Sem Acabamento (Básico)', priceAdd: 0, description: 'Apenas corte reto.' },
      { name: 'Laminação Fosca (Toque Macio)', priceAdd: 15.0, description: 'Camada plástica protetora fosca que dá elegância.' },
      { name: 'Cantos Arredondados', priceAdd: 12.0, description: 'Corte especial redondo nos quatro cantos.' }
    ],
    quantities: [
      { count: 1000, discountFactor: 1.0 },
      { count: 2000, discountFactor: 0.85 },
      { count: 5000, discountFactor: 0.72 },
      { count: 10000, discountFactor: 0.60 }
    ]
  },
  'Divulgação': {
    formats: [
      { name: 'A5 (14x20 cm)', multiplier: 1.0 },
      { name: 'A6 (10x14 cm)', multiplier: 0.7 },
      { name: 'A4 (20x29 cm)', multiplier: 1.8 }
    ],
    papers: [
      { name: 'Couché Brilho 115g (Tradicional Leve)', multiplier: 1.0, description: 'O papel mais usado para panfletagem de rua.' },
      { name: 'Couché Brilho 150g (Encorpado)', multiplier: 1.25, description: 'Mais espessura e qualidade percebida.' }
    ],
    colors: [
      { name: '4x0 - Colorido Apenas Frente', multiplier: 1.0, code: '4x0' },
      { name: '4x4 - Colorido Frente e Verso', multiplier: 1.4, code: '4x4' }
    ],
    finishings: [
      { name: 'Corte Reto Standard', priceAdd: 0, description: 'Corte comum reto.' },
      { name: 'Dobra Central', priceAdd: 20.0, description: 'Enviado com o vinco central para dobrar.' }
    ],
    quantities: [
      { count: 500, discountFactor: 1.0 },
      { count: 1000, discountFactor: 0.8 },
      { count: 2500, discountFactor: 0.65 }
    ]
  },
  'Embalagem': {
    formats: [
      { name: 'Redondo (5x5 cm)', multiplier: 1.0 },
      { name: 'Quadrado (5x5 cm)', multiplier: 0.9 },
      { name: 'Retangular (9x5 cm)', multiplier: 1.1 }
    ],
    papers: [
      { name: 'Papel Adesivo Brilho (Econômico)', multiplier: 1.0, description: 'Adesivo de papel com alto brilho, ideal para uso interno.' },
      { name: 'Vinil Branco (Impermeável)', multiplier: 1.5, description: 'Adesivo plastificado super resistente, pode molhar.' }
    ],
    colors: [
      { name: '4x0 - Colorido Frente', multiplier: 1.0, code: '4x0' }
    ],
    finishings: [
      { name: 'Meio Corte em Cartela', priceAdd: 0, description: 'Vários adesivos na mesma folha prontos para destacar.' },
      { name: 'Corte Individual (Unidade)', priceAdd: 15.0, description: 'Adesivos cortados um a um individualmente.' }
    ],
    quantities: [
      { count: 100, discountFactor: 1.0 },
      { count: 250, discountFactor: 0.85 },
      { count: 500, discountFactor: 0.75 }
    ]
  },
  'Comunicação Visual': {
    formats: [
      { name: 'Básico (60x90 cm)', multiplier: 1.0 },
      { name: 'Grande (100x150 cm)', multiplier: 1.8 },
      { name: 'Fachada Lona (200x100 cm)', multiplier: 2.4 }
    ],
    papers: [
      { name: 'Lona Brilho 440g (Reforçada)', multiplier: 1.0, description: 'Lona clássica de alta durabilidade externa.' },
      { name: 'Lona Fosca 440g (Anti-Reflexo)', multiplier: 1.15, description: 'Excelente para fundos de foto e gravações.' }
    ],
    colors: [
      { name: '4x0 - Colorido Alta Resolução', multiplier: 1.0, code: '4x0' }
    ],
    finishings: [
      { name: 'Apenas Refilado (Corte rente)', priceAdd: 0, description: 'Sem ilhós ou bastão.' },
      { name: 'Bastão e Cordão (Pronto p/ Pendurar)', priceAdd: 10.0, description: 'Acabamento superior com madeira e cordinha.' },
      { name: 'Ilhós em toda volta (Anéis de Metal)', priceAdd: 15.0, description: 'Anéis metálicos ao redor de toda lona.' }
    ],
    quantities: [
      { count: 1, discountFactor: 1.0 },
      { count: 3, discountFactor: 0.9 },
      { count: 5, discountFactor: 0.82 }
    ]
  },
  'Brindes': {
    formats: [
      { name: 'Porcelana Branca 325ml', multiplier: 1.0 },
      { name: 'Porcelana Alça e Interior Colorido', multiplier: 1.25 }
    ],
    papers: [
      { name: 'Cerâmica Resinada Classe AAA', multiplier: 1.0, description: 'Porcelana importada com alto brilho e definição.' }
    ],
    colors: [
      { name: '4x0 - Colorido Sublimação', multiplier: 1.0, code: '4x0' }
    ],
    finishings: [
      { name: 'Sem Embalagem Individual', priceAdd: 0, description: 'Caneca solta de forma padrão.' },
      { name: 'Caixinha de Presente Individual', priceAdd: 5.0, description: 'Acompanha caixinha de papel para presente.' }
    ],
    quantities: [
      { count: 1, discountFactor: 1.0 },
      { count: 5, discountFactor: 0.9 },
      { count: 10, discountFactor: 0.8 }
    ]
  },
  'Outros': {
    formats: [
      { name: 'Padrão A4', multiplier: 1.0 }
    ],
    papers: [
      { name: 'Sulfite 75g', multiplier: 1.0, description: 'Papel sulfite comum.' }
    ],
    colors: [
      { name: '4x0 - Colorido', multiplier: 1.0, code: '4x0' }
    ],
    finishings: [
      { name: 'Sem Acabamento', priceAdd: 0, description: 'Básico.' }
    ],
    quantities: [
      { count: 10, discountFactor: 1.0 },
      { count: 50, discountFactor: 0.9 },
      { count: 100, discountFactor: 0.8 }
    ]
  }
};

interface AdminPanelProps {
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, status: Order['status']) => void;
  onUpdatePaymentStatus: (orderId: string, paid: 'paid' | 'pending') => void;
  adminMultiplier: number;
  setAdminMultiplier: (mult: number) => void;
  products: Product[];
  onAddProduct: (newProduct: Product) => void;
  onEditProduct: (updatedProduct: Product) => void;
  brandIdentity?: BrandIdentity;
}

export default function AdminPanel({
  orders,
  onUpdateOrderStatus,
  onUpdatePaymentStatus,
  adminMultiplier,
  setAdminMultiplier,
  products,
  onAddProduct,
  onEditProduct,
  brandIdentity
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'orders' | 'metrics' | 'settings' | 'products'>('orders');
  const [markupSlider, setMarkupSlider] = useState(adminMultiplier);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);

  // New Product Modal and Custom Specs States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<'basic' | 'formats_papers' | 'colors_finishings' | 'quantities'>('basic');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState('Papelaria Corporal');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('50.00');
  const [newProdImage, setNewProdImage] = useState('');

  // Customized sub-specifications lists
  const [customFormats, setCustomFormats] = useState<{ name: string; multiplier: number }[]>([]);
  const [customPapers, setCustomPapers] = useState<{ name: string; multiplier: number; description: string }[]>([]);
  const [customColors, setCustomColors] = useState<{ name: string; multiplier: number; code: string }[]>([]);
  const [customFinishings, setCustomFinishings] = useState<{ name: string; priceAdd: number; description: string }[]>([]);
  const [customQuantities, setCustomQuantities] = useState<{ count: number; discountFactor: number }[]>([]);

  // Local helper states for adding items inline inside custom lists
  const [formFormatName, setFormFormatName] = useState('');
  const [formFormatMult, setFormFormatMult] = useState('1.0');

  const [formPaperName, setFormPaperName] = useState('');
  const [formPaperMult, setFormPaperMult] = useState('1.0');
  const [formPaperDesc, setFormPaperDesc] = useState('');

  const [formColorName, setFormColorName] = useState('');
  const [formColorMult, setFormColorMult] = useState('1.0');
  const [formColorCode, setFormColorCode] = useState('');

  const [formFinishingName, setFormFinishingName] = useState('');
  const [formFinishingPrice, setFormFinishingPrice] = useState('0.00');
  const [formFinishingDesc, setFormFinishingDesc] = useState('');

  const [formQtyCount, setFormQtyCount] = useState('');
  const [formQtyDiscount, setFormQtyDiscount] = useState('1.0');

  // Load preset options and preset image on category change
  React.useEffect(() => {
    if (editingProduct) return; // Prevent overwriting values during product editing
    const preset = CATEGORY_PRESETS[newProdCategory] || CATEGORY_PRESETS['Outros'];
    setCustomFormats(preset.formats);
    setCustomPapers(preset.papers);
    setCustomColors(preset.colors);
    setCustomFinishings(preset.finishings);
    setCustomQuantities(preset.quantities);

    // Default high-quality Unsplash image presets based on category
    let img = 'https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?auto=format&fit=crop&w=600&q=80';
    if (newProdCategory === 'Papelaria Corporal') {
      img = 'https://images.unsplash.com/photo-1512418490979-92798ecd362c?auto=format&fit=crop&w=600&q=80';
    } else if (newProdCategory === 'Divulgação') {
      img = 'https://images.unsplash.com/photo-1551818255-e6e10975bc17?auto=format&fit=crop&w=600&q=80';
    } else if (newProdCategory === 'Embalagem') {
      img = 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80';
    } else if (newProdCategory === 'Comunicação Visual') {
      img = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&q=80';
    } else if (newProdCategory === 'Brindes') {
      img = 'https://images.unsplash.com/photo-1577937927133-66ef06acdf18?auto=format&fit=crop&w=600&q=80';
    }
    setNewProdImage(img);
  }, [newProdCategory, editingProduct]);

  const addCustomFormat = () => {
    if (!formFormatName) return;
    setCustomFormats([...customFormats, { name: formFormatName, multiplier: parseFloat(formFormatMult) || 1.0 }]);
    setFormFormatName('');
    setFormFormatMult('1.0');
  };

  const removeCustomFormat = (index: number) => {
    setCustomFormats(customFormats.filter((_, i) => i !== index));
  };

  const addCustomPaper = () => {
    if (!formPaperName) return;
    setCustomPapers([...customPapers, { 
      name: formPaperName, 
      multiplier: parseFloat(formPaperMult) || 1.0, 
      description: formPaperDesc || 'Papel opcional' 
    }]);
    setFormPaperName('');
    setFormPaperMult('1.0');
    setFormPaperDesc('');
  };

  const removeCustomPaper = (index: number) => {
    setCustomPapers(customPapers.filter((_, i) => i !== index));
  };

  const addCustomColor = () => {
    if (!formColorName) return;
    setCustomColors([...customColors, { 
      name: formColorName, 
      multiplier: parseFloat(formColorMult) || 1.0, 
      code: formColorCode || '4x0' 
    }]);
    setFormColorName('');
    setFormColorMult('1.0');
    setFormColorCode('');
  };

  const removeCustomColor = (index: number) => {
    setCustomColors(customColors.filter((_, i) => i !== index));
  };

  const addCustomFinishing = () => {
    if (!formFinishingName) return;
    setCustomFinishings([...customFinishings, { 
      name: formFinishingName, 
      priceAdd: parseFloat(formFinishingPrice) || 0.0, 
      description: formFinishingDesc || 'Acabamento adicional' 
    }]);
    setFormFinishingName('');
    setFormFinishingPrice('0.00');
    setFormFinishingDesc('');
  };

  const removeCustomFinishing = (index: number) => {
    setCustomFinishings(customFinishings.filter((_, i) => i !== index));
  };

  const addCustomQty = () => {
    const count = parseInt(formQtyCount);
    if (isNaN(count) || count <= 0) return;
    setCustomQuantities([...customQuantities, { 
      count, 
      discountFactor: parseFloat(formQtyDiscount) || 1.0 
    }].sort((a, b) => a.count - b.count));
    setFormQtyCount('');
    setFormQtyDiscount('1.0');
  };

  const removeCustomQty = (index: number) => {
    setCustomQuantities(customQuantities.filter((_, i) => i !== index));
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim()) return;

    if (editingProduct) {
      const updatedProduct: Product = {
        id: editingProduct.id,
        name: newProdName,
        category: newProdCategory,
        description: newProdDesc || 'Produto de alta qualidade da nossa gráfica.',
        image: newProdImage || 'https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?auto=format&fit=crop&w=600&q=80',
        basePrice: parseFloat(newProdPrice) || 50.0,
        options: {
          formats: customFormats.length > 0 ? customFormats : [{ name: 'Padrão', multiplier: 1.0 }],
          papers: customPapers.length > 0 ? customPapers : [{ name: 'Padrão', multiplier: 1.0, description: 'Papel padrão' }],
          colors: customColors.length > 0 ? customColors : [{ name: 'Preto e Branco', multiplier: 1.0, code: '1x0' }],
          finishings: customFinishings,
          quantities: customQuantities.length > 0 ? customQuantities : [{ count: 100, discountFactor: 1.0 }]
        }
      };

      onEditProduct(updatedProduct);
    } else {
      // Generate clean ID from name
      const cleanId = newProdName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9_]+/g, '_')
        .replace(/^_+|_+$/g, '');
      
      const randomSuffix = Math.floor(100 + Math.random() * 900).toString();
      const finalId = `${cleanId}_${randomSuffix}`;

      const newProduct: Product = {
        id: finalId,
        name: newProdName,
        category: newProdCategory,
        description: newProdDesc || 'Produto de alta qualidade da nossa gráfica.',
        image: newProdImage || 'https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?auto=format&fit=crop&w=600&q=80',
        basePrice: parseFloat(newProdPrice) || 50.0,
        options: {
          formats: customFormats.length > 0 ? customFormats : [{ name: 'Padrão', multiplier: 1.0 }],
          papers: customPapers.length > 0 ? customPapers : [{ name: 'Padrão', multiplier: 1.0, description: 'Papel padrão' }],
          colors: customColors.length > 0 ? customColors : [{ name: 'Preto e Branco', multiplier: 1.0, code: '1x0' }],
          finishings: customFinishings,
          quantities: customQuantities.length > 0 ? customQuantities : [{ count: 100, discountFactor: 1.0 }]
        }
      };

      onAddProduct(newProduct);
    }
    
    // reset states and close
    setNewProdName('');
    setNewProdDesc('');
    setNewProdPrice('50.00');
    setEditingProduct(null);
    setIsModalOpen(false);
    setModalTab('basic');
  };

  // Core metrics calculation
  const totalRevenue = orders.reduce((sum, order) => sum + (order.paymentStatus === 'paid' ? order.totalPrice : 0), 0);
  const pendingRevenue = orders.reduce((sum, order) => sum + (order.paymentStatus === 'pending' ? order.totalPrice : 0), 0);
  const totalJobsCount = orders.length;
  const inProductionCount = orders.filter(o => o.status === 'in_production').length;

  // Recharts metric calculations: Revenue by product category
  const getChartData = () => {
    const categoryMap: { [key: string]: number } = {
      'Papelaria Corporal': 0,
      'Divulgação': 0,
      'Embalagem': 0,
      'Comunicação Visual': 0,
      'Brindes': 0
    };

    orders.forEach(order => {
      order.items.forEach(item => {
        // find category of product
        const prod = products.find(p => p.id === item.productId);
        const cat = prod ? prod.category : 'Outros';
        if (categoryMap[cat] !== undefined) {
          categoryMap[cat] += item.calculatedPrice;
        } else {
          categoryMap[cat] = item.calculatedPrice;
        }
      });
    });

    // If zero, return some default seed values for a beautiful starting chart representation
    const hasData = Object.values(categoryMap).some(v => v > 0);
    if (!hasData) {
      return [
        { name: 'Papelaria', valor: 450 },
        { name: 'Divulgação', valor: 890 },
        { name: 'Embalagem', valor: 310 },
        { name: 'Visual', valor: 720 },
        { name: 'Brindes', valor: 250 }
      ];
    }

    return Object.keys(categoryMap).map(key => ({
      name: key,
      valor: categoryMap[key]
    }));
  };

  const chartData = getChartData();
  const COLORS = ['#06b6d4', '#d946ef', '#eab308', '#64748b', '#0f172a'];

  const handleSaveMarkup = () => {
    setAdminMultiplier(markupSlider);
    setShowSaveSuccess(true);
    setTimeout(() => {
      setShowSaveSuccess(false);
    }, 4000);
  };

  const hexToRgb = (hex: string) => {
    const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
    const fullHex = hex.replace(shorthandRegex, (_, r, g, b) => r + r + g + g + b + b);
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(fullHex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 15, g: 23, b: 42 };
  };

  const handleExportPDF = () => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    let y = 15;
    const marginX = 15;
    const pageHeight = 297;
    const pageWidth = 210;
    const contentWidth = pageWidth - (marginX * 2);

    const hexColor = brandIdentity?.primaryColor || '#0f172a';
    const rgb = hexToRgb(hexColor);

    const drawHeader = (pageNum: number) => {
      doc.setFillColor(rgb.r, rgb.g, rgb.b);
      doc.rect(0, 0, pageWidth, 5, 'F');

      y = 15;

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(rgb.r, rgb.g, rgb.b);
      doc.text(brandIdentity?.brandName?.toUpperCase() || 'PRINT/OS', marginX, y);

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text(brandIdentity?.tagline || 'Portal da Gráfica Rápida', marginX, y + 5);

      const now = new Date();
      const dateStr = now.toLocaleDateString('pt-BR') + ' ' + now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text(`Gerado em: ${dateStr}`, pageWidth - marginX, y, { align: 'right' });
      doc.text(`Página ${pageNum}`, pageWidth - marginX, y + 5, { align: 'right' });

      y += 12;
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(15, 23, 42);
      doc.text('RELATÓRIO OPERACIONAL DE PEDIDOS', marginX, y);

      y += 2;
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.5);
      doc.line(marginX, y, pageWidth - marginX, y);

      y += 6;
    };

    const drawStats = () => {
      const colW = contentWidth / 3;
      const boxH = 16;
      
      doc.setFillColor(248, 250, 252);
      doc.rect(marginX, y, contentWidth, boxH, 'F');
      doc.setDrawColor(226, 232, 240);
      doc.rect(marginX, y, contentWidth, boxH, 'D');

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text('FATURAMENTO PAGO', marginX + 6, y + 5);
      doc.setFont('Courier', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(16, 185, 129);
      doc.text(`R$ ${totalRevenue.toFixed(2)}`, marginX + 6, y + 11);

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text('TOTAL DE TRABALHOS', marginX + colW + 6, y + 5);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(`${totalJobsCount} ordens`, marginX + colW + 6, y + 11);

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text('EM PRODUÇÃO ATIVA', marginX + (colW * 2) + 6, y + 5);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(217, 70, 239);
      doc.text(`${inProductionCount} ativos`, marginX + (colW * 2) + 6, y + 11);

      y += boxH + 8;
    };

    const drawTableHeader = () => {
      doc.setFillColor(15, 23, 42);
      doc.rect(marginX, y, contentWidth, 8, 'F');

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(255, 255, 255);

      doc.text('CÓDIGO / DATA', marginX + 3, y + 5.5);
      doc.text('CLIENTE', marginX + 32, y + 5.5);
      doc.text('ESPECIFICAÇÕES DE PRODUTOS', marginX + 72, y + 5.5);
      doc.text('PAGAMENTO / STATUS', marginX + 138, y + 5.5);
      doc.text('VALOR TOTAL', marginX + 180, y + 5.5, { align: 'right' });

      y += 8;
    };

    let pageNum = 1;
    drawHeader(pageNum);
    drawStats();
    drawTableHeader();

    const getStatusText = (status: Order['status']) => {
      switch (status) {
        case 'pending_payment': return 'Aguardando Pag.';
        case 'preparing_artwork': return 'Revisando Arte';
        case 'in_production': return 'Em Produção';
        case 'ready_for_pickup': return 'Pronto Acabamento';
        case 'shipped': return 'Enviado';
        case 'completed': return 'Concluído';
        default: return status;
      }
    };

    orders.forEach((order, index) => {
      const itemsHeight = order.items.length * 7;
      const rowHeight = Math.max(16, itemsHeight + 6);

      if (y + rowHeight > pageHeight - 20) {
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(148, 163, 184);
        doc.text(`${brandIdentity?.brandName || 'PRINT/OS'} - Relatório de Controle Operacional Protegido`, marginX, pageHeight - 10);
        doc.text(`Impresso por: ${order.clientEmail || 'administrador@printos.com'}`, pageWidth - marginX, pageHeight - 10, { align: 'right' });

        doc.addPage();
        pageNum++;
        drawHeader(pageNum);
        drawTableHeader();
      }

      if (index % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.rect(marginX, y, contentWidth, rowHeight, 'F');
      }

      doc.setDrawColor(241, 245, 249);
      doc.setLineWidth(0.2);
      doc.line(marginX, y + rowHeight, marginX + contentWidth, y + rowHeight);

      doc.setFont('Courier', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      doc.text(`#${order.id}`, marginX + 3, y + 6);
      
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(148, 163, 184);
      const dateFormated = order.createdAt ? new Date(order.createdAt).toLocaleDateString('pt-BR') : '21/07/2026';
      doc.text(dateFormated, marginX + 3, y + 10);

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      const clientNameText = order.clientName.length > 20 ? order.clientName.slice(0, 18) + '...' : order.clientName;
      doc.text(clientNameText.toUpperCase(), marginX + 32, y + 6);
      
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(100, 116, 139);
      const emailText = order.clientEmail.length > 24 ? order.clientEmail.slice(0, 22) + '...' : order.clientEmail;
      doc.text(emailText, marginX + 32, y + 10);
      doc.text(order.clientPhone || '', marginX + 32, y + 13.5);

      let itemY = y + 5.5;
      order.items.forEach((item) => {
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(30, 41, 59);
        const prodLabel = `${item.productName.slice(0, 30)} (x${item.quantity})`;
        doc.text(prodLabel, marginX + 72, itemY);

        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(100, 116, 139);
        const specText = `${item.format} • ${item.paper.slice(0, 20)} • ${item.color.split(' - ')[0]}`;
        doc.text(specText, marginX + 72, itemY + 3.2);

        if (item.artworkType === 'needs_design') {
          doc.setFont('Helvetica', 'bold');
          doc.setFontSize(6.5);
          doc.setTextColor(180, 83, 9);
          doc.text('[CRIAÇÃO DE ARTE SOLICITADA]', marginX + 72, itemY + 6.2);
          itemY += 10;
        } else {
          itemY += 7;
        }
      });

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(7.5);
      if (order.paymentStatus === 'paid') {
        doc.setTextColor(5, 150, 105);
        doc.text('PAGO', marginX + 138, y + 6);
      } else {
        doc.setTextColor(220, 38, 38);
        doc.text('AGUARDANDO PIX', marginX + 138, y + 6);
      }

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(100, 116, 139);
      doc.text(`Via ${order.paymentMethod === 'pix' ? 'PIX' : 'Cartão'}`, marginX + 138, y + 9.5);

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(71, 85, 105);
      doc.text(getStatusText(order.status).toUpperCase(), marginX + 138, y + 13.5);

      doc.setFont('Courier', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      doc.text(`R$ ${order.totalPrice.toFixed(2)}`, marginX + 180, y + 6, { align: 'right' });

      y += rowHeight;
    });

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(`${brandIdentity?.brandName || 'PRINT/OS'} - Relatório de Controle Operacional Protegido`, marginX, pageHeight - 10);
    doc.text(`Impresso por: administrador@printos.com`, pageWidth - marginX, pageHeight - 10, { align: 'right' });

    doc.save(`Relatorio_Pedidos_PRINTOS_${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  return (
    <div className="py-6 space-y-6">
      
      {/* Header section with admin mode warning */}
      <div className="bg-slate-900 border border-slate-800 rounded-none p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3 text-white">
          <div className="p-2.5 bg-yellow-400 text-slate-950 rounded-none border border-yellow-400">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display font-black text-xs uppercase tracking-widest text-yellow-400">Painel de Administração Interna</h2>
            <p className="text-xs text-slate-300 font-mono mt-1 leading-relaxed">
              Bem-vindo, Gestor da Gráfica. Altere status de produção, aprove pagamentos e configure precificação global.
            </p>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex bg-slate-950 border border-slate-800 rounded-none p-1 space-x-1 shrink-0 self-start sm:self-auto flex-wrap gap-y-1">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-3 py-1.5 rounded-none text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer border ${
              activeTab === 'orders' 
                ? 'bg-yellow-400 text-slate-950 border-yellow-400' 
                : 'text-slate-400 border-transparent hover:text-white'
            }`}
          >
            Fila de Pedidos
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`px-3 py-1.5 rounded-none text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer border ${
              activeTab === 'products' 
                ? 'bg-yellow-400 text-slate-950 border-yellow-400' 
                : 'text-slate-400 border-transparent hover:text-white'
            }`}
          >
            Catálogo de Produtos
          </button>
          <button
            onClick={() => setActiveTab('metrics')}
            className={`px-3 py-1.5 rounded-none text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer border ${
              activeTab === 'metrics' 
                ? 'bg-yellow-400 text-slate-950 border-yellow-400' 
                : 'text-slate-400 border-transparent hover:text-white'
            }`}
          >
            Faturamento & Gráficos
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-3 py-1.5 rounded-none text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer border ${
              activeTab === 'settings' 
                ? 'bg-yellow-400 text-slate-950 border-yellow-400' 
                : 'text-slate-400 border-transparent hover:text-white'
            }`}
          >
            Margens de Preço
          </button>
        </div>
      </div>

      {/* Quick Metrics grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-none border border-slate-200 shadow-none">
          <div className="flex justify-between items-start text-slate-400">
            <span className="text-[9px] font-black uppercase tracking-widest block">Faturamento (Pago)</span>
            <CircleDollarSign className="h-4 w-4 text-emerald-500" />
          </div>
          <span className="font-mono font-black text-lg md:text-xl text-slate-900 block mt-2">
            R$ {totalRevenue.toFixed(2)}
          </span>
          <span className="text-[8px] font-mono text-slate-400 uppercase tracking-wider block mt-0.5">Exclui pedidos pendentes</span>
        </div>

        <div className="bg-white p-5 rounded-none border border-slate-200 shadow-none">
          <div className="flex justify-between items-start text-slate-400">
            <span className="text-[9px] font-black uppercase tracking-widest block">A receber</span>
            <Percent className="h-4 w-4 text-yellow-500" />
          </div>
          <span className="font-mono font-black text-lg md:text-xl text-yellow-600 block mt-2">
            R$ {pendingRevenue.toFixed(2)}
          </span>
          <span className="text-[8px] font-mono text-slate-400 uppercase tracking-wider block mt-0.5">Aguardando PIX ou compensação</span>
        </div>

        <div className="bg-white p-5 rounded-none border border-slate-200 shadow-none">
          <div className="flex justify-between items-start text-slate-400">
            <span className="text-[9px] font-black uppercase tracking-widest block">Total de Trabalhos</span>
            <ClipboardList className="h-4 w-4 text-cyan-500" />
          </div>
          <span className="font-mono font-black text-lg md:text-xl text-slate-900 block mt-2">
            {totalJobsCount} ordens
          </span>
          <span className="text-[8px] font-mono text-slate-400 uppercase tracking-wider block mt-0.5">Submetidos pelo portal web</span>
        </div>

        <div className="bg-white p-5 rounded-none border border-slate-200 shadow-none">
          <div className="flex justify-between items-start text-slate-400">
            <span className="text-[9px] font-black uppercase tracking-widest block">Na guilhotina / plotter</span>
            <Scissors className="h-4 w-4 text-magenta-500" />
          </div>
          <span className="font-mono font-black text-lg md:text-xl text-magenta-600 block mt-2">
            {inProductionCount} ativos
          </span>
          <span className="text-[8px] font-mono text-slate-400 uppercase tracking-wider block mt-0.5">Fase ativa de impressão física</span>
        </div>
      </div>

      {/* Main Tab Renderings */}
      {activeTab === 'orders' && (
        <div className="bg-white border border-slate-200 rounded-none p-6 shadow-none space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-black text-xs uppercase tracking-widest text-slate-900">Esteira Operacional de Impressos</h3>
              <p className="text-[11px] text-slate-500 font-mono mt-0.5">Avance os status operacionais para simular o workflow fabril da gráfica rápida.</p>
            </div>
            <div className="flex items-center space-x-2 shrink-0 self-start sm:self-auto">
              {orders.length > 0 && (
                <button
                  onClick={handleExportPDF}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 font-mono font-black uppercase tracking-wider rounded-none text-[10px] flex items-center space-x-1.5 transition-colors border border-slate-200 cursor-pointer"
                  title="Exportar listagem atual para PDF pronto para impressão"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Exportar PDF</span>
                </button>
              )}
              <span className="text-[9px] bg-slate-950 border border-slate-950 px-2.5 py-1 rounded-none text-white font-black uppercase tracking-widest">FILA ATIVA</span>
            </div>
          </div>

          {orders.length === 0 ? (
            <div className="py-12 text-center text-slate-400 font-mono uppercase tracking-wider text-xs">
              Nenhuma ordem de serviço submetida nas últimas sessões.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-500 border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-black uppercase text-[9px] tracking-widest">
                    <th className="py-3 px-4">Pedido / Cliente</th>
                    <th className="py-3 px-4">Impressos Solicitados</th>
                    <th className="py-3 px-4">Valor</th>
                    <th className="py-3 px-4">Pagamento</th>
                    <th className="py-3 px-4 text-center">Controle Operacional</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {orders.map(order => (
                    <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                      {/* Customer info */}
                      <td className="py-4 px-4 space-y-1 max-w-[180px]">
                        <span className="font-sans font-black text-slate-900 uppercase tracking-wider block truncate">{order.clientName}</span>
                        <span className="text-[10px] text-slate-500 block truncate">{order.clientEmail}</span>
                        <span className="font-mono text-[9px] text-slate-400 block">#{order.id}</span>
                      </td>

                      {/* Items details summary */}
                      <td className="py-4 px-4 space-y-1.5">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="space-y-0.5 border-l-2 border-slate-200 pl-2">
                            <span className="font-sans font-bold text-slate-800 text-[11px]">{item.productName} ({item.quantity}un)</span>
                            <span className="text-[10px] text-slate-400 block truncate uppercase">
                              {item.format} • {item.paper} • {item.color.split(' - ')[0]}
                            </span>
                            {item.artworkType === 'needs_design' ? (
                              <span className="text-[9px] font-black uppercase tracking-wider text-yellow-600 bg-yellow-50 border border-yellow-200 px-1 py-0.5 block w-max">Solicita Criação de Arte</span>
                            ) : (
                              <span className="text-[9px] font-black uppercase tracking-wider text-cyan-600 bg-cyan-50 border border-cyan-200 px-1 py-0.5 block w-max">Arte Pronta Fornecida</span>
                            )}
                          </div>
                        ))}
                      </td>

                      {/* Pricing */}
                      <td className="py-4 px-4 font-mono font-black text-slate-900">
                        R$ {order.totalPrice.toFixed(2)}
                      </td>

                      {/* Payment modification toggle */}
                      <td className="py-4 px-4">
                        <div className="flex flex-col items-start space-y-1">
                          <span className={`px-2.5 py-1 rounded-none text-[9px] font-black uppercase tracking-widest ${
                            order.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-red-100 text-red-800 border border-red-200'
                          }`}>
                            {order.paymentStatus === 'paid' ? 'PAGO' : 'AGUARDANDO'}
                          </span>
                          <button
                            onClick={() => onUpdatePaymentStatus(order.id, order.paymentStatus === 'paid' ? 'pending' : 'paid')}
                            className="text-[10px] font-black uppercase tracking-widest text-cyan-600 hover:text-cyan-700 mt-1 cursor-pointer"
                          >
                            Alternar Pago
                          </button>
                        </div>
                      </td>

                      {/* Operations state step advancement */}
                      <td className="py-4 px-4">
                        <div className="flex flex-col items-center space-y-1.5">
                          <span className="text-[9px] font-black text-slate-700 block bg-slate-100 border border-slate-200 py-1 px-2.5 rounded-none uppercase tracking-widest">
                            {order.status === 'pending_payment' ? 'Aguardando Pagar' : order.status === 'preparing_artwork' ? 'Revisando Arte' : order.status === 'in_production' ? 'Rodando Máquina' : order.status === 'ready_for_pickup' ? 'Pronto p/ Retirar' : order.status === 'shipped' ? 'Enviado' : 'Concluído'}
                          </span>
                          
                          {/* Direct Actions to Advance State */}
                          <div className="flex flex-wrap gap-1 justify-center">
                            {order.status === 'pending_payment' && (
                              <button
                                onClick={() => onUpdateOrderStatus(order.id, 'preparing_artwork')}
                                className="px-2.5 py-1 bg-slate-950 text-white font-black uppercase tracking-wider rounded-none text-[9px] hover:bg-slate-900 cursor-pointer border border-slate-950"
                              >
                                Aprovar p/ Arte
                              </button>
                            )}
                            {order.status === 'preparing_artwork' && (
                              <button
                                onClick={() => onUpdateOrderStatus(order.id, 'in_production')}
                                className="px-2.5 py-1 bg-magenta-500 text-white font-black uppercase tracking-wider rounded-none text-[9px] hover:bg-magenta-600 cursor-pointer flex items-center space-x-0.5 border border-magenta-500"
                              >
                                <Printer className="h-2.5 w-2.5" />
                                <span>Mandar p/ Impressora</span>
                              </button>
                            )}
                            {order.status === 'in_production' && (
                              <button
                                onClick={() => onUpdateOrderStatus(order.id, 'ready_for_pickup')}
                                className="px-2.5 py-1 bg-cyan-500 text-white font-black uppercase tracking-wider rounded-none text-[9px] hover:bg-cyan-600 cursor-pointer border border-cyan-500"
                              >
                                Finalizar Acabamento (Pronto)
                              </button>
                            )}
                            {order.status === 'ready_for_pickup' && (
                              <button
                                onClick={() => onUpdateOrderStatus(order.id, 'completed')}
                                className="px-2.5 py-1 bg-slate-950 text-white font-black uppercase tracking-wider rounded-none text-[9px] hover:bg-slate-900 cursor-pointer border border-slate-950"
                              >
                                Entregar ao Cliente
                              </button>
                            )}
                            {order.status === 'shipped' && (
                              <button
                                onClick={() => onUpdateOrderStatus(order.id, 'completed')}
                                className="px-2.5 py-1 bg-slate-950 text-white font-black uppercase tracking-wider rounded-none text-[9px] hover:bg-slate-900 cursor-pointer border border-slate-950"
                              >
                                Marcar Entregue
                              </button>
                            )}
                            {order.status === 'completed' && (
                              <span className="text-[10px] text-emerald-600 font-black uppercase tracking-widest flex items-center space-x-0.5">
                                <Check className="h-3.5 w-3.5" />
                                <span>Sucesso</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Metrics tab with chart */}
      {activeTab === 'metrics' && (
        <div className="bg-white border border-slate-200 rounded-none p-6 shadow-none space-y-6">
          <div>
            <h3 className="font-display font-black text-xs uppercase tracking-widest text-slate-900">Análise de Demanda de Impressão</h3>
            <p className="text-[11px] text-slate-500 font-mono mt-0.5">Volume de faturamento por categoria de produto (Em Reais R$).</p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="0" stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={10} stroke="#94a3b8" />
                <YAxis fontSize={10} stroke="#94a3b8" />
                <Tooltip 
                  formatter={(value: any) => [`R$ ${value.toFixed(2)}`, 'Faturamento']}
                  contentStyle={{ background: '#0f172a', color: '#fff', borderRadius: '0', border: '1px solid #1e293b', fontSize: '10px', fontFamily: 'monospace' }}
                />
                <Bar dataKey="valor" fill="#06b6d4" radius={0} maxBarSize={45}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-200">
            <div className="bg-slate-50 p-4 rounded-none border border-slate-200 space-y-2">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Segmento Campeão</span>
              <p className="text-xs text-slate-700 font-mono uppercase leading-relaxed">
                As categorias de <strong className="text-slate-950">Divulgação e Papelaria</strong> representam o tráfego recorrente de gráficas rápidas. Promova banners e lonas para aumentar o ticket médio.
              </p>
            </div>
            <div className="bg-slate-50 p-4 rounded-none border border-slate-200 space-y-2">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Dica de Gestão</span>
              <p className="text-xs text-slate-700 font-mono uppercase leading-relaxed">
                Use o painel de <strong className="text-slate-950 font-sans">Margens de Preço</strong> para compensar flutuações de custos de insumos (bobina de lona, chapa de alumínio offset CTP ou papel importado couché).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Global Settings with Margins */}
      {activeTab === 'settings' && (
        <div className="bg-white border border-slate-200 rounded-none p-6 shadow-none space-y-6">
          <div className="flex items-center space-x-2">
            <Sliders className="h-5 w-5 text-yellow-500" />
            <h3 className="font-display font-black text-xs uppercase tracking-widest text-slate-900">Ajuste de Margem de Lucro e Markup</h3>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed font-mono uppercase">
            Configure o multiplicador global de faturamento para simular o aumento ou redução de preços da loja em tempo real. O valor base de cada cálculo no simulador dos clientes é multiplicado por esse fator.
          </p>

          <div className="p-6 bg-slate-50 rounded-none space-y-4 max-w-xl border border-slate-200">
            <div className="flex justify-between font-bold text-xs uppercase font-mono">
              <span className="text-slate-700">Multiplicador Atual do Site:</span>
              <span className="text-slate-900 font-black text-sm">{markupSlider.toFixed(2)}x</span>
            </div>

            <input
              type="range"
              min="0.75"
              max="2.0"
              step="0.05"
              value={markupSlider}
              onChange={(e) => setMarkupSlider(parseFloat(e.target.value))}
              className="w-full accent-slate-950 h-2 bg-slate-200 appearance-none cursor-pointer rounded-none"
            />

            <div className="flex justify-between text-[8px] text-slate-400 font-mono font-black uppercase tracking-wider">
              <span>0.75x (25% Desconto)</span>
              <span>1.00x (Preço de Custo)</span>
              <span>2.00x (100% Acréscimo)</span>
            </div>

            <div className="flex items-center space-x-2 bg-white border border-slate-200 rounded-none p-3 text-xs text-slate-600 mt-2 uppercase font-mono">
              <Percent className="h-4 w-4 text-emerald-500 shrink-0" />
              <span>Sua margem adicional sobre o preço base é de <strong className="text-slate-950">{Math.round((markupSlider - 1.0) * 100)}%</strong>.</span>
            </div>

            <button
              onClick={handleSaveMarkup}
              className="w-full py-3 bg-slate-950 hover:bg-slate-900 text-white rounded-none text-xs font-black uppercase tracking-widest transition-colors cursor-pointer border border-slate-950"
            >
              Aplicar Multiplicador Global
            </button>

            {showSaveSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-mono uppercase tracking-wider text-center animate-fade-in">
                Margem global updated com sucesso para {Math.round((markupSlider - 1.0) * 100)}% adicionados!
              </div>
            )}
          </div>
        </div>
      )}

      {/* Product Catalog Tab - Manage Products */}
      {activeTab === 'products' && (
        <div className="bg-white border border-slate-200 rounded-none p-6 shadow-none space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-black text-xs uppercase tracking-widest text-slate-900">Catálogo de Produtos e Insumos</h3>
              <p className="text-[11px] text-slate-500 font-mono mt-0.5">Cadastre novos impressos no catálogo com presets inteligentes e mude os preços base.</p>
            </div>
            <button
              onClick={() => {
                setEditingProduct(null);
                setIsModalOpen(true);
                setNewProdName('');
                setNewProdDesc('');
                setNewProdPrice('45.00');
                setNewProdCategory('Papelaria Corporal');
                setModalTab('basic');
              }}
              className="px-3 py-1.5 bg-slate-950 hover:bg-slate-900 text-white font-mono font-black uppercase tracking-wider rounded-none text-[10px] flex items-center space-x-1.5 transition-colors border border-slate-950 cursor-pointer self-start sm:self-auto"
            >
              <Plus className="h-3.5 w-3.5 text-yellow-400" />
              <span>Adicionar Novo Produto</span>
            </button>
          </div>

          <div className="overflow-x-auto border border-slate-200">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950 text-white uppercase text-[9px] font-mono tracking-wider">
                  <th className="py-3 px-4 w-16">Foto</th>
                  <th className="py-3 px-4">Produto</th>
                  <th className="py-3 px-4">Categoria</th>
                  <th className="py-3 px-4">Especificações</th>
                  <th className="py-3 px-4 text-right">Preço Base</th>
                  <th className="py-3 px-4 text-center w-24">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {products.map((prod) => (
                  <tr key={prod.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <img 
                        src={prod.image} 
                        alt={prod.name} 
                        className="w-10 h-10 object-cover border border-slate-200 rounded-none grayscale hover:grayscale-0 transition-all duration-200"
                        referrerPolicy="no-referrer"
                      />
                    </td>
                    <td className="py-3 px-4 font-mono">
                      <div className="font-bold text-slate-900 text-sm">{prod.name}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">ID: {prod.id}</div>
                      <div className="text-[10px] text-slate-500 max-w-sm line-clamp-1 mt-0.5">{prod.description}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 font-mono text-[9px] font-black uppercase tracking-widest bg-slate-100 border border-slate-200 text-slate-700">
                        {prod.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[10px] text-slate-500 space-y-1">
                      <div>Formatos: <strong className="text-slate-800">{prod.options.formats.length}</strong> • Papéis: <strong className="text-slate-800">{prod.options.papers.length}</strong></div>
                      <div>Cores: <strong className="text-slate-800">{prod.options.colors.length}</strong> • Acabamentos: <strong className="text-slate-800">{prod.options.finishings.length}</strong></div>
                      <div>Quantidades: <strong className="text-slate-800">{prod.options.quantities.map(q => q.count).join(', ')}</strong></div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 text-sm">
                      R$ {prod.basePrice.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => {
                          setEditingProduct(prod);
                          setNewProdName(prod.name);
                          setNewProdCategory(prod.category);
                          setNewProdDesc(prod.description);
                          setNewProdPrice(prod.basePrice.toString());
                          setNewProdImage(prod.image);
                          setCustomFormats(prod.options.formats);
                          setCustomPapers(prod.options.papers);
                          setCustomColors(prod.options.colors);
                          setCustomFinishings(prod.options.finishings || []);
                          setCustomQuantities(prod.options.quantities);
                          setIsModalOpen(true);
                          setModalTab('basic');
                        }}
                        className="px-2 py-1 bg-yellow-400 hover:bg-yellow-500 border border-slate-950 font-mono text-[9px] font-black uppercase text-slate-950 cursor-pointer shadow-[2px_2px_0px_0px_rgba(15,23,42,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Beautiful Neo-brutalist Modal for Adding Products */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-fade-in backdrop-blur-sm">
          <div className="bg-white border-2 border-slate-950 w-full max-w-3xl flex flex-col shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] rounded-none overflow-hidden max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="bg-slate-950 text-white p-4 flex justify-between items-center border-b-2 border-slate-950">
              <div className="flex items-center space-x-2">
                <Package className="h-5 w-5 text-yellow-400" />
                <h3 className="font-display font-black text-xs uppercase tracking-widest">
                  {editingProduct ? `Editar Produto: ${editingProduct.name}` : 'Adicionar Produto ao Catálogo'}
                </h3>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Tabs Selector */}
            <div className="bg-slate-100 border-b-2 border-slate-950 p-1 flex space-x-1 font-mono text-[9px] uppercase tracking-wider overflow-x-auto">
              <button
                type="button"
                onClick={() => setModalTab('basic')}
                className={`px-3 py-2 rounded-none transition-all cursor-pointer font-black border ${
                  modalTab === 'basic' 
                    ? 'bg-yellow-400 text-slate-950 border-slate-950' 
                    : 'text-slate-600 border-transparent hover:bg-slate-200'
                }`}
              >
                1. Info Básica
              </button>
              <button
                type="button"
                onClick={() => setModalTab('formats_papers')}
                className={`px-3 py-2 rounded-none transition-all cursor-pointer font-black border ${
                  modalTab === 'formats_papers' 
                    ? 'bg-yellow-400 text-slate-950 border-slate-950' 
                    : 'text-slate-600 border-transparent hover:bg-slate-200'
                }`}
              >
                2. Formatos e Papéis ({customFormats.length}/{customPapers.length})
              </button>
              <button
                type="button"
                onClick={() => setModalTab('colors_finishings')}
                className={`px-3 py-2 rounded-none transition-all cursor-pointer font-black border ${
                  modalTab === 'colors_finishings' 
                    ? 'bg-yellow-400 text-slate-950 border-slate-950' 
                    : 'text-slate-600 border-transparent hover:bg-slate-200'
                }`}
              >
                3. Cores e Acabamentos ({customColors.length}/{customFinishings.length})
              </button>
              <button
                type="button"
                onClick={() => setModalTab('quantities')}
                className={`px-3 py-2 rounded-none transition-all cursor-pointer font-black border ${
                  modalTab === 'quantities' 
                    ? 'bg-yellow-400 text-slate-950 border-slate-950' 
                    : 'text-slate-600 border-transparent hover:bg-slate-200'
                }`}
              >
                4. Tiragens & Desconto ({customQuantities.length})
              </button>
            </div>

            {/* Modal Body / Scrollable Content */}
            <form onSubmit={handleSaveProduct} className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Tab 1: Basic Info */}
              {modalTab === 'basic' && (
                <div className="space-y-4 animate-fade-in">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-slate-700 mb-1">Nome do Impresso *</label>
                      <input
                        type="text"
                        required
                        value={newProdName}
                        onChange={(e) => setNewProdName(e.target.value)}
                        placeholder="Ex: Pastas com Orelha, Bloco de Pedidos..."
                        className="w-full bg-slate-50 border border-slate-300 focus:border-slate-950 p-2.5 rounded-none outline-none font-mono text-xs text-slate-900 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-slate-700 mb-1">Categoria Comercial *</label>
                      <select
                        value={newProdCategory}
                        onChange={(e) => setNewProdCategory(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 focus:border-slate-950 p-2.5 rounded-none outline-none font-mono text-xs text-slate-900 transition-colors"
                      >
                        <option value="Papelaria Corporal">Papelaria Corporal (Cartão, Crachás)</option>
                        <option value="Divulgação">Divulgação (Flyers, Panfletos, Cartazes)</option>
                        <option value="Embalagem">Embalagem (Adesivos, Caixas, Sacolas)</option>
                        <option value="Comunicação Visual">Comunicação Visual (Banners, Lonas, Placas)</option>
                        <option value="Brindes">Brindes (Canecas, Canetas, Agendas)</option>
                        <option value="Outros">Outros Impressos Gerais</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-1">
                      <label className="block text-[10px] font-black uppercase tracking-wider text-slate-700 mb-1">Preço Base Unitário (R$) *</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0.1"
                        required
                        value={newProdPrice}
                        onChange={(e) => setNewProdPrice(e.target.value)}
                        placeholder="45.00"
                        className="w-full bg-slate-50 border border-slate-300 focus:border-slate-950 p-2.5 rounded-none outline-none font-mono text-xs text-slate-900 transition-colors"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-[10px] font-black uppercase tracking-wider text-slate-700 mb-1">URL de Imagem do Produto *</label>
                      <input
                        type="url"
                        required
                        value={newProdImage}
                        onChange={(e) => setNewProdImage(e.target.value)}
                        placeholder="https://images.unsplash.com/photo-..."
                        className="w-full bg-slate-50 border border-slate-300 focus:border-slate-950 p-2.5 rounded-none outline-none font-mono text-xs text-slate-900 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center p-3 bg-yellow-50 border border-yellow-200">
                    <div className="md:col-span-1 flex justify-center">
                      <img 
                        src={newProdImage || 'https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?auto=format&fit=crop&w=600&q=80'} 
                        alt="Preview" 
                        className="w-16 h-16 object-cover border border-slate-950 grayscale"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="md:col-span-3 text-[10px] text-yellow-900 font-mono space-y-1">
                      <div className="font-bold">INFORMAÇÃO DO DESIGNER:</div>
                      <div>Configuramos presets automáticos para a categoria <strong className="uppercase">{newProdCategory}</strong> nas próximas abas. Isso poupará esforço de digitação de formatos e papéis do zero. Você ainda pode ajustá-los livremente!</div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-700 mb-1">Descrição Comercial do Produto *</label>
                    <textarea
                      required
                      rows={3}
                      value={newProdDesc}
                      onChange={(e) => setNewProdDesc(e.target.value)}
                      placeholder="Descreva as qualidades, indicações e valor percebido do material impresso..."
                      className="w-full bg-slate-50 border border-slate-300 focus:border-slate-950 p-2.5 rounded-none outline-none font-mono text-xs text-slate-900 transition-colors"
                    />
                  </div>
                </div>
              )}

              {/* Tab 2: Formats and Papers */}
              {modalTab === 'formats_papers' && (
                <div className="space-y-6 animate-fade-in">
                  {/* Formatos Area */}
                  <div className="p-4 bg-slate-50 border border-slate-200 space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-mono font-bold text-xs text-slate-900 uppercase">Formatos Disponíveis</h4>
                      <span className="text-[9px] bg-slate-200 px-2 py-0.5 rounded-none text-slate-600 font-mono">Tamanho & Multiplicador</span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {customFormats.map((f, idx) => (
                        <div key={idx} className="flex items-center space-x-1.5 px-2 py-1 bg-white border border-slate-300 font-mono text-[10px]">
                          <span className="font-bold text-slate-800">{f.name}</span>
                          <span className="text-cyan-600 bg-cyan-50 px-1 font-black">({f.multiplier}x)</span>
                          <button
                            type="button"
                            onClick={() => removeCustomFormat(idx)}
                            className="text-red-500 hover:text-red-700 ml-1 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                      {customFormats.length === 0 && (
                        <div className="text-[10px] text-slate-400 font-mono py-1">Nenhum formato adicionado. É preciso ter ao menos 1 formato!</div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-200">
                      <input
                        type="text"
                        placeholder="Nome do Formato (Ex: A3)"
                        value={formFormatName}
                        onChange={(e) => setFormFormatName(e.target.value)}
                        className="p-2 bg-white border border-slate-300 text-xs font-mono rounded-none"
                      />
                      <input
                        type="number"
                        step="0.05"
                        placeholder="Mult. Preço (Ex: 1.5)"
                        value={formFormatMult}
                        onChange={(e) => setFormFormatMult(e.target.value)}
                        className="p-2 bg-white border border-slate-300 text-xs font-mono rounded-none"
                      />
                      <button
                        type="button"
                        onClick={addCustomFormat}
                        className="py-2 px-3 bg-slate-950 hover:bg-slate-900 text-white font-mono text-[10px] font-black uppercase tracking-wider rounded-none cursor-pointer border border-slate-950"
                      >
                        + Formato
                      </button>
                    </div>
                  </div>

                  {/* Papeis Area */}
                  <div className="p-4 bg-slate-50 border border-slate-200 space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-mono font-bold text-xs text-slate-900 uppercase">Tipos de Papel / Mídias</h4>
                      <span className="text-[9px] bg-slate-200 px-2 py-0.5 rounded-none text-slate-600 font-mono">Suporte & Textura</span>
                    </div>

                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {customPapers.map((p, idx) => (
                        <div key={idx} className="flex justify-between items-start p-2 bg-white border border-slate-300 font-mono text-[10px] gap-2">
                          <div>
                            <div className="font-bold text-slate-800">{p.name} <span className="text-cyan-600">({p.multiplier}x)</span></div>
                            <div className="text-[9px] text-slate-400 mt-0.5">{p.description}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeCustomPaper(idx)}
                            className="text-red-500 hover:text-red-700 cursor-pointer p-1"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                      {customPapers.length === 0 && (
                        <div className="text-[10px] text-slate-400 font-mono py-1">Nenhum papel adicionado. É preciso ter ao menos 1 papel!</div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-200">
                      <input
                        type="text"
                        placeholder="Tipo de Papel (Ex: Couché)"
                        value={formPaperName}
                        onChange={(e) => setFormPaperName(e.target.value)}
                        className="p-2 bg-white border border-slate-300 text-xs font-mono rounded-none sm:col-span-2"
                      />
                      <input
                        type="number"
                        step="0.05"
                        placeholder="Mult. Preço"
                        value={formPaperMult}
                        onChange={(e) => setFormPaperMult(e.target.value)}
                        className="p-2 bg-white border border-slate-300 text-xs font-mono rounded-none"
                      />
                      <button
                        type="button"
                        onClick={addCustomPaper}
                        className="py-2 px-3 bg-slate-950 hover:bg-slate-900 text-white font-mono text-[10px] font-black uppercase tracking-wider rounded-none cursor-pointer border border-slate-950"
                      >
                        + Papel
                      </button>
                      <input
                        type="text"
                        placeholder="Descrição curta do papel para o cliente (Ex: Brilhante e elegante)"
                        value={formPaperDesc}
                        onChange={(e) => setFormPaperDesc(e.target.value)}
                        className="p-2 bg-white border border-slate-300 text-xs font-mono rounded-none sm:col-span-4"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 3: Colors and Finishings */}
              {modalTab === 'colors_finishings' && (
                <div className="space-y-6 animate-fade-in">
                  {/* Cores Area */}
                  <div className="p-4 bg-slate-50 border border-slate-200 space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-mono font-bold text-xs text-slate-900 uppercase">Cores de Impressão (Frente/Verso)</h4>
                      <span className="text-[9px] bg-slate-200 px-2 py-0.5 rounded-none text-slate-600 font-mono">Canais de Cor</span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {customColors.map((c, idx) => (
                        <div key={idx} className="flex items-center space-x-1.5 px-2 py-1 bg-white border border-slate-300 font-mono text-[10px]">
                          <span className="font-bold text-slate-800">{c.name}</span>
                          <span className="text-xs bg-slate-100 text-slate-600 px-1 font-mono">{c.code}</span>
                          <span className="text-cyan-600 bg-cyan-50 px-1 font-black">({c.multiplier}x)</span>
                          <button
                            type="button"
                            onClick={() => removeCustomColor(idx)}
                            className="text-red-500 hover:text-red-700 ml-1 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                      {customColors.length === 0 && (
                        <div className="text-[10px] text-slate-400 font-mono py-1">Nenhuma cor cadastrada. Mínimo 1 requerido.</div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-200">
                      <input
                        type="text"
                        placeholder="Nome (Ex: Colorido Frente)"
                        value={formColorName}
                        onChange={(e) => setFormColorName(e.target.value)}
                        className="p-2 bg-white border border-slate-300 text-xs font-mono rounded-none sm:col-span-2"
                      />
                      <input
                        type="text"
                        placeholder="Código (Ex: 4x0)"
                        value={formColorCode}
                        onChange={(e) => setFormColorCode(e.target.value)}
                        className="p-2 bg-white border border-slate-300 text-xs font-mono rounded-none"
                      />
                      <input
                        type="number"
                        step="0.05"
                        placeholder="Mult. Preço"
                        value={formColorMult}
                        onChange={(e) => setFormColorMult(e.target.value)}
                        className="p-2 bg-white border border-slate-300 text-xs font-mono rounded-none"
                      />
                      <button
                        type="button"
                        onClick={addCustomColor}
                        className="py-2 px-3 bg-slate-950 hover:bg-slate-900 text-white font-mono text-[10px] font-black uppercase tracking-wider rounded-none cursor-pointer border border-slate-950 sm:col-span-4"
                      >
                        + Adicionar Configuração de Cor
                      </button>
                    </div>
                  </div>

                  {/* Acabamentos Area */}
                  <div className="p-4 bg-slate-50 border border-slate-200 space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-mono font-bold text-xs text-slate-900 uppercase">Processos de Acabamento</h4>
                      <span className="text-[9px] bg-slate-200 px-2 py-0.5 rounded-none text-slate-600 font-mono">Processos Adicionais Finais</span>
                    </div>

                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {customFinishings.map((f, idx) => (
                        <div key={idx} className="flex justify-between items-start p-2 bg-white border border-slate-300 font-mono text-[10px] gap-2">
                          <div>
                            <div className="font-bold text-slate-800">{f.name} <span className="text-emerald-600">(+ R$ {f.priceAdd.toFixed(2)})</span></div>
                            <div className="text-[9px] text-slate-400 mt-0.5">{f.description}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeCustomFinishing(idx)}
                            className="text-red-500 hover:text-red-700 cursor-pointer p-1"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                      {customFinishings.length === 0 && (
                        <div className="text-[10px] text-slate-400 font-mono py-1">Nenhum acabamento adicionado. Pode ficar em branco.</div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-200">
                      <input
                        type="text"
                        placeholder="Nome (Ex: Laminação Fosca)"
                        value={formFinishingName}
                        onChange={(e) => setFormFinishingName(e.target.value)}
                        className="p-2 bg-white border border-slate-300 text-xs font-mono rounded-none sm:col-span-2"
                      />
                      <input
                        type="number"
                        step="0.5"
                        placeholder="Acréscimo R$"
                        value={formFinishingPrice}
                        onChange={(e) => setFormFinishingPrice(e.target.value)}
                        className="p-2 bg-white border border-slate-300 text-xs font-mono rounded-none"
                      />
                      <button
                        type="button"
                        onClick={addCustomFinishing}
                        className="py-2 px-3 bg-slate-950 hover:bg-slate-900 text-white font-mono text-[10px] font-black uppercase tracking-wider rounded-none cursor-pointer border border-slate-950"
                      >
                        + Acab.
                      </button>
                      <input
                        type="text"
                        placeholder="Descrição para orientar o cliente..."
                        value={formFinishingDesc}
                        onChange={(e) => setFormFinishingDesc(e.target.value)}
                        className="p-2 bg-white border border-slate-300 text-xs font-mono rounded-none sm:col-span-4"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 4: Quantities & Scale Discount */}
              {modalTab === 'quantities' && (
                <div className="space-y-4 animate-fade-in">
                  <div className="p-4 bg-slate-50 border border-slate-200 space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-mono font-bold text-xs text-slate-900 uppercase">Tiragens e Descontos Escalonados</h4>
                      <span className="text-[9px] bg-slate-200 px-2 py-0.5 rounded-none text-slate-600 font-mono">Volume de Escala</span>
                    </div>

                    <p className="text-[10px] text-slate-500 font-mono leading-relaxed">
                      Defina as quantidades fixas que o cliente poderá selecionar no simulador. O <strong>Fator de Escala</strong> simula o barateamento do milheiro em altas tiragens (Ex: 1.0 = preço cheio, 0.7 = 30% desconto por unidade).
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {customQuantities.map((q, idx) => (
                        <div key={idx} className="flex justify-between items-center p-2 bg-white border border-slate-300 font-mono text-[10px]">
                          <div>
                            <div className="font-bold text-slate-800">{q.count} un</div>
                            <div className="text-[9px] text-slate-400">Fator: {q.discountFactor}x</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeCustomQty(idx)}
                            className="text-red-500 hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                      {customQuantities.length === 0 && (
                        <div className="col-span-4 text-[10px] text-slate-400 font-mono text-center py-2">Nenhuma tiragem cadastrada. Mínimo de 1 necessário.</div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-200">
                      <input
                        type="number"
                        placeholder="Quantidade (Ex: 500)"
                        value={formQtyCount}
                        onChange={(e) => setFormQtyCount(e.target.value)}
                        className="p-2 bg-white border border-slate-300 text-xs font-mono rounded-none"
                      />
                      <input
                        type="number"
                        step="0.01"
                        min="0.1"
                        max="1.0"
                        placeholder="Desconto (Ex: 0.85)"
                        value={formQtyDiscount}
                        onChange={(e) => setFormQtyDiscount(e.target.value)}
                        className="p-2 bg-white border border-slate-300 text-xs font-mono rounded-none"
                      />
                      <button
                        type="button"
                        onClick={addCustomQty}
                        className="py-2 px-3 bg-slate-950 hover:bg-slate-900 text-white font-mono text-[10px] font-black uppercase tracking-wider rounded-none cursor-pointer border border-slate-950"
                      >
                        + Tiragem
                      </button>
                    </div>
                  </div>
                </div>
              )}

            </form>

            {/* Modal Footer */}
            <div className="bg-slate-100 border-t-2 border-slate-950 p-4 flex justify-between items-center gap-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="py-2.5 px-4 bg-slate-200 hover:bg-slate-300 text-slate-800 font-mono text-[10px] font-black uppercase tracking-wider rounded-none cursor-pointer border border-slate-300 transition-colors"
              >
                Cancelar
              </button>
              
              <div className="flex items-center space-x-2">
                {modalTab !== 'basic' && (
                  <button
                    type="button"
                    onClick={() => {
                      if (modalTab === 'quantities') setModalTab('colors_finishings');
                      else if (modalTab === 'colors_finishings') setModalTab('formats_papers');
                      else if (modalTab === 'formats_papers') setModalTab('basic');
                    }}
                    className="py-2.5 px-3 bg-slate-50 hover:bg-slate-200 text-slate-700 font-mono text-[10px] font-black uppercase tracking-wider rounded-none cursor-pointer border border-slate-300 transition-colors"
                  >
                    Anterior
                  </button>
                )}

                {modalTab !== 'quantities' ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (modalTab === 'basic') setModalTab('formats_papers');
                      else if (modalTab === 'formats_papers') setModalTab('colors_finishings');
                      else if (modalTab === 'colors_finishings') setModalTab('quantities');
                    }}
                    className="py-2.5 px-4 bg-slate-950 hover:bg-slate-900 text-white font-mono text-[10px] font-black uppercase tracking-wider rounded-none cursor-pointer border border-slate-950 transition-colors"
                  >
                    Próximo
                  </button>
                ) : (
                  <button
                    onClick={handleSaveProduct}
                    className="py-2.5 px-5 bg-yellow-400 hover:bg-yellow-500 text-slate-950 font-mono text-[10px] font-black uppercase tracking-wider rounded-none cursor-pointer border border-slate-950 transition-colors shadow-none"
                  >
                    {editingProduct ? 'Salvar Alterações' : 'Finalizar Cadastro de Produto'}
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
