import { Order } from '../types';
import { 
  FileText, CheckCircle2, Clock, Truck, 
  MapPin, CreditCard, Sparkles, Copy, Printer, Eye 
} from 'lucide-react';
import React, { useState } from 'react';
import ArtViewerModal from './ArtViewerModal';

interface OrderTrackerProps {
  orders: Order[];
  onPayOrder: (orderId: string) => void;
  onUpdateOrder: (updatedOrder: Order) => void;
  adminMultiplier: number;
}

export default function OrderTracker({ orders, onPayOrder, onUpdateOrder, adminMultiplier }: OrderTrackerProps) {
  const [showPixKeyId, setShowPixKeyId] = useState<string | null>(null);
  const [selectedOrderForArt, setSelectedOrderForArt] = useState<Order | null>(null);

  const getStatusDetails = (status: Order['status']) => {
    switch (status) {
      case 'pending_payment':
        return { label: 'Aguardando Pagamento', color: 'bg-amber-50 text-amber-700 border-amber-200', step: 1 };
      case 'preparing_artwork':
        return { label: 'Análise de Arte', color: 'bg-blue-50 text-blue-700 border-blue-200', step: 2 };
      case 'in_production':
        return { label: 'Em Produção', color: 'bg-purple-50 text-purple-700 border-purple-200', step: 3 };
      case 'ready_for_pickup':
        return { label: 'Pronto p/ Retirada', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', step: 4 };
      case 'shipped':
        return { label: 'Despachado / Enviado', color: 'bg-indigo-50 text-indigo-700 border-indigo-200', step: 4 };
      case 'completed':
        return { label: 'Pedido Entregue', color: 'bg-gray-100 text-gray-700 border-gray-200', step: 5 };
    }
  };

  const getPaymentDetails = (method: Order['paymentMethod']) => {
    switch (method) {
      case 'pix':
        return { label: 'PIX Instantâneo', icon: Sparkles };
      case 'credit_card':
        return { label: 'Cartão de Crédito', icon: CreditCard };
    }
  };

  if (orders.length === 0) {
    return (
      <div className="py-12 text-center bg-white border border-slate-200 p-8 max-w-lg mx-auto mt-6 rounded-none">
        <div className="mx-auto h-12 w-12 bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 rounded-none">
          <FileText className="h-6 w-6" />
        </div>
        <h3 className="font-display font-black text-sm uppercase tracking-wider text-slate-900 mt-4">Nenhum Pedido Registrado</h3>
        <p className="text-xs text-slate-500 font-mono mt-1 leading-relaxed">
          Você ainda não fechou nenhum orçamento ou pedido. Adicione itens do catálogo e simule o fechamento de compra.
        </p>
      </div>
    );
  }

  return (
    <div className="py-6 space-y-6">
      <div>
        <h2 className="font-display font-black text-xl md:text-2xl text-slate-900 uppercase tracking-wider">Meus Pedidos & Orçamentos</h2>
        <p className="text-xs text-slate-500 font-mono mt-1">Acompanhe o andamento de produção de seus impressos em tempo real.</p>
      </div>

      <div className="space-y-6">
        {orders.map(order => {
          const statusObj = getStatusDetails(order.status);
          const payObj = getPaymentDetails(order.paymentMethod);
          const isPaid = order.paymentStatus === 'paid';

          return (
            <div 
              key={order.id} 
              className="bg-white border border-slate-200 rounded-none shadow-none overflow-hidden"
              id={`order-card-${order.id}`}
            >
              {/* Header Box */}
              <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-[9px] font-mono font-black text-slate-400 uppercase tracking-widest block">Código do Pedido</span>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs font-black text-slate-900">#{order.id}</span>
                    <span className="text-slate-300">•</span>
                    <span className="text-xs text-slate-500 font-mono">{new Date(order.createdAt).toLocaleDateString('pt-BR')}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2.5">
                  <span className={`px-3 py-1 rounded-none text-[10px] font-black uppercase tracking-wider border ${statusObj.color}`}>
                    {statusObj.label}
                  </span>
                  <span className={`px-2.5 py-1 rounded-none text-[9px] font-black uppercase tracking-widest ${
                    isPaid ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-red-100 text-red-800 border border-red-200'
                  }`}>
                    {isPaid ? 'PAGO' : 'PAGAMENTO PENDENTE'}
                  </span>
                </div>
              </div>

              {/* Items Detail */}
              <div className="p-6 space-y-6">
                <div className="space-y-4">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 py-3 border-b border-slate-100 last:border-b-0">
                      <div className="space-y-1">
                        <h4 className="font-display font-black text-xs uppercase tracking-wider text-slate-900 flex items-center space-x-1.5">
                          <Printer className="h-4 w-4 text-cyan-500 shrink-0" />
                          <span>{item.productName}</span>
                        </h4>
                        <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-xs text-slate-500 uppercase font-mono">
                          <span><strong className="text-slate-700 font-sans">Formato:</strong> {item.format}</span>
                          <span>•</span>
                          <span><strong className="text-slate-700 font-sans">Gramatura:</strong> {item.paper}</span>
                          <span>•</span>
                          <span><strong className="text-slate-700 font-sans">Cores:</strong> {item.color}</span>
                        </div>
                        {item.finishings && item.finishings.length > 0 && (
                          <div className="text-[10px] text-cyan-600 font-bold uppercase tracking-wider">
                            <strong>Acabamentos:</strong> {item.finishings.join(', ')}
                          </div>
                        )}
                        
                        {/* Artwork status row */}
                        <div className="pt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-[9px] uppercase font-black tracking-wider text-slate-400">Design da Arte:</span>
                            <span className={`text-[11px] font-mono uppercase ${item.artworkType === 'user_upload' ? 'text-slate-600' : 'text-yellow-600 font-bold'}`}>
                              {item.artworkType === 'user_upload' 
                                ? `Arte Pronta Enviada (${item.artworkFile?.name || 'Arquivo_Digital.pdf'})` 
                                : `Criação de Layout Solicitada (${item.artworkText ? `"${item.artworkText.slice(0, 30)}..."` : 'Sem observações'})`
                              }
                            </span>
                          </div>
                          {item.logoText && (
                            <span className="px-1.5 py-0.5 bg-cyan-100 border border-cyan-200 text-[9px] font-mono font-black text-cyan-800 uppercase">
                              Logo: "{item.logoText}"
                            </span>
                          )}
                        </div>

                        {/* Interactive Visualizer & Editor button */}
                        <div className="pt-2">
                          <button
                            onClick={() => setSelectedOrderForArt(order)}
                            className="inline-flex items-center space-x-1.5 px-3 py-1 bg-slate-950 text-white font-black text-[9px] uppercase tracking-wider rounded-none hover:bg-slate-900 transition-colors cursor-pointer border border-slate-950"
                          >
                            <Eye className="h-3.5 w-3.5 text-yellow-400" />
                            <span>Visualizar & Editar Arte</span>
                          </button>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="font-mono text-xs text-slate-400 uppercase block">{item.quantity} unidades</span>
                        <span className="font-mono text-sm font-black text-slate-900 block mt-0.5">R$ {item.calculatedPrice.toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Progress bar simulation tracker */}
                <div className="pt-4 border-t border-slate-200">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-4">Progresso de Produção</span>
                  <div className="relative">
                    {/* Background line */}
                    <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-100 -translate-y-1/2" />
                    
                    {/* Active line progress bar */}
                    <div 
                      className="absolute top-1/2 left-0 h-1 bg-cyan-500 -translate-y-1/2 transition-all duration-500" 
                      style={{ width: `${(statusObj.step - 1) * 25}%` }}
                    />

                    {/* Nodes */}
                    <div className="relative flex justify-between">
                      {[
                        { label: 'Aprovado', icon: Clock, desc: 'Aguardando' },
                        { label: 'Layout', icon: Clock, desc: 'Ajuste de Arte' },
                        { label: 'Produção', icon: Printer, desc: 'Iniciado' },
                        { label: 'Pronto', icon: CheckCircle2, desc: 'Retirada' },
                        { label: 'Concluído', icon: CheckCircle2, desc: 'Entregue' }
                      ].map((node, stepIdx) => {
                        const isActive = statusObj.step >= (stepIdx + 1);
                        return (
                          <div key={stepIdx} className="flex flex-col items-center">
                            <div className={`h-8 w-8 rounded-none flex items-center justify-center transition-all border ${
                              isActive 
                                ? 'bg-cyan-500 text-white border-cyan-500' 
                                : 'bg-white text-slate-400 border-slate-200'
                            }`}>
                              <node.icon className="h-4 w-4" />
                            </div>
                            <span className={`text-[9px] uppercase tracking-wider mt-1.5 font-bold ${isActive ? 'text-slate-900' : 'text-slate-400'}`}>
                              {node.label}
                            </span>
                            <span className="text-[8px] font-mono text-slate-400 uppercase tracking-wide hidden sm:inline">
                              {node.desc}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Bottom Total / Payment Simulation */}
                <div className="pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 -mx-6 -mb-6 p-6">
                  <div className="text-xs space-y-1 uppercase font-mono">
                    <div className="flex items-center space-x-1.5 text-slate-600 font-bold">
                      <payObj.icon className="h-4 w-4 text-slate-400" />
                      <span>Pago via: {payObj.label}</span>
                    </div>
                    {order.deliveryAddress ? (
                      <div className="flex items-center space-x-1.5 text-slate-500">
                        <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                        <span>Entrega em: {order.deliveryAddress.street}, {order.deliveryAddress.city}</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-1.5 text-slate-500">
                        <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                        <span>Retirada física no balcão da gráfica central</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center space-x-4">
                    <div>
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block leading-none">Total do Pedido</span>
                      <span className="font-mono font-black text-xl text-slate-900 block mt-1">R$ {order.totalPrice.toFixed(2)}</span>
                    </div>

                    {!isPaid && (
                      <div className="flex flex-col space-y-1.5 shrink-0">
                        <button
                          onClick={() => setShowPixKeyId(showPixKeyId === order.id ? null : order.id)}
                          className="px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-black uppercase tracking-wider rounded-none text-xs transition-all flex items-center space-x-1 cursor-pointer border border-yellow-500"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Pagar com PIX</span>
                        </button>
                        <button
                          onClick={() => onPayOrder(order.id)}
                          className="text-[10px] font-black uppercase tracking-widest text-cyan-600 hover:text-cyan-700 text-center"
                        >
                          Simular Pago
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Simulated PIX Copy Paste Area */}
                {showPixKeyId === order.id && !isPaid && (
                  <div className="p-4 bg-slate-950 text-white rounded-none space-y-3 mt-4">
                    <span className="font-mono font-black text-[9px] uppercase tracking-widest text-yellow-400 block">Chave de Pagamento PIX Copie e Cole:</span>
                    <div className="flex items-center space-x-2 bg-slate-900 p-2 border border-slate-800 rounded-none">
                      <code className="text-[10px] font-mono text-slate-300 select-all truncate flex-1">
                        00020101021226870014br.gov.bcb.pix2565pix-qr.portal-da-grafica.com/pagamento/ped-{order.id}5204000053039865405{order.totalPrice.toFixed(2)}
                      </code>
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(`00020101021226870014br.gov.bcb.pix2565pix-qr.portal-da-grafica.com/pagamento/ped-${order.id}5204000053039865405${order.totalPrice.toFixed(2)}`);
                        }}
                        className="p-1.5 bg-slate-800 text-yellow-400 rounded-none hover:bg-slate-700 transition-colors"
                        title="Copiar Chave PIX"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wider leading-relaxed">
                      Transfira o valor exato de <strong className="text-white">R$ {order.totalPrice.toFixed(2)}</strong>. O sistema confirmará em segundos. Clique em "Simular Pago" acima para avançar.
                    </p>
                  </div>
                )}

              </div>
            </div>
          );
        })}
      </div>

      {/* Art Viewer & Specification Editor Modal */}
      {selectedOrderForArt && (
        <ArtViewerModal
          isOpen={!!selectedOrderForArt}
          onClose={() => setSelectedOrderForArt(null)}
          order={selectedOrderForArt}
          onSaveOrder={(updatedOrder) => {
            onUpdateOrder(updatedOrder);
            setSelectedOrderForArt(updatedOrder);
          }}
          adminMultiplier={adminMultiplier}
        />
      )}
    </div>
  );
}
