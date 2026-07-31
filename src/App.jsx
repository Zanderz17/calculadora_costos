import { useState } from 'react';
import { Settings2, User, KeyRound, Calculator, ArrowRight, BarChart3, Database, FileText, ClipboardList, Layers, TrendingUp } from 'lucide-react';
import { encode } from 'gpt-tokenizer';

const AI_MODELS = [
  { id: 'gemini-3-5-flash', name: 'Gemini 3.5 Flash', inputCostPerM: 1.50, outputCostPerM: 9.00 },
  { id: 'gemini-3-1-pro', name: 'Gemini 3.1 Pro (<=200k)', inputCostPerM: 2.00, outputCostPerM: 12.00 },
  { id: 'gemini-3-1-pro-large', name: 'Gemini 3.1 Pro (>200k)', inputCostPerM: 4.00, outputCostPerM: 18.00 },
  { id: 'gemini-3-1-flash-lite', name: 'Gemini 3.1 Flash-Lite', inputCostPerM: 0.25, outputCostPerM: 1.50 },
  { id: 'gemini-3-flash', name: 'Gemini 3 Flash', inputCostPerM: 0.50, outputCostPerM: 3.00 },
  { id: 'gemini-2-5-pro', name: 'Gemini 2.5 Pro (<=200k)', inputCostPerM: 1.25, outputCostPerM: 10.00 },
  { id: 'gemini-2-5-pro-large', name: 'Gemini 2.5 Pro (>200k)', inputCostPerM: 2.50, outputCostPerM: 15.00 },
  { id: 'gemini-2-5-flash', name: 'Gemini 2.5 Flash', inputCostPerM: 0.30, outputCostPerM: 2.50 },
  { id: 'gemini-2-5-flash-lite', name: 'Gemini 2.5 Flash-Lite', inputCostPerM: 0.10, outputCostPerM: 0.40 },
  { id: 'gpt-4o', name: 'OpenAI GPT-4o', inputCostPerM: 5.0, outputCostPerM: 15.0 },
  { id: 'gpt-4o-mini', name: 'OpenAI GPT-4o Mini', inputCostPerM: 0.15, outputCostPerM: 0.60 },
  { id: 'claude-3-5-sonnet', name: 'Anthropic Claude 3.5 Sonnet', inputCostPerM: 3.0, outputCostPerM: 15.0 },
  { id: 'claude-3-opus', name: 'Anthropic Claude 3 Opus', inputCostPerM: 15.0, outputCostPerM: 75.0 },
  { id: 'claude-3-haiku', name: 'Anthropic Claude 3 Haiku', inputCostPerM: 0.25, outputCostPerM: 1.25 },
  { id: 'llama-3-1-70b', name: 'Meta Llama 3.1 70B', inputCostPerM: 0.59, outputCostPerM: 0.79 },
  { id: 'llama-3-1-405b', name: 'Meta Llama 3.1 405B', inputCostPerM: 2.70, outputCostPerM: 2.70 },
  { id: 'mistral-large-2', name: 'Mistral Large 2', inputCostPerM: 2.00, outputCostPerM: 6.00 }
];

