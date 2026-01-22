"use client";

import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Loader2, Sparkles } from "lucide-react";

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: string; text: string }[]>([
    { role: "ai", text: "Hello! I am your Cinema Assistant. Any movies on your mind today? 🎬💙" },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg = input;
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:5000/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg }),
      });

      const data = await response.json();
      setMessages((prev) => [...prev, { role: "ai", text: data.reply }]);
    } catch (error) {
      setMessages((prev) => [...prev, { role: "ai", text: "Sorry, I cannot connect to the server right now." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end font-sans pointer-events-none">
      
      {/* 🟢 Chat Window (Dark Theme with Blue Accents) */}
      <div 
        className={`
          transition-all duration-300 ease-in-out transform origin-bottom-right
          ${isOpen ? "scale-100 opacity-100 translate-y-0 pointer-events-auto" : "scale-95 opacity-0 translate-y-10 pointer-events-none"}
          w-80 sm:w-96 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col mb-4
        `}
      >
          
          {/* Header (Blue Gradient) */}
          <div className="bg-gradient-to-r from-blue-700 to-cyan-600 p-4 flex justify-between items-center shadow-md">
            <div className="flex items-center gap-2.5">
              <div className="bg-white/20 p-1.5 rounded-full backdrop-blur-sm">
                <Sparkles size={16} className="text-white" />
              </div>
              <div>
                <h3 className="text-white font-bold text-sm tracking-wide">Cinema AI</h3>
                <p className="text-blue-100 text-[10px] font-medium flex items-center gap-1">
                   <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span> Online
                </p>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)} 
              className="text-white/80 hover:text-white hover:bg-white/10 p-1 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Messages Area (Dark Background) */}
          <div className="h-96 overflow-y-auto p-4 bg-slate-900 space-y-4 custom-scrollbar">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`
                    max-w-[85%] p-3.5 text-sm leading-relaxed shadow-sm
                    ${msg.role === "user" 
                      ? "bg-blue-600 text-white rounded-2xl rounded-tr-none" 
                      : "bg-slate-800 text-slate-200 border border-slate-700 rounded-2xl rounded-tl-none"}
                  `}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            
            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-slate-800 border border-slate-700 p-3 rounded-2xl rounded-tl-none flex items-center gap-2 text-slate-400 text-xs">
                  <Loader2 className="animate-spin text-blue-500" size={14} /> 
                  Thinking...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-3 bg-slate-950 border-t border-slate-800 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Ask about a movie..."
              className="flex-1 bg-slate-900 text-white text-sm border border-slate-700 rounded-full px-4 py-2.5 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 placeholder:text-slate-500 transition-all"
            />
            <button
              onClick={sendMessage}
              disabled={isLoading}
              className="bg-blue-600 hover:bg-blue-500 text-white p-2.5 rounded-full shadow-lg shadow-blue-900/20 transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={18} className={isLoading ? "opacity-0" : "ml-0.5"} />
              {isLoading && <Loader2 size={18} className="absolute animate-spin" />}
            </button>
          </div>
      </div>

      {/* 🔵 Floating Toggle Button (Blue Glow) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          group relative flex items-center justify-center w-14 h-14 rounded-full shadow-xl shadow-blue-500/30 
          transition-all duration-300 transform hover:scale-110 active:scale-95 pointer-events-auto
          ${isOpen ? "bg-slate-800 rotate-90" : "bg-gradient-to-tr from-blue-600 to-cyan-500"}
        `}
      >
        {isOpen ? (
            <X size={28} className="text-white" />
        ) : (
            <>
                <MessageCircle size={28} className="text-white fill-current" />
                {/* Ping Animation for Attention */}
                <span className="absolute top-0 right-0 -mt-1 -mr-1 flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-cyan-500 border-2 border-white"></span>
                </span>
            </>
        )}
      </button>
    </div>
  );
}