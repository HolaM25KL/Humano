import React, { useState } from "react";
import { SimulationResults } from "../types/simulation";
import { Bot, Send, Sparkles, User, RefreshCw } from "lucide-react";
import Markdown from "react-markdown";

interface GeminiCopilotProps {
  simulationResults: SimulationResults;
}

interface Message {
  role: "user" | "assistant";
  content: string;
}

export const GeminiCopilot: React.FC<GeminiCopilotProps> = ({ simulationResults }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: `Hola. Soy tu **Copiloto Econométrico de Políticas Públicas** potenciado por Gemini. He cargado el estado actual de la simulación para **${simulationResults.country.name}** con la política activa **"${simulationResults.activePolicy.name}"** (IGE estimado: **${simulationResults.estimatedIGE}**, Gini: **${simulationResults.estimatedGini}**).

Puedes preguntarme:
- *¿Por qué la intervención en Primera Infancia reduce más el IGE que subsidiar la universidad?*
- *¿Cómo afecta la desegregación de barrios a la formación de redes débiles (Granovetter)?*
- *¿Qué compensaciones fiscales y redistributivas se recomiendan para Sudáfrica o Brasil?*`
    }
  ]);
  const [inputQuery, setInputQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async (queryToSend?: string) => {
    const text = queryToSend || inputQuery;
    if (!text.trim() || isLoading) return;

    const userMessage: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMessage]);
    setInputQuery("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: text,
          simulationContext: {
            country: simulationResults.country.name,
            policy: simulationResults.activePolicy.name,
            estimatedIGE: simulationResults.estimatedIGE,
            estimatedGini: simulationResults.estimatedGini,
            q1ToQ5Mobility: simulationResults.q1ToQ5MobilityRate,
          }
        }),
      });

      const data = await response.json();
      const content = data.analysis || data.text || data.message || "Análisis completado exitosamente.";
      const assistantMessage: Message = {
        role: "assistant",
        content,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "No se pudo conectar con el servidor de análisis. Por favor intenta de nuevo en unos momentos.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickPrompts = [
    "¿Por qué la Primera Infancia supera a la Expansión Universitaria en reducir el IGE?",
    "¿Qué impacto tiene el impuesto a la herencia sobre la concentración del quintil 5?",
    "Analizar el efecto de la desegregación residencial en la brecha de género.",
  ];

  return (
    <div id="gemini-copilot-root" className="bg-[#0D1016] border border-white/10 rounded-xl p-5 shadow-2xl flex flex-col h-[600px] font-mono">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/5 font-sans">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5 font-mono">
              Copiloto Econométrico Gemini (XAI &amp; Macro-Políticas)
            </h3>
            <p className="text-[11px] text-white/40">
              Evaluación fundamentada en la literatura de Heckman, Chetty, Piketty y Granovetter.
            </p>
          </div>
        </div>

        <span className="text-[10px] font-mono px-2.5 py-1 rounded bg-[#050608] text-cyan-400 border border-white/10">
          CONTEXT: {simulationResults.country.name.split(" ")[0].toUpperCase()} ({simulationResults.activePolicy.id.toUpperCase()})
        </span>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4 font-sans">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {msg.role === "assistant" && (
              <div className="w-7 h-7 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-[0_0_8px_rgba(6,182,212,0.2)]">
                <Sparkles className="w-4 h-4" />
              </div>
            )}

            <div
              className={`p-3.5 rounded-xl text-xs leading-relaxed max-w-[85%] ${
                msg.role === "user"
                  ? "bg-white/10 text-white border border-white/15 rounded-br-none shadow-md font-mono"
                  : "bg-[#050608] border border-white/10 text-white/90 rounded-bl-none shadow-xl"
              }`}
            >
              {msg.role === "assistant" ? (
                <div className="prose prose-invert prose-xs max-w-none space-y-2">
                  <Markdown>{msg.content}</Markdown>
                </div>
              ) : (
                <span>{msg.content}</span>
              )}
            </div>

            {msg.role === "user" && (
              <div className="w-7 h-7 rounded bg-white/10 text-white border border-white/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3 items-center text-xs text-cyan-400 bg-[#050608] p-3 rounded-lg border border-cyan-500/30 w-fit font-mono">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
            <span>QUERYING_GEMINI_ECONOMETRIC_ENGINE...</span>
          </div>
        )}
      </div>

      {/* Suggested Quick Prompts */}
      <div className="flex flex-wrap gap-2 mb-3 font-mono">
        {quickPrompts.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(prompt)}
            className="text-[10px] bg-white/5 hover:bg-white/10 text-white/70 hover:text-white px-2.5 py-1 rounded border border-white/5 transition"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="flex items-center gap-2 font-mono"
      >
        <input
          id="copilot-input-box"
          type="text"
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          placeholder="Formula una consulta econométrica sobre la simulación activa..."
          className="flex-1 bg-[#050608] border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-white/30 focus:outline-none focus:border-cyan-500 transition font-sans"
        />
        <button
          type="submit"
          disabled={isLoading || !inputQuery.trim()}
          className="px-3.5 py-2 bg-cyan-500 hover:bg-cyan-400 text-black rounded-lg text-xs font-mono font-bold shadow-[0_0_12px_rgba(6,182,212,0.4)] transition disabled:opacity-40"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