const RAG_LEVELS = [
  { id: 'none', name: 'Sin RAG', extraTokens: 0 },
  { id: 'basic', name: 'RAG Básico (~1 pág contexto)', extraTokens: 500 },
  { id: 'standard', name: 'RAG Estándar (~4 págs contexto)', extraTokens: 2000 },
  { id: 'exhaustive', name: 'RAG Exhaustivo (~15 págs contexto)', extraTokens: 8000 }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('sensitivity');
  
  // LIFTED STATES PARA PERSISTENCIA ENTRE TABS
  const [inputText, setInputText] = useState('');
  
  const [modelId, setModelId] = useState(AI_MODELS[0].id);
  const [users, setUsers] = useState(500);
  const [baseInputTokens, setBaseInputTokens] = useState(100000);
  const [outputTokens, setOutputTokens] = useState(20000);
  
  const [ragDepthId, setRagDepthId] = useState('none');
  const [queriesPerUser, setQueriesPerUser] = useState(100);
  
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-semibold text-slate-900 tracking-tight">Calculadora de Costos</h1>
          <p className="text-slate-500 mt-2">Análisis de Sensibilidad</p>
        </header>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="flex border-b border-slate-200">
            <button
              onClick={() => setActiveTab('basic')}
              className={`flex-1 py-4 px-6 text-sm font-medium transition-colors duration-150 flex items-center justify-center gap-2 ${
                activeTab === 'basic' 
                  ? 'bg-indigo-50/50 text-indigo-700 border-b-2 border-indigo-600' 
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Database size={18} />
              Datos Básicos
            </button>
            <button
              onClick={() => setActiveTab('sensitivity')}
              className={`flex-1 py-4 px-6 text-sm font-medium transition-colors duration-150 flex items-center justify-center gap-2 ${
                activeTab === 'sensitivity' 
                  ? 'bg-indigo-50/50 text-indigo-700 border-b-2 border-indigo-600' 
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              }`}
            >
              <BarChart3 size={18} />
              Análisis de Sensibilidad
            </button>
            <button
              onClick={() => setActiveTab('worstcase')}
              className={`flex-1 py-4 px-6 text-sm font-medium transition-colors duration-150 flex items-center justify-center gap-2 ${
                activeTab === 'worstcase' 
                  ? 'bg-indigo-50/50 text-indigo-700 border-b-2 border-indigo-600' 
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              }`}
            >
              <TrendingUp size={18} />
              Peor Caso
            </button>
          </div>

          <div className="p-6 md:p-8">
            <div className={activeTab === 'basic' ? 'block' : 'hidden'}>
              <BasicDataTab 
                inputText={inputText}
                setInputText={setInputText}
              />
            </div>
            <div className={activeTab === 'sensitivity' ? 'block' : 'hidden'}>
              <SensitivityAnalysisTab 
                modelId={modelId} setModelId={setModelId}
                users={users} setUsers={setUsers}
                baseInputTokens={baseInputTokens} setBaseInputTokens={setBaseInputTokens}
                outputTokens={outputTokens} setOutputTokens={setOutputTokens}
                ragDepthId={ragDepthId} setRagDepthId={setRagDepthId}
                queriesPerUser={queriesPerUser} setQueriesPerUser={setQueriesPerUser}
              />
            </div>
            <div className={activeTab === 'worstcase' ? 'block' : 'hidden'}>
              <WorstCaseTab />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function BasicDataTab({ inputText, setInputText }) {
  const tokenCount = encode(inputText).length;
  const wordCount = inputText.trim() === '' ? 0 : inputText.trim().split(/\s+/).length;
  const charCount = inputText.length;

  return (
    <div className="max-w-3xl mx-auto space-y-8 text-left">
      
      {/* Sección de Métricas Históricas */}
      <section>
        <h2 className="text-xl font-medium text-slate-800 mb-4">Estadísticas Operativas (Año 2025)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex items-center gap-4">
            <div className="bg-indigo-50 p-3 rounded-full text-indigo-600">
              <ClipboardList size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Total de Reportes</p>
              <p className="text-2xl font-bold text-slate-800">2,278</p>
            </div>
          </div>
          
          <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex items-center gap-4">
            <div className="bg-indigo-50 p-3 rounded-full text-indigo-600">
              <FileText size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Promedio de Palabras / Reporte</p>
              <p className="text-2xl font-bold text-slate-800">98</p>
            </div>
          </div>
        </div>
      </section>

      {/* Calculadora de Tokens */}
      <section className="pt-6 border-t border-slate-200">
        <h2 className="text-xl font-medium text-slate-800 mb-2">Calculadora de Tokens</h2>
        <p className="text-slate-500 text-sm mb-4">
          Introduce un texto representativo (ej. políticas SST, casos, reportes) para calcular cuántos tokens consumirá.
        </p>

        <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Pega el contenido aquí..."
            className="w-full h-64 p-4 text-sm text-slate-700 focus:outline-none resize-none bg-transparent"
          ></textarea>
          
          <div className="bg-slate-50 border-t border-slate-200 p-4 flex flex-wrap gap-4 items-center justify-between text-sm">
            <div className="flex gap-6">
              <div className="flex flex-col">
                <span className="text-slate-500 text-xs uppercase tracking-wider font-semibold">Caracteres</span>
                <span className="font-medium text-slate-800">{charCount.toLocaleString()}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-slate-500 text-xs uppercase tracking-wider font-semibold">Palabras</span>
                <span className="font-medium text-slate-800">{wordCount.toLocaleString()}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-indigo-600 text-xs uppercase tracking-wider font-semibold">Tokens (Est.)</span>
                <span className="font-bold text-indigo-700">{tokenCount.toLocaleString()}</span>
              </div>
            </div>
            
            <button 
              onClick={() => setInputText('')}
              className="text-slate-500 hover:text-slate-700 font-medium px-4 py-2 rounded-md hover:bg-slate-200/50 transition-colors"
            >
              Limpiar
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function SensitivityAnalysisTab({ 
  modelId, setModelId, 
  users, setUsers, 
  baseInputTokens, setBaseInputTokens, 
  outputTokens, setOutputTokens,
  ragDepthId, setRagDepthId,
  queriesPerUser, setQueriesPerUser
}) {
  
  const selectedModel = AI_MODELS.find(m => m.id === modelId);
  const selectedRag = RAG_LEVELS.find(r => r.id === ragDepthId);

  // Cálculos de costo
  const numQueries = Number(queriesPerUser) || 0;
  const numBaseInputTokens = Number(baseInputTokens) || 0;
  const numUsers = Number(users) || 0;
  const numOutputTokens = Number(outputTokens) || 0;

  const totalRagTokensPerUser = selectedRag.extraTokens * numQueries;
  const finalInputTokensPerUser = numBaseInputTokens + totalRagTokensPerUser;

  const totalInputTokensM = (numUsers * finalInputTokensPerUser) / 1000000;
  const totalOutputTokensM = (numUsers * numOutputTokens) / 1000000;
  
  const totalInputCost = totalInputTokensM * selectedModel.inputCostPerM;
  const totalOutputCost = totalOutputTokensM * selectedModel.outputCostPerM;
  const totalCost = totalInputCost + totalOutputCost;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-8">
        {/* Selección de Modelo */}
        <section>
          <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wider mb-4">Parámetros del Modelo</h3>
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-5">
            <label className="block text-sm font-medium text-slate-700 mb-2" htmlFor="model-select">
              Modelo de Inteligencia Artificial
            </label>
            <select
              id="model-select"
              value={modelId}
              onChange={(e) => setModelId(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-md py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
            >
              {AI_MODELS.map(model => (
                <option key={model.id} value={model.id}>
                  {model.name} (Entrada: ${model.inputCostPerM.toFixed(3)}/1M | Salida: ${model.outputCostPerM.toFixed(3)}/1M)
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Variables RAG */}
        <section>
          <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Layers size={16} className="text-slate-500"/> Arquitectura RAG (Opcional)
          </h3>
          <div className="space-y-6">
            
            <div className="bg-indigo-50/50 border border-indigo-100 rounded-lg p-5 shadow-sm">
              <label className="block text-sm font-medium text-indigo-900 mb-3" htmlFor="rag-select">
                Nivel de Profundidad de Búsqueda
              </label>
              <select
                id="rag-select"
                value={ragDepthId}
                onChange={(e) => setRagDepthId(e.target.value)}
                className="w-full bg-white border border-indigo-200 rounded-md py-2.5 px-3 text-sm text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow mb-4"
              >
                {RAG_LEVELS.map(rag => (
                  <option key={rag.id} value={rag.id}>
                    {rag.name}
                  </option>
                ))}
              </select>

            </div>
          </div>
        </section>

        {/* Variables Operativas */}
        <section>
          <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wider mb-4">Volumen Operativo (Mensual)</h3>
          <div className="space-y-6">
            
            {/* Usuarios */}
            <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2 text-slate-700">
                  <User size={18} className="text-indigo-500" />
                  <label className="font-medium text-sm">Cantidad de Usuarios Activos</label>
                </div>
                <input
                  type="number"
                  min="1"
                  max="50000"
                  value={users}
                  onChange={(e) => setUsers(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-24 text-right border border-slate-300 rounded-md py-1 px-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <input
                type="range"
                min="1"
                max="50000"
                step="1"
                value={users}
                onChange={(e) => setUsers(Number(e.target.value))}
              />
            </div>

            {/* Frecuencia de Uso */}
            <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2 text-slate-700">
                  <Database size={18} className="text-indigo-500" />
                  <label className="font-medium text-sm">Preguntas al Mes (Por Usuario)</label>
                </div>
                <input
                  type="number"
                  min="1"
                  max="10000"
                  value={queriesPerUser}
                  onChange={(e) => setQueriesPerUser(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-24 text-right border border-slate-300 rounded-md py-1 px-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <input
                type="range"
                min="1"
                max="2000"
                step="10"
                value={queriesPerUser}
                onChange={(e) => setQueriesPerUser(Number(e.target.value))}
              />
              {ragDepthId !== 'none' && (
                <p className="text-xs text-indigo-600 mt-3 font-medium">
                  + {totalRagTokensPerUser.toLocaleString()} tokens de contexto agregados por usuario al mes debido al RAG.
                </p>
              )}
            </div>

            {/* Tokens Base de Entrada */}
            <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2 text-slate-700">
                  <KeyRound size={18} className="text-indigo-500" />
                  <label className="font-medium text-sm">Tokens Base Entrada (Por Usuario)</label>
                </div>
                <input
                  type="number"
                  min="0"
                  max="1000000"
                  value={baseInputTokens}
                  onChange={(e) => setBaseInputTokens(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-28 text-right border border-slate-300 rounded-md py-1 px-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <input
                type="range"
                min="0"
                max="1000000"
                step="1000"
                value={baseInputTokens}
                onChange={(e) => setBaseInputTokens(Number(e.target.value))}
              />
              {ragDepthId !== 'none' && (
                <p className="text-xs text-slate-500 mt-3">
                  Tokens totales de entrada: {(numBaseInputTokens + totalRagTokensPerUser).toLocaleString()} (incluyendo RAG)
                </p>
              )}
            </div>

            {/* Tokens de Salida */}
            <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2 text-slate-700">
                  <ArrowRight size={18} className="text-indigo-500" />
                  <label className="font-medium text-sm">Tokens de Salida (Por Usuario)</label>
                </div>
                <input
                  type="number"
                  min="0"
                  max="1000000"
                  value={outputTokens}
                  onChange={(e) => setOutputTokens(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-28 text-right border border-slate-300 rounded-md py-1 px-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <input
                type="range"
                min="0"
                max="1000000"
                step="1000"
                value={outputTokens}
                onChange={(e) => setOutputTokens(Number(e.target.value))}
              />
            </div>

          </div>
        </section>
      </div>

      {/* Panel de Resultados */}
      <div className="lg:col-span-1">
        <div className="sticky top-8 bg-slate-800 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-700">
            <div className="p-2 bg-indigo-500/20 rounded-lg">
              <Calculator size={24} className="text-indigo-400" />
            </div>
            <h3 className="font-semibold text-lg">Proyección de Costos</h3>
          </div>

          <div className="space-y-5">
            <div className="flex justify-between items-center">
              <span className="text-slate-400 text-sm">Costo Total de Entrada</span>
              <span className="font-medium">${totalInputCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-slate-400 text-sm">Costo Total de Salida</span>
              <span className="font-medium">${totalOutputCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            
            <div className="pt-6 border-t border-slate-700">
              <span className="block text-slate-400 text-sm mb-1">Costo Estimado Mensual</span>
              <div className="text-4xl font-bold text-white tracking-tight">
                ${totalCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>
          </div>
          
          <div className="mt-8 pt-6 border-t border-slate-700/50">
            <p className="text-xs text-slate-400 leading-relaxed">
              * El cálculo ya incluye la inflación de tokens si el simulador RAG está activado.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function WorstCaseTab() {
  const [multiplier, setMultiplier] = useState(3);
  
  // Datos base a partir del análisis
  const baseInputPerReport = 172185;
  const baseOutputPerReport = 12997;
  const totalReports = 2278;

  // Aplicar multiplicador
  const currentInputPerReport = baseInputPerReport * multiplier;
  const currentOutputPerReport = baseOutputPerReport * multiplier;
  
  // Costos por 1 Millón de tokens
  const totalInputM = (currentInputPerReport * totalReports) / 1000000;
  const totalOutputM = (currentOutputPerReport * totalReports) / 1000000;

  // Calcular costo por cada modelo
  const costs = AI_MODELS.map(model => {
    const cost = (totalInputM * model.inputCostPerM) + (totalOutputM * model.outputCostPerM);
    return { ...model, cost };
  }).sort((a, b) => b.cost - a.cost);

  const maxCost = costs[0].cost;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <section>
        <div className="mb-6">
          <h2 className="text-xl font-medium text-slate-800 mb-2">Análisis del Peor Caso Posible (Escalabilidad)</h2>
          <p className="text-sm text-slate-600">
            En esta sección evaluamos el impacto económico si los reportes o el contexto de búsqueda (RAG) fueran X veces más extensos. A continuación se muestran las suposiciones base promedio por cada reporte y la cantidad de reportes proyectada.
          </p>
        </div>

        {/* Suposiciones Base en Cuadros Grandes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6 shadow-sm flex flex-col items-center justify-center text-center transition-transform hover:scale-105">
            <span className="text-indigo-600 mb-3"><KeyRound size={32} /></span>
            <span className="text-xs font-semibold text-indigo-900 uppercase tracking-wide">Tokens Entrada Promedio</span>
            <span className="text-3xl font-bold text-indigo-700 mt-2">{baseInputPerReport.toLocaleString()}</span>
            <span className="text-xs text-indigo-500 mt-2">Por reporte</span>
          </div>
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6 shadow-sm flex flex-col items-center justify-center text-center transition-transform hover:scale-105">
            <span className="text-indigo-600 mb-3"><ArrowRight size={32} /></span>
            <span className="text-xs font-semibold text-indigo-900 uppercase tracking-wide">Tokens Salida Promedio</span>
            <span className="text-3xl font-bold text-indigo-700 mt-2">{baseOutputPerReport.toLocaleString()}</span>
            <span className="text-xs text-indigo-500 mt-2">Por reporte</span>
          </div>
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-sm flex flex-col items-center justify-center text-center transition-transform hover:scale-105">
            <span className="text-slate-300 mb-3"><ClipboardList size={32} /></span>
            <span className="text-xs font-semibold text-white uppercase tracking-wide">Reportes Anuales</span>
            <span className="text-3xl font-bold text-white mt-2">{totalReports.toLocaleString()}</span>
            <span className="text-xs text-slate-400 mt-2">Proyección total (Año)</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm mb-8">
          <label className="flex justify-between text-sm font-medium text-slate-700 mb-3">
            <span>Multiplicador de Complejidad (Escenario)</span>
            <span className="text-indigo-600 font-bold text-base">x{multiplier}</span>
          </label>
          <input
            type="range"
            min="1"
            max="10"
            step="1"
            value={multiplier}
            onChange={(e) => setMultiplier(Number(e.target.value))}
            className="w-full mb-6"
          />
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm border-t border-slate-100 pt-5">
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
              <span className="block text-slate-500 text-xs uppercase tracking-wider mb-1">Tokens Entrada (Peor Caso)</span>
              <span className="font-semibold text-slate-800 text-lg">{Math.round(currentInputPerReport).toLocaleString()}</span>
            </div>
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
              <span className="block text-slate-500 text-xs uppercase tracking-wider mb-1">Tokens Salida (Peor Caso)</span>
              <span className="font-semibold text-slate-800 text-lg">{Math.round(currentOutputPerReport).toLocaleString()}</span>
            </div>
            <div className="bg-indigo-50/50 p-4 rounded-lg border border-indigo-100">
              <span className="block text-indigo-600 text-xs uppercase tracking-wider mb-1">Total Tokens / Año</span>
              <span className="font-semibold text-indigo-900 text-lg">
                {Math.round((currentInputPerReport + currentOutputPerReport) * totalReports).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
          <h3 className="text-lg font-medium text-slate-800 mb-6">Costo Estimado por Modelo (Total {totalReports} reportes)</h3>
          <div className="space-y-5">
            {costs.map(model => {
              const width = Math.max((model.cost / maxCost) * 100, 0.5); // At least 0.5% to show something
              return (
                <div key={model.id} className="flex flex-col gap-1">
                  <div className="flex justify-between items-end text-sm">
                    <span className="font-medium text-slate-700">{model.name}</span>
                    <span className="font-bold text-slate-900">${model.cost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden flex">
                    <div 
                      className="bg-indigo-500 h-4 rounded-full transition-all duration-500 ease-out"
                      style={{ width: `${width}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
