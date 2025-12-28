import React from 'react';
import { ChatMessage, MessageRole } from '../types';
import { Scale, User, AlertTriangle, ExternalLink, Bot } from 'lucide-react';
import MarkdownRenderer from './MarkdownRenderer';

interface ChatMessageBubbleProps {
  message: ChatMessage;
}

const ChatMessageBubble: React.FC<ChatMessageBubbleProps> = ({ message }) => {
  const isUser = message.role === MessageRole.USER;
  const isError = message.isError;

  return (
    <div className={`flex w-full mb-8 group ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[90%] md:max-w-[80%] gap-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center shadow-sm border ${
          isUser 
            ? 'bg-white border-stone-200 text-stone-600' 
            : isError 
              ? 'bg-red-50 border-red-100 text-red-600' 
              : 'bg-emerald-600 border-emerald-500 text-white'
        }`}>
          {isUser ? <User size={18} /> : isError ? <AlertTriangle size={18} /> : <Scale size={18} />}
        </div>

        {/* Content */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} min-w-0 flex-1`}>
          <div className={`px-6 py-4 rounded-2xl shadow-sm text-[15px] leading-relaxed w-fit max-w-full ${
            isUser 
              ? 'bg-stone-800 text-white rounded-tr-sm' 
              : isError
                ? 'bg-red-50 text-red-800 border border-red-100 rounded-tl-sm'
                : 'bg-white text-stone-800 border border-stone-100 rounded-tl-sm shadow-md'
          }`}>
            {isUser ? (
              <p className="whitespace-pre-wrap">{message.text}</p>
            ) : (
              <>
                <MarkdownRenderer content={message.text} />
                
                {/* Sources Section */}
                {message.sources && message.sources.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-stone-100">
                    <p className="text-xs font-bold text-stone-400 mb-3 uppercase tracking-wider flex items-center gap-1">
                      <ExternalLink size={10} />
                      Verified Sources
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {message.sources.map((source, idx) => (
                        <a 
                          key={idx}
                          href={source.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-xs bg-stone-50 hover:bg-emerald-50 text-stone-600 hover:text-emerald-700 px-3 py-2 rounded-lg border border-stone-200 hover:border-emerald-200 transition-all group/link"
                          title={source.title}
                        >
                          <div className="bg-white p-1 rounded-md border border-stone-100 group-hover/link:border-emerald-100 text-stone-400 group-hover/link:text-emerald-600">
                             <ExternalLink size={10} />
                          </div>
                          <span className="truncate font-medium">{source.title || 'Source link'}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
          <span className={`text-[11px] font-medium text-stone-400 mt-2 px-1 opacity-0 group-hover:opacity-100 transition-opacity ${isUser ? 'text-right' : 'text-left'}`}>
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

      </div>
    </div>
  );
};

export default ChatMessageBubble;