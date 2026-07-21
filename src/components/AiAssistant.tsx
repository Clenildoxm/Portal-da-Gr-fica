import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, Trash2, ShieldAlert, Cpu, ArrowRight, Printer, AlertTriangle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { ChatMessage } from '../types';

interface AiAssistantProps {
  chatHistory: ChatMessage[];
  setChatHistory: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  onApplySuggestion: (suggestion: any) => void;
}

export default function AiAssistant({
  chatHistory,
  setChatHistory,
  onApplySuggestion
}: AiAssistantProps) {
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [loadingStep, setLoadingStep] = useState(0);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Conversational reassurance loading messages
  const loadingSteps = [
    "Analisando seu segmento de negócio...",
    "Buscando as melhores gramaturas de papel...",
    "Calculando as dimensões ótimas de corte...",
    "Formatando as sugestões de copywriting...",
    "Estruturando os parâmetros do orçamento..."
  ];

  // Rotate loading steps while waiting
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStep(prev => (prev + 1) % loadingSteps.length);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [loading]);

  // Scroll to bottom on history change
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, loading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg = inputText;
    setInputText('');
    setErrorMessage('');
    
    // Add user message to state
    const newHistory: ChatMessage[] = [
      ...chatHistory,
      {
        sender: 'user',
        text: userMsg,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      }
    ];
    setChatHistory(newHistory);
    setLoading(true);
    setLoadingStep(0);

    try {
      const response = await fetch('/api/gemini/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg,
          chatHistory: newHistory
        })
      });

      if (!response.ok) {
        throw new Error("Não foi possível conectar ao servidor de I.A.");
      }

      const data = await response.json();

      setChatHistory(prev => [
        ...prev,
        {
          sender: 'assistant',
          text: data.text || "Sem resposta.",
          timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
          configSuggestion: data.configSuggestion || undefined
        }
      ]);
    } catch (error: any) {
      console.error(error);
      setErrorMessage(error.message || "Erro de conexão ao servidor de Inteligência Artificial.");
      setChatHistory(prev => [
        ...prev,
        {
          sender: 'assistant',
          text: "### Ocorreu um Erro de Conexão\n\nPor favor, certifique-se de que a variável de ambiente `GEMINI_API_KEY` esteja devidamente configurada nos Segredos do AI Studio.",
          timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = () => {
    setChatHistory([
      {
        sender: 'assistant',
        text: "Olá! Sou seu **Consultor de Design e Impressos do Portal da Gráfica**, movido por Inteligência Artificial (Gemini).\n\nMe conte: o que você precisa produzir hoje? \n\n*Exemplos:* \n- \"Preciso de cartões de visita premium para um escritório de advocacia nas cores dourado e preto.\"\n- \"Vou lançar uma hamburgueria, que tipo de panfleto e adesivos você sugere para embalagem?\"\n- \"Quero produzir banners e lonas para a fachada da minha loja de roupas com ilhós.\"",
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    setErrorMessage('');
  };

  return (
    <div className="py-6 flex flex-col h-[calc(100vh-140px)] max-w-4xl mx-auto space-y-4">
      
      {/* Assistant Header Panel */}
      <div className="bg-linear-to-r from-purple-900 to-indigo-900 rounded-2xl p-4 text-white flex items-center justify-between shadow-md">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-white/10 rounded-xl text-yellow-300">
            <Sparkles className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <h2 className="font-display font-bold text-sm">Consultor Técnico de Impressos I.A.</h2>
            <p className="text-[10px] text-purple-200">Recomendações técnicas de papel, dimensões, slogans e cálculo inteligente</p>
          </div>
        </div>
        
        <button
          onClick={handleClearHistory}
          className="p-2 text-purple-200 hover:text-white rounded-lg hover:bg-white/10 transition-colors text-xs flex items-center space-x-1"
          title="Limpar Conversa"
        >
          <Trash2 className="h-4 w-4" />
          <span className="hidden sm:inline">Limpar Chat</span>
        </button>
      </div>

      {/* Messages Thread box */}
      <div className="flex-1 bg-white border border-gray-100 rounded-2xl p-4 sm:p-6 overflow-y-auto space-y-6 shadow-xs flex flex-col">
        {chatHistory.map((msg, idx) => (
          <div
            key={idx}
            className={`flex flex-col space-y-1.5 max-w-[85%] ${
              msg.sender === 'user' ? 'self-end items-end' : 'self-start items-start'
            }`}
          >
            {/* Bubble Metadata */}
            <div className="flex items-center space-x-1.5 text-[10px] text-gray-400 font-mono">
              <span>{msg.sender === 'user' ? 'Cliente' : 'Especialista Gemini'}</span>
              <span>•</span>
              <span>{msg.timestamp}</span>
            </div>

            {/* Bubble Text Body */}
            <div
              className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-brand-600 text-white rounded-tr-none'
                  : 'bg-gray-50 text-gray-800 rounded-tl-none border border-gray-100'
              }`}
            >
              {msg.sender === 'assistant' ? (
                <div className="markdown-body">
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
              ) : (
                <p className="whitespace-pre-wrap">{msg.text}</p>
              )}
            </div>

            {/* Special Suggestion Config Panel attachment */}
            {msg.sender === 'assistant' && msg.configSuggestion && (
              <div className="w-full bg-linear-to-tr from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-4 mt-2 space-y-3 shadow-xs">
                <div className="flex items-center space-x-2 text-amber-800">
                  <Cpu className="h-4 w-4 text-amber-600 animate-spin-slow" />
                  <span className="font-display font-bold text-xs">Especificações Técnicas Geradas por I.A.</span>
                </div>
                
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px] text-amber-900 font-mono">
                  <div>
                    <span className="text-amber-500 font-sans font-bold">Produto:</span> {msg.configSuggestion.productId === 'cartao_visita' ? 'Cartões de Visita' : msg.configSuggestion.productId === 'flyer_panfleto' ? 'Panfletos e Flyers' : msg.configSuggestion.productId === 'adesivos' ? 'Adesivos' : msg.configSuggestion.productId === 'banner_lona' ? 'Banners e Lonas' : msg.configSuggestion.productId === 'caneca_porcelana' ? 'Canecas' : 'Cadernos'}
                  </div>
                  <div>
                    <span className="text-amber-500 font-sans font-bold">Formato:</span> {msg.configSuggestion.format}
                  </div>
                  <div>
                    <span className="text-amber-500 font-sans font-bold">Gramatura:</span> {msg.configSuggestion.paper}
                  </div>
                  <div>
                    <span className="text-amber-500 font-sans font-bold">Tiragem:</span> {msg.configSuggestion.quantity} un
                  </div>
                </div>

                {msg.configSuggestion.artworkText && (
                  <div className="text-[10px] bg-white border border-amber-100 rounded-lg p-2 font-mono text-gray-600 mt-1">
                    <span className="text-amber-600 font-bold font-sans block mb-1">Copywriting sugerido:</span>
                    {msg.configSuggestion.artworkText}
                  </div>
                )}

                <button
                  onClick={() => onApplySuggestion(msg.configSuggestion)}
                  className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition-all flex items-center justify-center space-x-1 cursor-pointer"
                >
                  <span>Preencher Calculadora com estes Dados</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        ))}

        {/* Loading Spinner with reassuring texts */}
        {loading && (
          <div className="flex items-start space-x-3 max-w-[85%] self-start items-start animate-pulse">
            <div className="p-2 bg-gray-100 rounded-xl text-gray-400">
              <Printer className="h-4 w-4 animate-spin" />
            </div>
            <div className="space-y-1.5">
              <span className="text-[10px] text-gray-400 font-mono">Gemini está pensando...</span>
              <div className="bg-gray-50 border border-gray-100 p-4 rounded-2xl rounded-tl-none">
                <span className="text-xs font-medium text-gray-500 italic block">
                  {loadingSteps[loadingStep]}
                </span>
                <div className="mt-2.5 flex space-x-1">
                  <div className="h-1.5 w-1.5 bg-brand-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="h-1.5 w-1.5 bg-brand-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="h-1.5 w-1.5 bg-brand-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs flex items-center space-x-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input box form */}
      <form onSubmit={handleSendMessage} className="flex space-x-2">
        <input
          type="text"
          disabled={loading}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Descreva o que deseja produzir ou peça ajuda técnica..."
          className="flex-1 bg-white border border-gray-200 rounded-2xl px-4 py-3 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-gray-800 shadow-xs"
        />
        <button
          type="submit"
          disabled={loading || !inputText.trim()}
          className="p-3.5 bg-brand-600 hover:bg-brand-700 disabled:bg-gray-200 text-white rounded-2xl transition-all shadow-md shadow-brand-500/10 cursor-pointer"
        >
          <Send className="h-4 w-4 sm:h-5 w-5" />
        </button>
      </form>
    </div>
  );
}
