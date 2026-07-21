import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini Client
let aiInstance: GoogleGenAI | null = null;

function getGemini(): GoogleGenAI {
  if (!aiInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("A chave GEMINI_API_KEY não foi configurada nos Segredos do AI Studio.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

// API: Healthcheck
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Servidor da Gráfica operando normalmente." });
});

// API: Gemini AI Design Assistant
app.post("/api/gemini/assist", async (req, res) => {
  try {
    const { message, chatHistory } = req.body;
    if (!message) {
      return res.status(400).json({ error: "A mensagem é obrigatória." });
    }

    const ai = getGemini();

    const systemInstruction = `Você é o "Designer e Consultor de Impressos" do Portal da Gráfica, uma gráfica rápida e digital premium. 
Seu papel é orientar o cliente sobre qual produto escolher, materiais (gramatura de papel), formato adequado, acabamento luxuoso e sugerir copys, slogans ou textos prontos para impressão com base na solicitação dele em português.

Produtos disponíveis na nossa gráfica:
1. cartao_visita: Cartões de Visita (Formato Padrão 9x5cm, Quadrado 6x6, Mini; Papéis: Couché 300g, Couché 250g, Reciclato 240g, Kraft 300g; Cores: 4x4, 4x0, 1x1; Acabamentos: Sem, Laminação Fosca, Verniz Localizado + Laminação Fosca, Cantos Arredondados; Quantidades comuns: 100, 250, 500, 1000).
2. flyer_panfleto: Panfletos e Flyers (Formatos: A5, A6, A4, DL; Papéis: Couché 115g, Couché 150g, Sulfite 90g; Cores: 4x0, 4x4, 1x0; Acabamentos: Corte Reto, Dobra Central; Quantidades comuns: 500, 1000, 2500, 5000).
3. adesivos: Adesivos e Rótulos (Formatos: Redondo 5x5, Quadrado 5x5, Retangular 9x5, Formato Livre; Papéis: Papel Adesivo Brilho, Vinil Branco Impermeável, Vinil Transparente; Cores: 4x0; Acabamentos: Meio Corte em Cartela, Corte Individual; Quantidades comuns: 100, 250, 500, 1000).
4. banner_lona: Banners e Lonas (Formatos: 60x90cm, 100x150cm, 200x100cm, 300x200cm; Papéis: Lona Brilho 440g, Lona Fosca 440g; Cores: 4x0; Acabamentos: Bastão e Cordão, Ilhós, Apenas Refilado; Quantidades comuns: 1, 3, 5, 10).
5. caneca_porcelana: Canecas Personalizadas (Modelos: Porcelana Branca 325ml, Porcelana Alça/Interior Colorido, Caneca Mágica; Papel/Material: Cerâmica Resinada Classe AAA; Cores: Sublimação Total; Acabamentos: A granel, Com Caixa de Presente Individual Kraft; Quantidades comuns: 1, 10, 30, 50).
6. caderno_agenda: Cadernos e Agendas (Formatos: A5 15x21cm, Universitário 20x27cm; Papéis: Capa Dura + Miolo Sulfite 75g (90 fls), Capa Dura + Miolo Pólen Reciclado 80g; Cores: Capa Colorida; Acabamentos: Laminação Brilho, Soft Touch Fosco Aveludado, Elástico de Fechamento; Quantidades comuns: 1, 10, 50, 100).

Se as intenções do usuário puderem ser mapeadas para um orçamento específico destes produtos, você DEVE retornar um objeto JSON chamado "configSuggestion" preenchendo as opções apropriadas que combinem com o pedido dele. Caso contrário, não forneça o "configSuggestion" (ou envie-o como nulo). 
Sempre forneça uma explicação amigável, entusiasmada e criativa no campo "text". Dê conselhos técnicos sobre o papel (ex: couché 300g para cartões luxuosos, vinil impermeável para alimentos que vão à geladeira). Escreva também ideias de títulos/copys prontos para o negócio do cliente.

Você DEVE responder rigorosamente no formato JSON com duas chaves principais:
1. "text": Uma resposta longa em formato Markdown contendo conselhos de impressão, sugestões de design criativo e copywriting.
2. "configSuggestion": (opcional/nulo se não aplicável) um objeto com as chaves:
   - "productId": string do id do produto correspondente.
   - "format": o nome exato do formato oferecido ou o mais próximo.
   - "paper": o nome exato do papel/material oferecido.
   - "color": o nome exato da cor (ex: "4x4 - Colorido Frente e Verso" ou "4x0 - Colorido Frente (Verso Branco)").
   - "finishings": array contendo os nomes exatos de acabamento sugeridos (ex: ["Laminação Fosca (Toque Macio)"]).
   - "quantity": número sugerido (ex: 500).
   - "artworkText": texto ou copy de design sugerido para impressão (opcional).

Exemplo de retorno JSON:
{
  "text": "### Conselhos de Designer para seus Cartões... \\n\\nSugiro o papel **Couché 300g com Laminação Fosca**...",
  "configSuggestion": {
    "productId": "cartao_visita",
    "format": "Padrão (9x5 cm)",
    "paper": "Couché 300g (Firme e resistente)",
    "color": "4x4 - Colorido Frente e Verso",
    "finishings": ["Laminação Fosca (Toque Macio)"],
    "quantity": 250,
    "artworkText": "Nome: João da Silva \\nCargo: Advogado \\nTelefone: (11) 99999-9999"
  }
}`;

    // Prepare contents containing user's chat input
    const contents: any[] = [];
    if (chatHistory && Array.isArray(chatHistory)) {
      chatHistory.slice(-6).forEach((msg: any) => {
        contents.push({
          role: msg.sender === "user" ? "user" : "model",
          parts: [{ text: msg.text }],
        });
      });
    }
    contents.push({ role: "user", parts: [{ text: message }] });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: {
              type: Type.STRING,
              description: "Markdown format response advising user, copywriting, design structures.",
            },
            configSuggestion: {
              type: Type.OBJECT,
              description: "Optional structured form configuration mapping to catalog parameters",
              properties: {
                productId: { type: Type.STRING },
                format: { type: Type.STRING },
                paper: { type: Type.STRING },
                color: { type: Type.STRING },
                finishings: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                },
                quantity: { type: Type.INTEGER },
                artworkText: { type: Type.STRING }
              }
            }
          },
          required: ["text"]
        }
      }
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("Nenhum texto retornado do Gemini");
    }

    const data = JSON.parse(textOutput.trim());
    res.json(data);
  } catch (error: any) {
    console.error("Erro na API do Gemini:", error);
    res.status(500).json({
      error: error.message || "Erro desconhecido ao processar solicitação de IA",
      text: "### Desculpe! Tive um problema ao processar seu pedido.\n\nPor favor, verifique se a chave do Gemini está correta ou tente configurar o orçamento manualmente.",
    });
  }
});

