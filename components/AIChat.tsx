
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useRef, useEffect } from 'react';
import { Send, ChevronLeft, Bot, MapPin, Loader2, BrainCircuit, Globe, Map as MapIcon, ExternalLink, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { createSafetyChat, getNearbySafetyPlaces, ChatMode, getQuickSafetyAnswer } from '../services/geminiService';
import { ChatMessage, GeoLocation } from '../types';
import { Chat } from "@google/genai";

interface AIChatProps {
  onBack: () => void;
  userLocation: GeoLocation | null;
  initialQuery?: string;
  onClearInitialQuery?: () => void;
  defaultMode?: ChatMode;
}

const AIChat: React.FC<AIChatProps> = ({ onBack, userLocation, initialQuery, onClearInitialQuery, defaultMode = 'standard' }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Hello, I am Raksha AI. I can assist with safety protocols, find nearby emergency services, or analyze complex situations.', timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatMode, setChatMode] = useState<ChatMode>(defaultMode); 
  const [autoSendTrigger, setAutoSendTrigger] = useState(false);
  
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const chatSessionRef = useRef<Chat | null>(null);

  // Initialize Chat Session when mode or location changes
  useEffect(() => {
    chatSessionRef.current = createSafetyChat(userLocation, chatMode);
    
    // Optional: Add a system message when mode switches
    if (messages.length > 1) {
       const modeMsg = chatMode === 'thinking' 
         ? "Switched to Deep Thinking Mode. I will now use advanced reasoning (Gemini 3 Pro) to analyze your queries." 
         : "Switched to Live Assist Mode. I can now search the web and find places on the map (Gemini 2.5 Flash).";
       // Avoid duplicate messages if possible, but simple append is safe for now
       const lastMsg = messages[messages.length - 1];
       if (lastMsg.text !== modeMsg) {
          setMessages(prev => [...prev, { role: 'model', text: modeMsg, timestamp: new Date() }]);
       }
    }

    // Auto-send logic for Deep Strategy transition
    if (autoSendTrigger) {
        handleSend(undefined, true);
        setAutoSendTrigger(false);
    }

  }, [chatMode, userLocation]);

  // Handle Initial Query from other screens (e.g. Safety Vault)
  useEffect(() => {
    if (initialQuery) {
        setInput(initialQuery);
        // We wait a small tick to ensure component is ready, then send
        setTimeout(() => {
            handleSend(initialQuery);
            if(onClearInitialQuery) onClearInitialQuery();
        }, 500);
    }
  }, [initialQuery]);

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (textOverride?: string, _forceUseRef = false, isRetry = false) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim()) return;

    if (!chatSessionRef.current) return;

    // Only add user message if it's NOT a retry (retries reuse the previous user message context)
    if (!isRetry) {
        const userMessage: ChatMessage = { role: 'user', text: textToSend, timestamp: new Date() };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
    }
    
    setIsLoading(true);

    try {
      const response = await chatSessionRef.current.sendMessage({ message: textToSend });
      
      const responseText = response.text || "I didn't catch that.";
      
      // Extract Grounding Metadata (Maps or Search sources)
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

      setMessages(prev => [...prev, { 
        role: 'model', 
        text: responseText, 
        timestamp: new Date(),
        groundingChunks: groundingChunks 
      }]);
    } catch (error: any) {
      // Robust Error Parsing for 429/Quota
      const errStr = JSON.stringify(error);
      const isRateLimit = errStr.includes('429') || errStr.includes('quota') || errStr.includes('RESOURCE_EXHAUSTED') || error?.status === 429 || error?.error?.code === 429;
      const isModelNotFound = errStr.includes('404') || errStr.includes('not found') || error?.status === 404;

      if (chatMode === 'thinking' && (isRateLimit || isModelNotFound)) {
          // Fallback: If Thinking mode isn't available or rate limited, switch to standard
          setMessages(prev => [...prev, { role: 'model', text: "⚠️ Deep Thinking Model is experiencing high traffic. Switching to Standard Mode for faster response...", timestamp: new Date() }]);
          setChatMode('standard');
          
          // Retry automatically with standard mode
          setTimeout(() => {
             handleSend(textToSend, false, true); 
          }, 1000);
      } else if (isRateLimit) {
           // USER FRIENDLY FALLBACK FOR DEMO - Hides the "Quota Exceeded" ugliness
           const fallbackMessage = "⚠️ High System Traffic Detected.\n\nI am unable to process complex queries at this exact moment due to server load. \n\n**Immediate Safety Advice:**\n1. Stay in well-lit, populated areas.\n2. Share your live location with trusted contacts via the Profile tab.\n3. If you feel unsafe, press the SOS button immediately.";
           
           setMessages(prev => [...prev, { role: 'model', text: fallbackMessage, timestamp: new Date() }]);
      } else {
          console.warn("Chat API Error:", error);
          setMessages(prev => [...prev, { role: 'model', text: "Network connection issue. Please check your internet or try again.", timestamp: new Date() }]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleNearbySearch = async () => {
    const query = "Find the nearest police stations and hospitals relative to my location.";
    const userMessage: ChatMessage = { role: 'user', text: "Find help nearby.", timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const result = await getNearbySafetyPlaces(query, userLocation);
      let responseText = result.text || "No location data found.";
      
      setMessages(prev => [...prev, { 
        role: 'model', 
        text: responseText, 
        timestamp: new Date(),
        groundingChunks: result.chunks 
      }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'model', text: "Unable to search for nearby places at the moment.", timestamp: new Date() }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickTip = async () => {
    // Uses Flash Lite for speed
    const userMessage: ChatMessage = { role: 'user', text: "Quick safety advice.", timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const text = await getQuickSafetyAnswer("What should I do if I feel followed?");
      setMessages(prev => [...prev, { 
        role: 'model', 
        text: "⚡ FAST TIP: " + text, 
        timestamp: new Date()
      }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'model', text: "Stay safe and trust your instincts.", timestamp: new Date() }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeepStrategy = () => {
     const deepPrompt = "Analyze my current risk level based on typical late-night urban scenarios and suggest a comprehensive exit strategy.";
     setInput(deepPrompt);
     
     if (chatMode !== 'thinking') {
        setChatMode('thinking');
        setAutoSendTrigger(true); // Will trigger send in useEffect after mode switch
     } else {
        handleSend(deepPrompt);
     }
  };

  // Render Sources (Maps or Web)
  const renderGrounding = (chunks: any[]) => {
    if (!chunks || chunks.length === 0) return null;

    const webSources = chunks.filter(c => c.web?.uri);
    const mapSources = chunks.filter(c => c.maps?.uri);

    if (webSources.length === 0 && mapSources.length === 0) return null;

    return (
      <div className="mt-3 flex flex-wrap gap-2">
        {webSources.map((chunk, i) => (
           <a 
             key={`web-${i}`} 
             href={chunk.web.uri} 
             target="_blank" 
             rel="noopener noreferrer"
             className="flex items-center gap-1.5 bg-black/20 hover:bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-[#a8fbd3] transition-colors"
           >
             <Globe className="w-3 h-3" />
             <span className="max-w-[150px] truncate">{chunk.web.title || 'Web Source'}</span>
             <ExternalLink className="w-2.5 h-2.5 opacity-50" />
           </a>
        ))}
        {mapSources.map((chunk, i) => (
           <a 
             key={`map-${i}`} 
             href={chunk.maps.uri} 
             target="_blank" 
             rel="noopener noreferrer"
             className="flex items-center gap-1.5 bg-[#4fb7b3]/10 hover:bg-[#4fb7b3]/20 border border-[#4fb7b3]/30 rounded-lg px-3 py-2 text-xs text-[#4fb7b3] transition-colors"
           >
             <MapIcon className="w-3 h-3" />
             <span className="max-w-[150px] truncate">{chunk.maps.title || 'Map Location'}</span>
             <ExternalLink className="w-2.5 h-2.5 opacity-50" />
           </a>
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full relative z-10">
      {/* Header with Mode Toggle */}
      <div className="bg-black/20 backdrop-blur-xl p-4 pt-8 flex items-center justify-between border-b border-white/5 shadow-md">
        <div className="flex items-center gap-3">
           <button onClick={onBack} className="p-2 bg-white/5 rounded-full text-gray-400 hover:text-white">
             <ChevronLeft className="w-5 h-5" />
           </button>
           <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-colors ${chatMode === 'thinking' ? 'bg-gradient-to-br from-purple-600 to-indigo-600' : 'bg-gradient-to-br from-[#4fb7b3] to-[#637ab9]'}`}>
                 {chatMode === 'thinking' ? <BrainCircuit className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-white" />}
              </div>
              <div>
                <h3 className="font-heading font-bold text-white text-lg">Raksha Bot</h3>
                <p className="text-[10px] text-white/60 flex items-center gap-1 font-mono uppercase tracking-wider">
                  {chatMode === 'thinking' ? 'Gemini 3 Pro' : 'Gemini 2.5 Flash'}
                </p>
              </div>
           </div>
        </div>

        {/* Mode Toggle */}
        <button 
          onClick={() => setChatMode(prev => prev === 'standard' ? 'thinking' : 'standard')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[10px] font-bold uppercase tracking-wider transition-all ${
             chatMode === 'thinking' 
               ? 'bg-purple-500/20 border-purple-500 text-purple-400' 
               : 'bg-[#a8fbd3]/10 border-[#a8fbd3]/30 text-[#a8fbd3]'
          }`}
        >
          {chatMode === 'thinking' ? (
             <>Thinking Mode <BrainCircuit className="w-3 h-3" /></>
          ) : (
             <>Live Assist <Globe className="w-3 h-3" /></>
          )}
        </button>
      </div>

      {/* Messages */}
      <div 
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-6"
      >
        {messages.map((msg, idx) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={idx}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-gradient-to-br from-[#4fb7b3] to-[#4fb7b3]/80 text-black font-medium rounded-tr-none shadow-lg shadow-[#4fb7b3]/20'
                  : 'bg-black/40 backdrop-blur-md border border-white/10 text-gray-100 rounded-tl-none'
              }`}
            >
              <div className="whitespace-pre-wrap">{msg.text}</div>
              
              {/* Grounding Chips (Sources/Maps) */}
              {msg.role === 'model' && msg.groundingChunks && renderGrounding(msg.groundingChunks)}

              <div className={`text-[10px] mt-2 opacity-50 font-mono ${msg.role === 'user' ? 'text-black/60' : 'text-white/40'}`}>
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </motion.div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-black/40 backdrop-blur-md border border-white/10 p-4 rounded-2xl rounded-tl-none flex gap-2 items-center text-white/60 text-xs font-mono uppercase tracking-widest">
              {chatMode === 'thinking' ? (
                 <><BrainCircuit className="w-3 h-3 animate-pulse text-purple-400" /> Reasoning (32k Tokens)...</>
              ) : (
                 <><Loader2 className="w-3 h-3 animate-spin text-[#a8fbd3]" /> Processing...</>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      {!isLoading && messages.length < 5 && (
        <div className="px-4 pb-2 flex gap-2 overflow-x-auto no-scrollbar">
           {/* Flash Lite Action */}
           <button 
             onClick={handleQuickTip}
             className="flex items-center gap-1 bg-white/5 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full text-xs text-white whitespace-nowrap hover:bg-[#a8fbd3]/20 hover:border-[#a8fbd3]/50 transition-all"
           >
             <Zap className="w-3 h-3 text-[#a8fbd3]" /> Quick Answer
           </button>
           
           {/* Gemini 3 Pro Thinking Action */}
           <button 
             onClick={handleDeepStrategy}
             className="flex items-center gap-1 bg-white/5 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full text-xs text-white whitespace-nowrap hover:bg-purple-600/20 hover:border-purple-500/50 transition-all"
           >
             <BrainCircuit className="w-3 h-3 text-purple-400" /> Deep Strategy
           </button>

           <button 
             onClick={handleNearbySearch}
             className="flex items-center gap-1 bg-white/5 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full text-xs text-white whitespace-nowrap hover:bg-blue-500/20 hover:border-blue-500/50 transition-all"
           >
             <MapPin className="w-3 h-3 text-blue-400" /> Find Help
           </button>
        </div>
      )}

      {/* Input */}
      <div className="p-4 bg-black/20 backdrop-blur-xl border-t border-white/5">
        <div className="flex gap-2 items-center bg-black/40 border border-white/10 rounded-full px-4 py-2 focus-within:border-[#a8fbd3]/50 transition-colors">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={chatMode === 'thinking' ? "Ask a complex safety question..." : "Type a message..."}
            className="flex-1 bg-transparent text-white placeholder-white/30 text-sm focus:outline-none py-2"
          />
          <button
            onClick={() => handleSend()}
            disabled={isLoading || !input.trim()}
            className={`p-2 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg ${
               chatMode === 'thinking' 
               ? 'bg-purple-600 hover:bg-purple-500 shadow-purple-500/30' 
               : 'bg-[#4fb7b3] hover:bg-[#a8fbd3] shadow-[#4fb7b3]/30'
            }`}
          >
            <Send className="w-4 h-4 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIChat;
