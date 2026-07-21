import { Product } from '../types';

export const productsData: Product[] = [
  {
    id: 'cartao_visita',
    name: 'Cartões de Visita',
    category: 'Papelaria Corporal',
    description: 'A primeira impressão é a que fica. Cartões de alta qualidade com opções sofisticadas de acabamento para networking profissional.',
    image: 'https://images.unsplash.com/photo-1589118949245-7d40cb06aa53?auto=format&fit=crop&w=600&q=80',
    basePrice: 45.0,
    options: {
      formats: [
        { name: 'Padrão (9x5 cm)', multiplier: 1.0 },
        { name: 'Quadrado (6x6 cm)', multiplier: 1.2 },
        { name: 'Mini (8.5x4.5 cm)', multiplier: 0.95 }
      ],
      papers: [
        { name: 'Couché 300g (Firme e resistente)', multiplier: 1.0, description: 'Papel encorpado ideal para cartões profissionais.' },
        { name: 'Couché 250g (Mais leve)', multiplier: 0.85, description: 'Papel clássico levemente brilhante.' },
        { name: 'Reciclato 240g (Ecológico)', multiplier: 1.15, description: 'Papel 100% reciclado, textura rústica e elegante.' },
        { name: 'Kraft 300g (Rústico Premium)', multiplier: 1.2, description: 'Papel pardo de alta gramatura com aspecto artesanal.' }
      ],
      colors: [
        { name: '4x4 - Colorido Frente e Verso', multiplier: 1.3, code: '4x4' },
        { name: '4x0 - Colorido Frente (Verso Branco)', multiplier: 1.0, code: '4x0' },
        { name: '1x1 - Preto e Branco Frente e Verso', multiplier: 0.8, code: '1x1' }
      ],
      finishings: [
        { name: 'Sem Acabamento (Básico)', priceAdd: 0, description: 'Apenas corte reto.' },
        { name: 'Laminação Fosca (Toque Macio)', priceAdd: 15.0, description: 'Camada plástica protetora fosca que dá elegância.' },
        { name: 'Verniz Localizado + Laminação Fosca', priceAdd: 35.0, description: 'Brilho incrível apenas em partes selecionadas da arte.' },
        { name: 'Cantos Arredondados', priceAdd: 12.0, description: 'Corte especial redondo nos quatro cantos.' }
      ],
      quantities: [
        { count: 1000, discountFactor: 1.0 },
        { count: 2000, discountFactor: 0.85 },
        { count: 5000, discountFactor: 0.72 },
        { count: 10000, discountFactor: 0.60 }
      ]
    }
  },
  {
    id: 'flyer_panfleto',
    name: 'Panfletos e Flyers',
    category: 'Divulgação',
    description: 'Divulgue sua marca, evento ou promoção em massa com panfletos coloridos de alta fidelidade de cor.',
    image: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=600&q=80',
    basePrice: 85.0,
    options: {
      formats: [
        { name: 'A5 (14x20 cm)', multiplier: 1.0 },
        { name: 'A6 (10x14 cm)', multiplier: 0.7 },
        { name: 'A4 (20x29 cm)', multiplier: 1.8 },
        { name: 'DL (10x21 cm - Altinho)', multiplier: 0.85 }
      ],
      papers: [
        { name: 'Couché Brilho 115g (Tradicional Leve)', multiplier: 1.0, description: 'O papel mais usado para panfletagem de rua.' },
        { name: 'Couché Brilho 150g (Encorpado e Resistente)', multiplier: 1.25, description: 'Mais espessura e qualidade percebida.' },
        { name: 'Sulfite 90g (Sulfite Comum)', multiplier: 0.8, description: 'Papel comum sem brilho, ótimo para informativos.' }
      ],
      colors: [
        { name: '4x0 - Colorido Apenas Frente', multiplier: 1.0, code: '4x0' },
        { name: '4x4 - Colorido Frente e Verso', multiplier: 1.4, code: '4x4' },
        { name: '1x0 - Preto e Branco Frente', multiplier: 0.6, code: '1x0' }
      ],
      finishings: [
        { name: 'Corte Reto Standard', priceAdd: 0, description: 'Corte comum reto.' },
        { name: 'Dobra Central (Vinco de dobra)', priceAdd: 20.0, description: 'Enviado com o vinco central para dobrar ao meio.' }
      ],
      quantities: [
        { count: 500, discountFactor: 1.0 },
        { count: 1000, discountFactor: 0.8 },
        { count: 2500, discountFactor: 0.65 },
        { count: 5000, discountFactor: 0.5 }
      ]
    }
  },
  {
    id: 'adesivos',
    name: 'Adesivos e Rótulos',
    category: 'Embalagem',
    description: 'Personalize suas embalagens, sacolas e brindes com adesivos redondos, quadrados ou com corte especial sob medida.',
    image: 'https://images.unsplash.com/photo-1572375995301-3b08e27c53f4?auto=format&fit=crop&w=600&q=80',
    basePrice: 55.0,
    options: {
      formats: [
        { name: 'Redondo (5x5 cm)', multiplier: 1.0 },
        { name: 'Quadrado (5x5 cm)', multiplier: 0.9 },
        { name: 'Retangular (9x5 cm)', multiplier: 1.1 },
        { name: 'Formato Livre / Especial', multiplier: 1.35 }
      ],
      papers: [
        { name: 'Papel Adesivo Brilho (Econômico)', multiplier: 1.0, description: 'Adesivo de papel com alto brilho, ideal para uso interno e caixas.' },
        { name: 'Vinil Branco (Impermeável e Resistente)', multiplier: 1.5, description: 'Adesivo plastificado super resistente, pode molhar e ir ao freezer.' },
        { name: 'Vinil Transparente (Fundo Invisível)', multiplier: 1.7, description: 'Perfeito para colar em vidros e embalagens onde se vê o conteúdo.' }
      ],
      colors: [
        { name: '4x0 - Colorido Frente', multiplier: 1.0, code: '4x0' }
      ],
      finishings: [
        { name: 'Meio Corte em Cartela', priceAdd: 0, description: 'Vários adesivos na mesma folha prontos para destacar.' },
        { name: 'Corte Individual (Unidade)', priceAdd: 15.0, description: 'Adesivos cortados um a um individualmente para distribuir.' }
      ],
      quantities: [
        { count: 100, discountFactor: 1.0 },
        { count: 250, discountFactor: 0.85 },
        { count: 500, discountFactor: 0.75 },
        { count: 1000, discountFactor: 0.6 }
      ]
    }
  },
  {
    id: 'banner_lona',
    name: 'Banners e Lonas',
    category: 'Comunicação Visual',
    description: 'Destaque-se em feiras, fachadas, eventos corporativos ou comemorações com lonas de altíssima durabilidade externa.',
    image: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=600&q=80',
    basePrice: 70.0,
    options: {
      formats: [
        { name: 'Básico (60x90 cm)', multiplier: 1.0 },
        { name: 'Grande (100x150 cm)', multiplier: 1.8 },
        { name: 'Fachada Lona (200x100 cm)', multiplier: 2.4 },
        { name: 'Gigante (300x200 cm)', multiplier: 4.5 }
      ],
      papers: [
        { name: 'Lona Brilho 440g (Reforçada)', multiplier: 1.0, description: 'Lona clássica de alta durabilidade externa com brilho reflexivo.' },
        { name: 'Lona Fosca 440g (Anti-Reflexo)', multiplier: 1.15, description: 'Excelente para fundos de foto, palcos e gravações sem reflexo.' }
      ],
      colors: [
        { name: '4x0 - Colorido Alta Resolução', multiplier: 1.0, code: '4x0' }
      ],
      finishings: [
        { name: 'Bastão e Cordão (Pronto p/ Pendurar)', priceAdd: 10.0, description: 'Acabamento superior com madeira e cordinha na parte de cima.' },
        { name: 'Ilhós em toda volta (Anéis de Metal)', priceAdd: 15.0, description: 'Anéis metálicos ao redor de toda lona para amarrar/esticar.' },
        { name: 'Apenas Refilado (Corte rente)', priceAdd: 0, description: 'Sem ilhós ou bastão, apenas a lona esticada.' }
      ],
      quantities: [
        { count: 1, discountFactor: 1.0 },
        { count: 3, discountFactor: 0.9 },
        { count: 5, discountFactor: 0.82 },
        { count: 10, discountFactor: 0.75 }
      ]
    }
  },
  {
    id: 'caneca_porcelana',
    name: 'Canecas Personalizadas',
    category: 'Brindes',
    description: 'Canecas de porcelana de alta qualidade para presentear clientes, colaboradores ou criar presentes únicos de aniversário.',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80',
    basePrice: 35.0,
    options: {
      formats: [
        { name: 'Porcelana Branca 325ml', multiplier: 1.0 },
        { name: 'Porcelana Alça e Interior Colorido', multiplier: 1.25 },
        { name: 'Caneca Mágica (Revela com Calor)', multiplier: 1.6 }
      ],
      papers: [
        { name: 'Cerâmica Resinada Classe AAA', multiplier: 1.0, description: 'Porcelana importada com alto brilho e definição.' }
      ],
      colors: [
        { name: 'Sublimação Total Colorida', multiplier: 1.0, code: '4x0' }
      ],
      finishings: [
        { name: 'Sem Embalagem Individual (A granel)', priceAdd: 0, description: 'Entregues embaladas em plástico bolha protetor.' },
        { name: 'Com Caixa de Presente Individual Kraft', priceAdd: 5.0, description: 'Cada caneca vem em sua caixinha individual de kraft rústica.' }
      ],
      quantities: [
        { count: 1, discountFactor: 1.0 },
        { count: 10, discountFactor: 0.85 },
        { count: 30, discountFactor: 0.75 },
        { count: 50, discountFactor: 0.68 }
      ]
    }
  },
  {
    id: 'caderno_agenda',
    name: 'Cadernos e Agendas',
    category: 'Papelaria Corporal',
    description: 'Cadernos e diários com capa dura personalizada e laminação nobre. Excelente para brindes corporativos e uso diário institucional.',
    image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=600&q=80',
    basePrice: 60.0,
    options: {
      formats: [
        { name: 'Caderno A5 (15x21 cm)', multiplier: 1.0 },
        { name: 'Caderno Universitário (20x27 cm)', multiplier: 1.45 }
      ],
      papers: [
        { name: 'Capa Dura + Miolo Sulfite 75g (90 fls)', multiplier: 1.0, description: 'Folhas pautadas tradicionais com encadernação Wire-O de metal.' },
        { name: 'Capa Dura + Miolo Pólen Reciclado 80g', multiplier: 1.25, description: 'Papel amarelado de tom nobre, muito suave para leitura e escrita.' }
      ],
      colors: [
        { name: 'Capa Colorida Frente e Verso (Interior Branco)', multiplier: 1.0, code: '4x0' }
      ],
      finishings: [
        { name: 'Laminação Brilho (Capa)', priceAdd: 0, description: 'Brilho clássico protetor.' },
        { name: 'Laminação Soft Touch (Fosco Aveludado)', priceAdd: 10.0, description: 'Textura aveludada premium e ultra elegante de alta qualidade.' },
        { name: 'Elástico de Fechamento Colorido', priceAdd: 6.0, description: 'Elástico resistente combinando com a capa para manter fechado.' }
      ],
      quantities: [
        { count: 1, discountFactor: 1.0 },
        { count: 10, discountFactor: 0.82 },
        { count: 50, discountFactor: 0.68 },
        { count: 100, discountFactor: 0.55 }
      ]
    }
  }
];
