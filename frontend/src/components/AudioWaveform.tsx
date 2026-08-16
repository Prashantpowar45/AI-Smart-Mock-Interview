import React from 'react';

interface AudioWaveformProps {
  isRecording: boolean;
}

export const AudioWaveform: React.FC<AudioWaveformProps> = ({ isRecording }) => {
  if (!isRecording) return null;

  return (
    <div className="flex items-center justify-center gap-1 py-2 px-4 rounded-xl bg-red-500/10 border border-red-500/20">
      <span className="text-[10px] font-bold text-red-400 uppercase mr-2 tracking-wider">Live Mic Spectrum</span>
      <div className="flex items-end gap-1 h-5">
        {[40, 70, 30, 90, 60, 100, 45, 80, 50, 85, 65, 35].map((height, idx) => (
          <div
            key={idx}
            className="w-1 bg-gradient-to-t from-red-500 to-pink-400 rounded-full animate-pulse"
            style={{
              height: `${height}%`,
              animationDelay: `${idx * 0.1}s`,
              animationDuration: `${0.6 + (idx % 3) * 0.2}s`
            }}
          />
        ))}
      </div>
    </div>
  );
};
