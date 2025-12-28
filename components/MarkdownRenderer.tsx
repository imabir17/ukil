import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownRendererProps {
  content: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  return (
    <div className="prose prose-sm prose-slate max-w-none dark:prose-invert">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          ul: ({node, ...props}) => <ul className="list-disc pl-4 mb-2 space-y-1" {...props} />,
          ol: ({node, ...props}) => <ol className="list-decimal pl-4 mb-2 space-y-1" {...props} />,
          li: ({node, ...props}) => <li className="mb-0.5" {...props} />,
          p: ({node, ...props}) => <p className="mb-2 leading-relaxed" {...props} />,
          strong: ({node, ...props}) => <strong className="font-bold text-slate-900" {...props} />,
          h1: ({node, ...props}) => <h1 className="text-xl font-bold mb-2 mt-4" {...props} />,
          h2: ({node, ...props}) => <h2 className="text-lg font-bold mb-2 mt-3" {...props} />,
          h3: ({node, ...props}) => <h3 className="text-md font-bold mb-1 mt-2" {...props} />,
          blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-slate-300 pl-4 italic my-2 text-slate-600" {...props} />,
          
          // Table support
          table: ({node, ...props}) => (
            <div className="overflow-x-auto my-4 rounded-lg border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200" {...props} />
            </div>
          ),
          thead: ({node, ...props}) => <thead className="bg-slate-50" {...props} />,
          tbody: ({node, ...props}) => <tbody className="bg-white divide-y divide-slate-200" {...props} />,
          tr: ({node, ...props}) => <tr className="hover:bg-slate-50/50 transition-colors" {...props} />,
          th: ({node, ...props}) => <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider" {...props} />,
          td: ({node, ...props}) => <td className="px-4 py-3 text-sm text-slate-600 whitespace-pre-wrap" {...props} />,

          // Code block support
          // We use specific CSS selectors on 'pre' to override the default 'code' styling when inside a block
          pre: ({node, ...props}) => (
            <pre 
              className="bg-slate-800 text-slate-100 p-4 rounded-lg overflow-x-auto my-4 text-sm font-mono shadow-sm [&>code]:bg-transparent [&>code]:p-0 [&>code]:text-inherit [&>code]:border-none" 
              {...props} 
            />
          ),
          code: ({node, className, children, ...props}: any) => (
            <code 
              className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded text-sm font-mono border border-slate-200" 
              {...props}
            >
              {children}
            </code>
          )
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;