import React, { useState, useEffect } from 'react';
import { BrandIdentity } from '../types';
import { 
  Sparkles, Upload, Check, RefreshCw, Palette, Type, Info, 
  Layers, Printer, ChevronRight, CheckCircle2, ShieldCheck, HelpCircle
} from 'lucide-react';

interface IdentityEditorProps {
  brandIdentity: BrandIdentity;
  onSaveIdentity: (identity: BrandIdentity) => void;
  userProfileName: string;
}

const PRESET_COLORS = [
  { hex: '#0f172a', name: 'Charcoal Slate' },
  { hex: '#0891b2', name: 'Cyber Cyan' },
  { hex: '#10b981', name: 'Emerald Green' },
  { hex: '#7c2d12', name: 'Copper Orange' },
  { hex: '#581c87', name: 'Royal Purple' },
  { hex: '#db2777', name: 'Hot Magenta' },
  { hex: '#dc2626', name: 'Ruby Red' },
  { hex: '#d97706', name: 'Golden Amber' }
];

const PRESET_PROMPTS = [
  "Um brasão geométrico elegante para café gourmet e bistrô rústico",
  "Um ícone minimalista e futurista de tecnologia cibernética em linhas finas",
  "Uma balança estilizada e elegante combinada com uma coluna romana para advocacia",
  "Um símbolo orgânico de folha e gotas d'água para marca de cosméticos naturais",
  "Um logotipo moderno de fatia de pizza abstrata ou chama para hamburgueria gourmet",
  "Um escudo minimalista geométrico simbolizando segurança e integridade empresarial"
];

export default function IdentityEditor({
  brandIdentity,
  onSaveIdentity,
  userProfileName
}: IdentityEditorProps) {
  // Input states
  const [brandName, setBrandName] = useState(brandIdentity.brandName);
  const [tagline, setTagline] = useState(brandIdentity.tagline);
  const [logoType, setLogoType] = useState<BrandIdentity['logoType']>(brandIdentity.logoType);
  const [logoSvg, setLogoSvg] = useState(brandIdentity.logoSvg || '');
  const [logoUrl, setLogoUrl] = useState(brandIdentity.logoUrl || '');
  const [primaryColor, setPrimaryColor] = useState(brandIdentity.primaryColor);

  // AI Generator states
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [explanation, setExplanation] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Sync state if props change
  useEffect(() => {
    setBrandName(brandIdentity.brandName);
    setTagline(brandIdentity.tagline);
    setLogoType(brandIdentity.logoType);
    setLogoSvg(brandIdentity.logoSvg || '');
    setLogoUrl(brandIdentity.logoUrl || '');
    setPrimaryColor(brandIdentity.primaryColor);
  }, [brandIdentity]);

  // Handle image upload & base64 conversion
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoUrl(reader.result as string);
        setLogoType('uploaded');
        setErrorMsg('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoUrl(reader.result as string);
        setLogoType('uploaded');
        setErrorMsg('');
      };
      reader.readAsDataURL(file);
    }
  };

  // Generate Logo with AI Endpoint
  const handleGenerateAiLogo = async () => {
    if (!aiPrompt.trim()) {
      setErrorMsg('Por favor, descreva a ideia do seu logotipo primeiro.');
      return;
    }

    setIsGenerating(true);
    setErrorMsg('');
    setExplanation('');

    try {
      const response = await fetch('/api/gemini/generate-logo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: aiPrompt,
          brandName,
          tagline
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erro desconhecido na geração do logotipo.');
      }

      if (data.svg) {
        setLogoSvg(data.svg);
        setLogoType('ai_generated');
        if (data.primaryColor) {
          setPrimaryColor(data.primaryColor);
        }
        if (data.explanation) {
          setExplanation(data.explanation);
        }
      } else {
        throw new Error('O servidor de IA não retornou um SVG válido.');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Houve uma falha ao conectar com o servidor do Gemini.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveAll = () => {
    const updated: BrandIdentity = {
      brandName: brandName.trim() || 'PRINT/OS',
      tagline: tagline.trim() || 'Portal da Gráfica',
      logoType,
      logoSvg: logoType === 'ai_generated' ? logoSvg : undefined,
      logoUrl: logoType === 'uploaded' ? logoUrl : undefined,
      primaryColor
    };

    onSaveIdentity(updated);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 4000);
  };

  return (
    <div className="py-6 space-y-8 animate-fade-in" id="identity-editor-container">
      
      {/* Header Info Banner */}
      <div className="bg-slate-950 text-white p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="space-y-2 z-10 max-w-2xl">
          <span className="text-[10px] font-mono font-black text-yellow-400 uppercase tracking-widest block">Estúdio de Identidade</span>
          <h2 className="font-display font-black text-xl md:text-2xl uppercase tracking-tight">Personalize Sua Marca Corporativa</h2>
          <p className="text-xs text-slate-300 leading-relaxed font-sans">
            Altere o nome da sua marca, adicione seu próprio logotipo ou gere um vetor exclusivo desenhado sob medida pela Inteligência Artificial do Gemini. Suas alterações se propagarão por todo o portal e em simulações físicas de mockup!
          </p>
        </div>
        <div className="mt-4 md:mt-0 z-10">
          <button
            onClick={handleSaveAll}
            className="px-6 py-3 bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-xs font-black uppercase tracking-widest rounded-none border border-yellow-400 cursor-pointer transition-all flex items-center space-x-1.5 shadow-md hover:scale-105"
          >
            <Check className="h-4 w-4" />
            <span>Salvar Preferências</span>
          </button>
        </div>
        
        {/* Subtle decorative grid background */}
        <div className="absolute inset-0 bg-linear-to-tr from-slate-950 via-slate-900 to-slate-950 opacity-90 pointer-events-none" />
        <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-10 pointer-events-none flex items-center justify-center">
          <Sparkles className="h-40 w-40 text-white animate-pulse" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Controls & Generation Form (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-none border border-slate-200 p-6 md:p-8 space-y-6">
          
          <h3 className="font-display font-black text-sm uppercase tracking-wider text-slate-900 flex items-center space-x-2 border-b border-slate-100 pb-3">
            <Type className="h-4 w-4 text-cyan-500" />
            <span>Dados Fundamentais da Marca</span>
          </h3>

          {/* Text Settings */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Nome da Marca</label>
              <input
                type="text"
                className="w-full px-3 py-2.5 border border-slate-200 rounded-none focus:outline-none focus:ring-1 focus:ring-cyan-500 text-xs font-bold text-slate-800"
                placeholder="Ex: PRINT/OS"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Slogan / Subtítulo</label>
              <input
                type="text"
                className="w-full px-3 py-2.5 border border-slate-200 rounded-none focus:outline-none focus:ring-1 focus:ring-cyan-500 text-xs font-bold text-slate-800"
                placeholder="Ex: Portal da Gráfica"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
              />
            </div>
          </div>

          {/* Color Settings */}
          <div className="space-y-3 pt-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block flex items-center justify-between">
              <span>Paleta Cromática (Cor Identidade)</span>
              <span className="font-mono text-[9px] text-slate-400">{primaryColor}</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {PRESET_COLORS.map(color => (
                <button
                  key={color.hex}
                  onClick={() => setPrimaryColor(color.hex)}
                  className={`h-8 w-8 rounded-none border transition-transform relative ${
                    primaryColor.toLowerCase() === color.hex.toLowerCase() 
                      ? 'scale-110 border-slate-950 ring-2 ring-cyan-500 z-10 shadow-md' 
                      : 'border-slate-200 hover:scale-105'
                  }`}
                  style={{ backgroundColor: color.hex }}
                  title={color.name}
                >
                  {primaryColor.toLowerCase() === color.hex.toLowerCase() && (
                    <div className="absolute inset-0 flex items-center justify-center text-white bg-black/10">
                      <Check className="h-4 w-4" />
                    </div>
                  )}
                </button>
              ))}
              
              {/* Custom Input */}
              <div className="relative h-8 w-16 border border-slate-200 overflow-hidden cursor-pointer hover:border-slate-800">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="absolute inset-0 opacity-0 cursor-pointer h-full w-full"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-slate-50 text-[9px] font-black uppercase">
                  Custom
                </div>
              </div>
            </div>
          </div>

          {/* Logo Type Selector */}
          <div className="space-y-3 pt-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Escolha o Tipo de Logotipo</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setLogoType('default')}
                className={`p-3 text-[10px] font-black uppercase tracking-wider text-center border rounded-none transition-all ${
                  logoType === 'default'
                    ? 'bg-slate-950 text-white border-slate-950 shadow-inner'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-800'
                }`}
              >
                Logo Padrão
              </button>
              <button
                onClick={() => setLogoType('uploaded')}
                className={`p-3 text-[10px] font-black uppercase tracking-wider text-center border rounded-none transition-all ${
                  logoType === 'uploaded'
                    ? 'bg-slate-950 text-white border-slate-950 shadow-inner'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-800'
                }`}
              >
                Upload de Imagem
              </button>
              <button
                onClick={() => setLogoType('ai_generated')}
                className={`p-3 text-[10px] font-black uppercase tracking-wider text-center border rounded-none transition-all flex items-center justify-center space-x-1 ${
                  logoType === 'ai_generated'
                    ? 'bg-yellow-400 text-slate-950 border-yellow-400 shadow-inner'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-800'
                }`}
              >
                <Sparkles className="h-3 w-3 text-magenta-500 animate-pulse" />
                <span>Gerar com I.A.</span>
              </button>
            </div>
          </div>

          {/* Conditional Input Section: Upload Logo */}
          {logoType === 'uploaded' && (
            <div className="p-5 border border-dashed border-slate-300 bg-slate-50/50 hover:bg-slate-50 text-center relative cursor-pointer" id="image-upload-workspace">
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <div className="space-y-2 py-4">
                <div className="mx-auto h-12 w-12 bg-white border border-slate-200 flex items-center justify-center rounded-none shadow-sm text-slate-600">
                  <Upload className="h-5 w-5" />
                </div>
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800">Arraste ou Selecione o arquivo de Logo</h4>
                <p className="text-[10px] text-slate-400 font-mono">Formatos recomendados: PNG transparente, SVG ou JPG. Máximo de 2MB.</p>
              </div>

              {logoUrl && (
                <div className="mt-4 p-4 bg-white border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <img src={logoUrl} alt="Logo" className="h-10 w-10 object-contain border border-slate-100 bg-slate-50" />
                    <span className="text-[10px] font-mono text-emerald-600 font-bold uppercase tracking-wider">Logo carregada com sucesso!</span>
                  </div>
                  <button 
                    onClick={() => { setLogoUrl(''); setLogoType('default'); }}
                    className="text-red-500 hover:text-red-600 font-bold text-xs uppercase"
                  >
                    Remover
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Conditional Input Section: AI Generator */}
          {logoType === 'ai_generated' && (
            <div className="p-5 bg-slate-950 border border-slate-800 text-white space-y-4 shadow-2xl relative overflow-hidden" id="ai-generator-panel">
              <div className="flex items-center space-x-2">
                <Sparkles className="h-5 w-5 text-yellow-400 animate-pulse" />
                <h4 className="font-display font-black text-xs uppercase tracking-widest text-yellow-400">Gerador Vetorial de Logotipo por I.A.</h4>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
                Descreva detalhadamente a ideia da sua empresa. A inteligência do Gemini irá desenhar um conceito gráfico exclusivo em formato SVG, que pode ser escalado sem perder qualidade de impressão.
              </p>

              {/* Preset Prompts Grid */}
              <div className="space-y-1">
                <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block">Ideias / Sugestões rápidas de Prompt:</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-32 overflow-y-auto">
                  {PRESET_PROMPTS.map((promptText, i) => (
                    <button
                      key={i}
                      onClick={() => setAiPrompt(promptText)}
                      className="p-2 text-left text-[9.5px] bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-all rounded-none truncate font-mono"
                      title={promptText}
                    >
                      {promptText}
                    </button>
                  ))}
                </div>
              </div>

              {/* Textarea Input */}
              <div className="space-y-2 pt-2">
                <label className="text-[9px] font-mono font-black text-slate-400 uppercase tracking-widest block">Instrução Criativa para a I.A.</label>
                <textarea
                  rows={3}
                  className="w-full border border-slate-800 bg-slate-900 text-white text-xs p-3 focus:outline-none focus:ring-1 focus:ring-yellow-400 rounded-none placeholder-slate-500 font-semibold leading-relaxed"
                  placeholder="Ex: Crie um logotipo minimalista circular contendo uma montanha em linhas douradas para uma empresa de ecoturismo..."
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  disabled={isGenerating}
                />
              </div>

              {/* Generate Button / Progress Bar */}
              <div className="flex items-center justify-between gap-4 pt-2">
                <button
                  onClick={handleGenerateAiLogo}
                  disabled={isGenerating}
                  className={`px-5 py-3 text-xs font-black uppercase tracking-wider rounded-none flex items-center space-x-2 transition-all shrink-0 cursor-pointer ${
                    isGenerating 
                      ? 'bg-slate-800 text-slate-500 border border-slate-700' 
                      : 'bg-yellow-400 hover:bg-yellow-300 text-slate-950 border border-yellow-400'
                  }`}
                >
                  {isGenerating ? (
                    <RefreshCw className="h-4 w-4 animate-spin text-slate-500" />
                  ) : (
                    <Sparkles className="h-4 w-4 text-magenta-600" />
                  )}
                  <span>{isGenerating ? 'Desenhando Logo...' : 'Gerar Logotipo Exclusivo'}</span>
                </button>

                {isGenerating && (
                  <div className="flex-1 space-y-1">
                    <div className="h-1 w-full bg-slate-900 overflow-hidden relative">
                      <div className="absolute top-0 bottom-0 left-0 bg-yellow-400 w-1/2 animate-shimmer" style={{ animation: 'shimmer 1.5s infinite linear' }} />
                    </div>
                    <span className="text-[8px] font-mono text-slate-400 uppercase tracking-widest block text-right">O Gemini está escrevendo o vetor SVG...</span>
                  </div>
                )}
              </div>

              {/* Error Alert inside panel */}
              {errorMsg && (
                <div className="bg-red-950/50 border border-red-900 p-3 text-[11px] text-red-300 font-mono uppercase tracking-wider mt-2">
                  ERRO: {errorMsg}
                </div>
              )}

              {/* Concept explanation output on success */}
              {explanation && !isGenerating && (
                <div className="bg-slate-900 border-l-2 border-emerald-500 p-4 space-y-1.5 mt-4 animate-fade-in">
                  <h5 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Conceito Criativo da I.A.</h5>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">{explanation}</p>
                </div>
              )}
            </div>
          )}

          {/* Quick Informational Notice on Design Autonomy */}
          <div className="bg-slate-50 border border-slate-200 p-4 flex items-start space-x-3">
            <Info className="h-4 w-4 text-cyan-600 shrink-0 mt-0.5" />
            <div className="text-[10.5px] font-mono text-slate-500 uppercase leading-relaxed">
              <strong className="text-slate-800">Autonomia Total:</strong> O logotipo gerado ou carregado nesta seção é armazenado localmente e se torna o emblema corporativo oficial da sua conta. Você verá este logotipo no cabeçalho do portal, nos orçamentos gerados, e em cada mockup interativo!
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Real-time Branding Previews & Mockups (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="space-y-1 bg-white border border-slate-200 p-4 rounded-none">
            <span className="text-[10px] font-mono font-black text-slate-400 uppercase tracking-widest block">Branding Sandbox</span>
            <h3 className="font-display font-black text-xs uppercase tracking-wider text-slate-900">Prévia Real de Aplicação</h3>
          </div>

          {/* 1. NATIVE LOGO EMBLEM PREVIEW CANVAS */}
          <div className="bg-slate-900 border border-slate-800 rounded-none p-8 flex flex-col items-center justify-center min-h-[160px] relative overflow-hidden shadow-inner">
            <span className="absolute top-3 left-3 text-[8px] font-mono text-slate-500 uppercase tracking-widest">Amostra do Emblema</span>
            
            <div className="h-20 w-20 flex items-center justify-center">
              {logoType === 'default' ? (
                <div className="w-16 h-16 flex flex-wrap shrink-0">
                  <div className="w-8 h-8 bg-cyan-400"></div>
                  <div className="w-8 h-8 bg-magenta-500"></div>
                  <div className="w-8 h-8 bg-yellow-400"></div>
                  <div className="w-8 h-8 bg-slate-950 border border-white/10"></div>
                </div>
              ) : logoType === 'ai_generated' && logoSvg ? (
                <div 
                  className="w-20 h-20 text-white flex items-center justify-center p-2 bg-white/5 border border-white/10"
                  style={{ color: primaryColor }}
                  dangerouslySetInnerHTML={{ __html: logoSvg }}
                />
              ) : logoUrl ? (
                <div className="w-20 h-20 flex items-center justify-center p-2 bg-white/5 border border-white/10 overflow-hidden">
                  <img src={logoUrl} alt="Logo" className="max-w-full max-h-full object-contain" />
                </div>
              ) : (
                <span className="text-slate-500 font-mono text-xs">Sem Imagem</span>
              )}
            </div>

            <div className="mt-4 text-center">
              <h4 className="font-display font-black text-sm text-white uppercase tracking-wider">{brandName}</h4>
              <p className="text-[10px] font-mono text-slate-400 uppercase mt-0.5 tracking-widest">{tagline}</p>
            </div>
          </div>

          {/* 2. BUSINESS CARD MOCKUP (Mockup Cartão de Visita) */}
          <div className="bg-white border border-slate-200 rounded-none overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 flex justify-between items-center text-[10px] font-black uppercase text-slate-600">
              <span>Mockup: Cartão de Visita Premium</span>
              <Printer className="h-3.5 w-3.5 text-slate-400" />
            </div>
            
            <div className="p-6 bg-slate-100 flex items-center justify-center">
              {/* Card Canvas */}
              <div 
                className="w-72 h-44 p-6 shadow-xl relative flex flex-col justify-between overflow-hidden border border-slate-200"
                style={{ backgroundColor: primaryColor }}
              >
                {/* Header elements */}
                <div className="flex justify-between items-start">
                  <div className="h-8 w-8 flex items-center justify-center bg-white/10 p-1.5 border border-white/15 text-white">
                    {logoType === 'default' ? (
                      <div className="w-full h-full flex flex-wrap shrink-0">
                        <div className="w-1/2 h-1/2 bg-cyan-400"></div>
                        <div className="w-1/2 h-1/2 bg-magenta-500"></div>
                        <div className="w-1/2 h-1/2 bg-yellow-400"></div>
                        <div className="w-1/2 h-1/2 bg-slate-900"></div>
                      </div>
                    ) : logoType === 'ai_generated' && logoSvg ? (
                      <div className="w-full h-full text-white" dangerouslySetInnerHTML={{ __html: logoSvg }} />
                    ) : logoUrl ? (
                      <img src={logoUrl} alt="Logo" className="max-w-full max-h-full object-contain" />
                    ) : (
                      <div className="w-full h-full bg-white/20" />
                    )}
                  </div>

                  <span className="text-[7px] font-mono text-white/50 uppercase tracking-widest">
                    CARTÃO DE VISITA
                  </span>
                </div>

                {/* Main branding typography */}
                <div className="my-1 text-white">
                  <h4 className="font-display font-black text-sm uppercase tracking-wider">{brandName}</h4>
                  <p className="text-[7.5px] font-mono text-white/70 uppercase tracking-widest mt-0.5">{tagline}</p>
                </div>

                {/* Client profile bottom bar */}
                <div className="border-t border-white/10 pt-2 flex justify-between items-end text-[7px] font-mono text-white/55">
                  <div className="space-y-0.5">
                    <span className="block font-bold text-white uppercase">{userProfileName}</span>
                    <span className="block">Diretor Corporativo</span>
                  </div>
                  <div className="text-right space-y-0.5">
                    <span className="block">contato@{brandName.toLowerCase().replace(/\s/g, '') || 'minhaempresa'}.com</span>
                    <span className="block">+55 (11) 98888-7777</span>
                  </div>
                </div>

                {/* Gloss diagonal overlay */}
                <div className="absolute inset-0 bg-linear-to-tr from-white/0 via-white/5 to-white/0 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* 3. STICKER MOCKUP (Mockup Adesivo) */}
          <div className="bg-white border border-slate-200 rounded-none overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 flex justify-between items-center text-[10px] font-black uppercase text-slate-600">
              <span>Mockup: Rótulo / Adesivo Redondo</span>
              <Layers className="h-3.5 w-3.5 text-slate-400" />
            </div>

            <div className="p-6 bg-slate-100 flex items-center justify-center">
              {/* Sticker circle container */}
              <div 
                className="h-36 w-36 rounded-full shadow-2xl flex flex-col items-center justify-center p-4 border border-slate-200 text-center relative transition-transform hover:rotate-6 duration-500"
                style={{ backgroundColor: primaryColor }}
              >
                <div className="h-10 w-10 flex items-center justify-center bg-white rounded-full p-2 shadow-inner text-slate-950">
                  {logoType === 'default' ? (
                    <div className="w-full h-full flex flex-wrap shrink-0">
                      <div className="w-1/2 h-1/2 bg-cyan-400"></div>
                      <div className="w-1/2 h-1/2 bg-magenta-500"></div>
                      <div className="w-1/2 h-1/2 bg-yellow-400"></div>
                      <div className="w-1/2 h-1/2 bg-slate-900"></div>
                    </div>
                  ) : logoType === 'ai_generated' && logoSvg ? (
                    <div className="w-full h-full text-slate-900" dangerouslySetInnerHTML={{ __html: logoSvg }} />
                  ) : logoUrl ? (
                    <img src={logoUrl} alt="Logo" className="max-w-full max-h-full object-contain" />
                  ) : (
                    <div className="w-full h-full bg-slate-200 rounded-full" />
                  )}
                </div>

                <h5 className="font-display font-black text-[9px] uppercase tracking-wider text-white mt-2 max-w-[100px] truncate">{brandName}</h5>
                <p className="text-[6.5px] font-mono text-white/70 uppercase tracking-widest max-w-[100px] truncate">{tagline}</p>

                {/* Circular dotted stroke decoration */}
                <div className="absolute inset-2 rounded-full border border-dashed border-white/20 pointer-events-none" />
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Floating Action Success Alert */}
      {saveSuccess && (
        <div className="fixed bottom-6 right-6 p-4 bg-slate-900 border-l-4 border-emerald-500 shadow-2xl text-white flex items-center space-x-3 z-50 animate-fade-in font-mono text-xs uppercase">
          <CheckCircle2 className="h-5 w-5 text-emerald-400" />
          <div>
            <p className="font-bold text-emerald-400">Identidade Atualizada!</p>
            <p className="text-[10px] text-slate-300 mt-0.5">O nome da marca e a logo foram salvos e integrados globalmente.</p>
          </div>
        </div>
      )}

    </div>
  );
}
