import { useState } from 'react';
import { Heart, Brain, X, Send } from 'lucide-react';
import { useApp } from '../contexts/AppContext';

const moods = [
  { emoji: '😄', label: 'Great', score: 5, color: 'text-risk-green' },
  { emoji: '🙂', label: 'Good', score: 4, color: 'text-cyber-cyan' },
  { emoji: '😐', label: 'Okay', score: 3, color: 'text-risk-yellow' },
  { emoji: '😔', label: 'Low', score: 2, color: 'text-orange-400' },
  { emoji: '😢', label: 'Struggling', score: 1, color: 'text-risk-red' },
];

const aiResponses: Record<number, { message: string; tip: string }> = {
  5: { message: "That's wonderful! Your digital twin confirms your sleep and activity patterns are supporting great mental wellness today. 🌟", tip: "Keep it up! Consistency is key — try to maintain your current sleep schedule." },
  4: { message: "Good to hear you're doing well! Your vitals today look stable and your stress score is within a healthy range. 😊", tip: "Pro tip: A 10-minute mindfulness session before bed can sustain and improve your mood further." },
  3: { message: "It's okay to have okay days. Your stress score has been slightly elevated this week — that might be contributing. 🌿", tip: "MEDVERSE-X suggests a 20-minute walk today — your step count is below your 7-day average." },
  2: { message: "Thank you for sharing. Low mood is important data for your digital twin. I'm noting this pattern in your mental health log. 💙", tip: "Have you taken your Escitalopram today? Medication consistency is critical for mood stability. Also, consider reaching out to Dr. Malathi Krishnan." },
  1: { message: "I hear you, and it takes courage to acknowledge you're struggling. This is being flagged in your health record. 💙", tip: "Please consider calling iCall (9152987821) or Vandrevala Foundation (1860-2662-345) right now. You don't have to face this alone." },
};

export default function MentalHealthWidget() {
  const [open, setOpen] = useState(false);
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const { addNotification } = useApp();

  const handleSubmit = () => {
    if (selectedMood !== null) {
      setSubmitted(true);
      addNotification({
        type: 'info',
        title: 'Mood Check-in Recorded',
        message: `Your mood: "${moods.find((m) => m.score === selectedMood)?.label}" has been added to your digital twin health log.`,
        read: false,
      });
    }
  };

  const reset = () => {
    setSelectedMood(null);
    setNote('');
    setSubmitted(false);
  };

  const response = selectedMood !== null ? aiResponses[selectedMood] : null;

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-30 w-14 h-14 rounded-full bg-gradient-to-br from-cyber-violet to-purple-600 shadow-glow-violet flex items-center justify-center text-white hover:scale-110 transition-all duration-300 group"
        title="Mental Health Check-in"
      >
        <Heart size={22} className="group-hover:animate-pulse" />
        <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-risk-red text-white text-[9px] font-bold flex items-center justify-center">
          AI
        </div>
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-30 w-80 glass-card glow-border-violet animate-slide-in">
      <div className="flex items-center justify-between p-4 border-b border-slate-700/30">
        <div className="flex items-center gap-2">
          <Brain size={16} className="text-cyber-violet" />
          <span className="font-semibold text-sm text-slate-100">Mental Health Check-in</span>
        </div>
        <button onClick={() => setOpen(false)} className="p-1 rounded hover:bg-white/10 transition-colors">
          <X size={14} className="text-slate-400" />
        </button>
      </div>

      <div className="p-4">
        {!submitted ? (
          <>
            <p className="text-xs text-slate-400 mb-4">How are you feeling right now?</p>
            <div className="flex justify-between mb-4">
              {moods.map((m) => (
                <button
                  key={m.score}
                  onClick={() => setSelectedMood(m.score)}
                  className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-200 ${
                    selectedMood === m.score
                      ? 'bg-cyber-violet/20 border border-cyber-violet/40 scale-110'
                      : 'hover:bg-white/5'
                  }`}
                >
                  <span className="text-xl">{m.emoji}</span>
                  <span className={`text-[9px] font-medium ${m.color}`}>{m.label}</span>
                </button>
              ))}
            </div>

            {selectedMood !== null && response && (
              <div className="mb-3 p-3 rounded-lg bg-navy-900/60 border border-slate-700/30 animate-fade-in">
                <div className="flex items-start gap-2">
                  <Brain size={12} className="text-cyber-violet mt-0.5 shrink-0" />
                  <p className="text-xs text-slate-300 leading-relaxed">{response.message}</p>
                </div>
                <p className="text-xs text-cyber-cyan mt-2 italic">💡 {response.tip}</p>
              </div>
            )}

            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note (optional)..."
              rows={2}
              className="cyber-input text-xs resize-none mb-3"
            />

            <button
              onClick={handleSubmit}
              disabled={selectedMood === null}
              className={`w-full py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                selectedMood !== null
                  ? 'bg-cyber-violet/20 border border-cyber-violet/40 text-cyber-violet hover:bg-cyber-violet/30'
                  : 'bg-navy-700 text-slate-600 cursor-not-allowed'
              }`}
            >
              <Send size={12} />
              Log to Digital Twin
            </button>
          </>
        ) : (
          <div className="text-center py-4 animate-fade-in">
            <div className="text-3xl mb-2">{moods.find((m) => m.score === selectedMood)?.emoji}</div>
            <div className="text-sm font-semibold text-risk-green mb-1">Check-in Logged ✓</div>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">{response?.message}</p>
            <p className="text-xs text-cyber-cyan italic mb-4">💡 {response?.tip}</p>
            <button onClick={reset} className="text-xs text-slate-500 hover:text-slate-300 underline transition-colors">
              Check in again
            </button>
          </div>
        )}
      </div>

      <div className="px-4 pb-3 text-[10px] text-slate-600 text-center">
        Mental health data is part of your digital twin — confidential & encrypted
      </div>
    </div>
  );
}
