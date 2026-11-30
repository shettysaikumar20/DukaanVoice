import React from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function MicButton({
  isListening = false,
  isProcessing = false,
  onClick,
  size = 'large', // 'large' (dashboard center) or 'medium' (modal)
  showStatusText = true
}) {
  const { t } = useLanguage();

  const isLarge = size === 'large';

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative group flex items-center justify-center">
        
        {/* Outer glowing pulsing rings when active */}
        {isListening && (
          <>
            <div className="absolute inset-0 rounded-full bg-dukaan-saffron/20 animate-ping pointer-events-none scale-150" />
            <div className="absolute -inset-4 rounded-full border-2 border-dukaan-saffron/40 animate-pulse pointer-events-none" />
          </>
        )}

        {/* The tactile Mic Button */}
        <button
          type="button"
          onClick={onClick}
          disabled={isProcessing}
          aria-label={isListening ? 'Stop listening' : 'Start speaking voice transaction'}
          className={`relative z-10 flex items-center justify-center rounded-full transition-all duration-300 transform active:scale-95 ${
            isListening
              ? 'bg-gradient-to-tr from-amber-500 to-dukaan-saffron text-white shadow-mic-active scale-105'
              : 'bg-gradient-to-tr from-dukaan-green-dark via-dukaan-green to-dukaan-green-light text-white shadow-mic hover:scale-105 hover:shadow-dukaan-lg'
          } ${
            isLarge 
              ? 'w-28 h-28 sm:w-36 sm:h-36 md:w-40 md:h-40 border-4 border-white/90' 
              : 'w-20 h-20 sm:w-24 sm:h-24 border-2 border-white/80'
          }`}
        >
          {isProcessing ? (
            <div className="flex flex-col items-center gap-1">
              <div className="w-8 h-8 border-3 border-white border-t-transparent rounded-full animate-spin" />
            </div>
          ) : isListening ? (
            <div className="flex flex-col items-center">
              <Mic className={`${isLarge ? 'w-14 h-14 sm:w-16 sm:h-16' : 'w-9 h-9'} animate-pulse`} />
              {/* Realtime voice wave bars */}
              <div className="flex items-center gap-1 mt-2">
                <span className="w-1.5 h-3 bg-white rounded-full voice-bar" />
                <span className="w-1.5 h-5 bg-white rounded-full voice-bar" />
                <span className="w-1.5 h-4 bg-white rounded-full voice-bar" />
                <span className="w-1.5 h-6 bg-white rounded-full voice-bar" />
                <span className="w-1.5 h-3 bg-white rounded-full voice-bar" />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <Mic className={`${isLarge ? 'w-14 h-14 sm:w-16 sm:h-16 text-dukaan-saffron' : 'w-8 h-8 text-dukaan-saffron'} group-hover:scale-110 transition-transform`} />
              <span className={`font-bold tracking-wide uppercase mt-1 ${isLarge ? 'text-xs text-emerald-100' : 'text-[10px]'}`}>
                {t('mic_idle')}
              </span>
            </div>
          )}
        </button>
      </div>

      {showStatusText && (
        <div className="text-center mt-4">
          <p className="text-base sm:text-lg font-bold text-dukaan-green">
            {isProcessing ? t('mic_processing') : isListening ? t('mic_listening') : t('mic_instruction')}
          </p>
          <p className="text-xs text-dukaan-muted mt-0.5">
            {isListening ? 'बोलना समाप्त करने के लिए फिर से दबाएं' : 'Hindi, Hinglish, Telugu or English'}
          </p>
        </div>
      )}
    </div>
  );
}