// API: Gemini AI Logo Generator
app.post("/api/gemini/generate-logo", async (req, res) => {
  try {
    const { prompt, brandName, tagline } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "O prompt de conceito do logo é obrigatório." });
    }

    const ai = getGemini();

    const systemInstruction = `Você é um designer gráfico sênior especializado em criar logotipos vetoriais limpos, modernos e profissionais em formato SVG para empresas de diversos nichos.
Sua tarefa é ler a solicitação de conceito do usuário e gerar apenas o código XML de um SVG que represente o ícone gráfico/símbolo conceitual do logotipo.

Instruções cruciais de design:
1. Gere APENAS o ícone ou elemento conceitual abstrato ou figurativo. Não escreva o nome da marca ou o slogan em texto (<text>) dentro do SVG, pois o nome e slogan serão renderizados nativamente em HTML de forma dinâmica.
2. O SVG deve conter o atributo viewBox="0 0 100 100" e ser totalmente escalável e responsivo. Não inclua larguras e alturas estáticas em pixels (use width="100%" height="100%").
3. Use formas geométricas limpas e caminhos vetoriais bem formados (<path>, <circle>, <rect>, <polygon>, <g>). Utilize cores modernas que combinem com o nicho (como azuis, esmeraldas, dourados, coral, etc.), ou use a propriedade "currentColor".
4. O design deve parecer premium, moderno, equilibrado e minimalista. Evite ilustrações realistas complexas ou caminhos excessivamente detalhados que fiquem poluídos em tamanho pequeno.
5. Retorne rigorosamente o resultado em formato JSON com as seguintes chaves:
   - "svg": O código do SVG inteiro iniciando com <svg> e finalizando com </svg> (limpo, sem comentários adicionais). Ele deve usar viewBox="0 0 100 100" e ter largura/altura de 100% para ser fluido.
   - "primaryColor": Uma sugestão de cor elegante em formato hexadecimal que harmonize com a logo (ex: #0891b2, #10b981, #7c2d12, #db2777).
   - "explanation": Uma breve explicação em português do conceito do logotipo projetado.

Exemplo de retorno JSON esperado:
{
  "svg": "<svg xmlns=\\"http://www.w3.org/2000/svg\\" viewBox=\\"0 0 100 100\\" width=\\"100%\\" height=\\"100%\\"><circle cx=\\"50\\" cy=\\"50\\" r=\\"40\\" fill=\\"none\\" stroke=\\"#10b981\\" stroke-width=\\"8\\"/><path d=\\"M35 50 L45 60 L65 40\\" fill=\\"none\\" stroke=\\"#10b981\\" stroke-width=\\"8\\" stroke-linecap=\\"round\\"/></svg>",
  "primaryColor": "#10b981",
  "explanation": "Um brasão circular contemporâneo contendo um checkmark fluido, simbolizando conformidade, eficiência e crescimento sustentável."
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Gere um design de logotipo vetorial para a empresa "${brandName || 'Minha Empresa'}" (Tagline: "${tagline || 'Qualidade'}). Conceito solicitado: ${prompt}`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            svg: { type: Type.STRING },
            primaryColor: { type: Type.STRING },
            explanation: { type: Type.STRING }
          },
          required: ["svg", "primaryColor", "explanation"]
        }
      }
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("Nenhum logotipo retornado do Gemini");
    }

    const data = JSON.parse(textOutput.trim());
    res.json(data);
  } catch (error: any) {
    console.error("Erro na API de geração de logo:", error);
    res.status(500).json({ error: error.message || "Erro ao gerar logotipo com IA." });
  }
});

// Setup Vite Dev Server / Static Asset Hosting
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite dev server mounted as middleware");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Static production assets mounted");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor da Gráfica rodando em http://localhost:${PORT}`);
  });
}

setupServer().catch((err) => {
  console.error("Erro ao inicializar o servidor Express:", err);
});
