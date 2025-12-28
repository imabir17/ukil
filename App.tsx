import React, { useState, useRef, useEffect } from 'react';
import { Send, Scale, Plus, Sparkles, BookOpen, MessageSquare } from 'lucide-react';
import { ChatMessage, MessageRole } from './types';
import { initializeChat, sendMessageStream } from './services/geminiService';
import { QUICK_PROMPTS } from './constants';
import ChatMessageBubble from './components/ChatMessageBubble';
import DisclaimerModal from './components/DisclaimerModal';

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasAcceptedDisclaimer, setHasAcceptedDisclaimer] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    initializeChat();
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Adjust textarea height
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 120) + 'px';
    }
  }, [inputText]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: MessageRole.USER,
      text: text.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);
    if (inputRef.current) inputRef.current.style.height = 'auto';

    // Create placeholder for AI response
    const botMessageId = (Date.now() + 1).toString();
    const botMessagePlaceholder: ChatMessage = {
      id: botMessageId,
      role: MessageRole.MODEL,
      text: '', // Starts empty
      timestamp: new Date(),
    };
    
    setMessages((prev) => [...prev, botMessagePlaceholder]);

    try {
      await sendMessageStream(
        text, 
        (chunk) => {
          setMessages((prev) => 
            prev.map((msg) => 
              msg.id === botMessageId 
                ? { ...msg, text: msg.text + chunk } 
                : msg
            )
          );
        },
        (sources) => {
          setMessages((prev) => 
            prev.map((msg) => 
              msg.id === botMessageId 
                ? { ...msg, sources: sources } 
                : msg
            )
          );
        }
      );
    } catch (error: any) {
      console.error("Chat Error:", error);
      
      let errorMessage = "I'm sorry, I encountered an error accessing the legal database. Please try again.";
      const errStr = error?.toString() || "";
      
      if (errStr.includes("SAFETY") || errStr.includes("blocked")) {
        errorMessage = "I cannot answer this query because it may violate safety guidelines regarding sensitive content.";
      } else if (errStr.includes("429") || errStr.includes("Quota") || errStr.includes("Resource exhausted")) {
        errorMessage = "The system is currently experiencing high traffic. Please try again in a few moments.";
      } else if (errStr.includes("Network") || errStr.includes("fetch") || !navigator.onLine) {
        errorMessage = "Network connection error. Please check your internet connection and try again.";
      }

      setMessages((prev) => 
        prev.map((msg) => 
          msg.id === botMessageId 
            ? { ...msg, text: errorMessage, isError: true } 
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(inputText);
    }
  };

  const startNewConsultation = () => {
    const resetChat = () => {
      setMessages([]);
      setInputText('');
      setIsLoading(false);
      initializeChat();
      setTimeout(() => inputRef.current?.focus(), 100);
    };

    if (messages.length > 0) {
      if (window.confirm('Start a new consultation? This will clear the current conversation.')) {
        resetChat();
      }
    } else {
      resetChat();
    }
  };

  return (
    <div className="flex h-full relative bg-stone-50 overflow-hidden font-sans">
      
      {/* Disclaimer Modal */}
      {!hasAcceptedDisclaimer && (
        <DisclaimerModal onAccept={() => setHasAcceptedDisclaimer(true)} />
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full w-full min-w-0 relative">
        
        {/* Glass Header */}
        <div className="absolute top-0 left-0 right-0 z-10 glass-header border-b border-white/20 h-16 flex items-center justify-between px-4 md:px-6 shadow-sm">
          <div className="flex items-center gap-3">
             <div className="bg-emerald-600 text-white p-2 rounded-xl shadow-lg shadow-emerald-600/20">
               <Scale size={20} />
             </div>
             <div>
               <h1 className="font-bold text-lg text-stone-800 tracking-tight leading-tight">Ukil AI</h1>
               <p className="text-[10px] font-medium text-emerald-600 uppercase tracking-wider">Legal Assistant</p>
             </div>
          </div>
          
          <button 
            onClick={startNewConsultation}
            className="flex items-center gap-2 text-stone-600 hover:text-emerald-700 hover:bg-emerald-50/80 px-4 py-2 rounded-xl transition-all text-sm font-semibold border border-transparent hover:border-emerald-100"
            title="Start New Consultation"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">New Consultation</span>
          </button>
        </div>

        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto pt-20 pb-4 px-4 md:px-8 space-y-6 scrollbar-hide bg-stone-50">
          {messages.length === 0 ? (
            <div className="min-h-full flex flex-col items-center justify-center text-center max-w-5xl mx-auto py-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
              
              <div className="mb-6 relative">
                 <div className="absolute inset-0 bg-emerald-200 blur-3xl opacity-20 rounded-full animate-pulse"></div>
                 <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-xl shadow-stone-200/50 relative border border-stone-100">
                    <Scale size={40} className="text-emerald-600" />
                 </div>
              </div>

              <h1 className="text-2xl md:text-3xl font-bold text-stone-800 mb-3 tracking-tight">
                How can I help you today?
              </h1>
              <p className="text-stone-500 mb-8 max-w-lg text-base leading-relaxed">
                Specialized in Bangladeshi Law. Ask about Penal Codes, file reports, or clarify legal procedures.
              </p>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 w-full px-4 max-w-4xl">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt.id}
                    onClick={() => handleSendMessage(prompt.prompt)}
                    className="flex flex-col gap-2 p-3 bg-white hover:bg-emerald-50/50 border border-stone-200 hover:border-emerald-200 rounded-xl transition-all shadow-sm hover:shadow-md text-left group h-full"
                  >
                    <div className="flex items-center justify-between w-full">
                       <div className="bg-stone-50 group-hover:bg-white p-1.5 rounded-md text-stone-400 group-hover:text-emerald-600 transition-colors border border-stone-100">
                         {prompt.id.includes('gd') ? <BookOpen size={14} /> : 
                          prompt.id.includes('cyber') ? <Sparkles size={14} /> : <MessageSquare size={14} />}
                       </div>
                    </div>
                    <div>
                      <span className="block text-sm font-semibold text-stone-800 group-hover:text-emerald-900 mb-0.5 line-clamp-1">
                        {prompt.label}
                      </span>
                      <span className="block text-[10px] text-stone-400 leading-relaxed line-clamp-2">
                        {prompt.prompt}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto w-full pb-48">
              {messages.map((msg) => (
                <ChatMessageBubble key={msg.id} message={msg} />
              ))}
              {isLoading && (
                 <div className="flex w-full mb-8 justify-start animate-pulse">
                    <div className="flex max-w-[85%] gap-4">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-emerald-600 text-white shadow-sm border border-emerald-500">
                           <Scale size={18} />
                        </div>
                         <div className="px-6 py-5 bg-white border border-stone-100 rounded-2xl rounded-tl-sm shadow-md flex items-center gap-3">
                            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                         </div>
                    </div>
                 </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-stone-50 via-stone-50 to-transparent pt-12 pb-6 px-4 z-20">
          <div className="max-w-3xl mx-auto relative group">
            <div className="absolute inset-0 bg-emerald-500/5 rounded-3xl blur-xl group-hover:bg-emerald-500/10 transition-colors duration-500"></div>
            <div className="relative bg-white rounded-3xl shadow-xl shadow-stone-200/50 border border-stone-200 flex flex-col transition-shadow hover:shadow-2xl hover:shadow-stone-200/60 hover:border-emerald-100">
              <textarea
                ref={inputRef}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Describe an incident or ask about a law..."
                className="w-full bg-transparent text-stone-800 placeholder:text-stone-400 rounded-3xl pl-6 pr-14 py-4 focus:outline-none resize-none max-h-40 min-h-[60px]"
                rows={1}
                style={{ overflow: 'hidden' }}
              />
              <div className="absolute right-2 bottom-2">
                 <button
                  onClick={() => handleSendMessage(inputText)}
                  disabled={!inputText.trim() || isLoading}
                  className="p-3 bg-stone-900 hover:bg-emerald-600 disabled:bg-stone-200 disabled:text-stone-400 text-white rounded-2xl transition-all shadow-md active:scale-95"
                >
                  <Send size={18} className={isLoading ? 'opacity-0' : 'opacity-100'} />
                  {isLoading && <div className="absolute inset-0 flex items-center justify-center"><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div></div>}
                </button>
              </div>
            </div>
            <p className="text-center text-[11px] font-medium text-stone-400 mt-3 flex justify-center items-center gap-1.5">
               <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/50"></span>
               AI can make mistakes. Verify with a professional.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;