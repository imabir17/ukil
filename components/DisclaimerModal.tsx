import React from 'react';
import { ShieldCheck, ArrowRight } from 'lucide-react';

interface DisclaimerModalProps {
  onAccept: () => void;
}

const DisclaimerModal: React.FC<DisclaimerModalProps> = ({ onAccept }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in duration-300 ring-1 ring-black/5">
        <div className="bg-emerald-600 px-8 py-8 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-emerald-500 to-transparent opacity-50"></div>
          <div className="relative z-10">
            <div className="w-16 h-16 bg-white/20 rounded-2xl rotate-3 flex items-center justify-center mx-auto mb-4 backdrop-blur-sm border border-white/30 text-white">
              <ShieldCheck size={32} />
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Legal Disclaimer</h2>
            <p className="text-emerald-100 mt-2 text-sm font-medium">Read carefully before proceeding</p>
          </div>
        </div>
        
        <div className="p-8 space-y-6">
          <div className="text-[15px] leading-relaxed text-stone-600 space-y-4">
            <p className="font-medium text-stone-900">
              Welcome to <strong>Ukil</strong>. Before we begin, please acknowledge the following:
            </p>
            <div className="bg-stone-50 rounded-xl p-5 border border-stone-100 space-y-3">
              <div className="flex gap-3 items-start">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                <p>This AI service <strong>does not</strong> constitute professional legal advice.</p>
              </div>
              <div className="flex gap-3 items-start">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                <p>No attorney-client relationship is formed through this interaction.</p>
              </div>
              <div className="flex gap-3 items-start">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                <p>Always verify information with a qualified Advocate for actual legal proceedings.</p>
              </div>
            </div>
          </div>
          
          <button
            onClick={onAccept}
            className="w-full group flex items-center justify-center gap-2 bg-stone-900 hover:bg-black text-white py-4 px-6 rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl active:scale-[0.99]"
          >
            I Understand & Accept
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DisclaimerModal;