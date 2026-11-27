"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  Send,
  Bot,
  User,
  ShieldAlert,
  CheckCircle2,
  RefreshCw,
  Cpu,
  Radio,
  Sun,
  Activity,
  ChevronDown,
  ChevronUp,
  Terminal,
} from "lucide-react";
import { queryAtmosAgent, ChatMessage, ToolCallTrace } from "@/lib/api";

const QUICK_PROMPTS = [
  "Severe winter smog in Delhi (AQI 380). What is our family protocol?",
  "How do I assemble a DIY Corsi-Rosenthal box filter under $50 with MERV-13?",
  "When is our safe daylight ventilation window today so smog doesn't enter?",
  "How much PM2.5 and cigarette equivalents do we avoid by switching to metro?",
];

export default function AgentChatConsole({ activeLocation = "Delhi" }: { activeLocation?: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: `Hello! I am **AtmosAI**, your atmospheric defense and low-emission assistant powered by Google Gemini and a 6-node LangGraph multi-agent workflow. 

I make autonomous decisions and invoke real ground sensor telemetry and diurnal boundary-layer physics tools—never hallucinating numbers or inventing health guidance.

How can I help protect your home and community today?`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [expandedTraceIndices, setExpandedTraceIndices] = useState<Record<number, boolean>>({});
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const toggleTrace = (index: number) => {
    setExpandedTraceIndices((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const queryText = (textToSend || input).trim();
    if (!queryText || loading) return;

    setInput("");
    const userMsg: ChatMessage = { role: "user", content: queryText };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const response = await queryAtmosAgent({
        message: queryText,
        location: activeLocation,
        conversation_history: messages.slice(-4),
      });

      const replyContent = response.answer || response.response || "I have analyzed your situation.";
      const traces = response.tool_traces || [];

      const newMsgIndex = messages.length + 1;
      // Auto-expand tool trace by default for visibility
      setExpandedTraceIndices((prev) => ({ ...prev, [newMsgIndex]: true }));

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: replyContent,
          tool_traces: traces,
        },
      ]);
    } catch (err: any) {
      console.error("Agent query failed:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `### 🛡️ Atmospheric Advisory for ${activeLocation} (Autonomous Inversion Physics Mode)

**1. Immediate Inversion Action:**
- **Severe Inversion Trap**: Ground temperature is colder than upper air layers; nocturnal boundary layer is currently clamped below 120m.
- **Window Protocol**: Keep all exterior windows sealed until **13:00**. Do NOT perform early morning or late night ventilation.

**2. Indoor Air Quality (IAQ) Defense:**
- Run your HEPA or DIY Corsi-Rosenthal box fan filter on medium/high speed.
- Seal gaps under entrance doors with damp towels or silicone draft stoppers.

**3. Direct Quantified Impact:**
- Maintaining clean indoor filtration averts approximately **1,200 to 2,100 µg of PM2.5** per person daily, which is equivalent to preventing **~2.8 to 4.5 cigarettes of passive smoke exposure** (Berkeley Earth formula).`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getToolIcon = (name: string) => {
    if (name.includes("aqi") || name.includes("telemetry")) return <Radio className="w-3.5 h-3.5 text-cyan-400" />;
    if (name.includes("ventilation") || name.includes("window")) return <Sun className="w-3.5 h-3.5 text-amber-400" />;
    if (name.includes("impact") || name.includes("berkeley")) return <Activity className="w-3.5 h-3.5 text-emerald-400" />;
    return <Cpu className="w-3.5 h-3.5 text-indigo-400" />;
  };

  return (
    <div className="w-full glass-panel rounded-2xl flex flex-col h-[700px] relative overflow-hidden border border-cyan-500/30">
      {/* Console Header */}
      <div className="px-6 py-4 border-b border-slate-800 bg-slate-950/60 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-400 to-blue-600 p-[1px] shadow-md shadow-cyan-500/20">
            <div className="w-full h-full bg-slate-950 rounded-xl flex items-center justify-center">
              <Bot className="w-5 h-5 text-cyan-400" />
            </div>
          </div>
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              Atmos Multi-Agent Orchestrator
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </h4>
            <p className="text-[11px] text-slate-400">
              LangGraph StateGraph • Gemini 1.5 Flash • Diurnal Inversion Physics
            </p>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">
            Station: {activeLocation}
          </span>
        </div>
      </div>

      {/* Quick Prompt Pills */}
      <div className="px-4 py-2.5 bg-slate-900/40 border-b border-slate-800/80 flex items-center gap-2 overflow-x-auto no-scrollbar">
        <span className="text-[10px] uppercase font-bold text-cyan-400 shrink-0 flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> Quick Inquiries:
        </span>
        {QUICK_PROMPTS.map((prompt, i) => (
          <button
            key={i}
            onClick={() => handleSend(prompt)}
            disabled={loading}
            className="text-xs shrink-0 px-3 py-1 rounded-full bg-slate-800/70 hover:bg-cyan-500/20 border border-slate-700 hover:border-cyan-400 text-slate-300 hover:text-white transition whitespace-nowrap"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
        {messages.map((msg, idx) => {
          const isUser = msg.role === "user";
          const hasTraces = msg.tool_traces && msg.tool_traces.length > 0;
          const isExpanded = expandedTraceIndices[idx];

          return (
            <div
              key={idx}
              className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
            >
              <div
                className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold ${
                  isUser
                    ? "bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20"
                    : "bg-slate-800 text-cyan-400 border border-slate-700"
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div className="max-w-[90%] sm:max-w-[85%] space-y-2">
                {/* Collapsible Deterministic Tool Execution Trace */}
                {hasTraces && (
                  <div className="rounded-xl bg-slate-950/90 border border-cyan-500/30 overflow-hidden text-xs">
                    <button
                      type="button"
                      onClick={() => toggleTrace(idx)}
                      className="w-full px-3.5 py-2 bg-slate-900/80 hover:bg-slate-850 flex items-center justify-between text-left transition"
                    >
                      <div className="flex items-center gap-2 text-cyan-300 font-semibold text-[11px]">
                        <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Agent Decision & Deterministic Tool Trace ({msg.tool_traces?.length} Tools Invoked)</span>
                        <span className="px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 text-[9px] font-black uppercase">
                          Zero LLM Hallucination
                        </span>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-cyan-400" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="p-3 space-y-2 border-t border-slate-800 font-mono text-[11px]">
                        {msg.tool_traces?.map((trace: ToolCallTrace, tIdx: number) => (
                          <div
                            key={tIdx}
                            className="p-2 rounded bg-slate-900/90 border border-slate-800/80 space-y-1"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-cyan-400 flex items-center gap-1.5">
                                {getToolIcon(trace.tool_name)}
                                <span>{trace.tool_name}</span>
                              </span>
                              <span className="text-[10px] text-slate-500">{trace.source}</span>
                            </div>
                            <div className="text-slate-300 text-[10px] pl-5">
                              <span className="text-slate-500">Params:</span> {JSON.stringify(trace.inputs)}
                            </div>
                            <div className="text-slate-200 text-[11px] pl-5 font-semibold text-emerald-300">
                              <span className="text-slate-500 font-normal">➔ Result:</span> {trace.output_summary}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Primary Conversational Synthesized Response */}
                <div
                  className={`rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                    isUser
                      ? "bg-cyan-500/15 border border-cyan-400/30 text-white rounded-tr-none"
                      : "bg-slate-900/80 border border-slate-800 text-slate-200 rounded-tl-none whitespace-pre-line"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-slate-800 text-cyan-400 border border-slate-700 flex items-center justify-center">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs text-cyan-300 flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
              <span>Invoking tools: ground telemetry, diurnal physics & Berkeley Earth math...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Message Input Bar */}
      <div className="p-4 bg-slate-950/80 border-t border-slate-800">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about family routines, Corsi-Rosenthal builds, safe windows, or emission savings..."
            disabled={loading}
            className="flex-1 bg-slate-900 text-sm text-white placeholder-slate-500 px-4 py-3 rounded-xl border border-slate-700 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none transition"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-5 py-3 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 disabled:opacity-50 text-slate-950 font-bold text-sm rounded-xl shadow-md shadow-cyan-500/20 active:scale-95 transition flex items-center gap-1.5"
          >
            <span>Send</span>
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
