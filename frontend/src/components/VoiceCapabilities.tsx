import { Mic, Globe, Cpu, History, Volume2, Sparkles } from 'lucide-react';

export default function VoiceCapabilities() {
  return (
    <section id="voice" className="relative bg-[#0a0a09] py-32 overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary-900/10 rounded-full blur-[120px] pointer-events-none translate-x-1/3 -translate-y-1/3" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-primary-600/5 rounded-full blur-[150px] pointer-events-none -translate-x-1/2 translate-y-1/2" />
      
      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] opacity-[0.02]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-20 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="inline-flex items-center px-4 py-2 bg-white/5 rounded-full border border-white/10 mb-6 backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-primary-400 mr-2" />
            <span className="text-sm text-primary-300 font-medium tracking-wide tracking-widest uppercase">Sarvam AI Integration</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-medium text-white mb-6 tracking-tight">
            Speak Your Mind,<br />
            <span className="italic font-serif text-primary-400">Naturally in Regional Dialects</span>
          </h2>
          <p className="text-lg text-gray-400 font-light leading-relaxed">
            Experience next-generation voice interactions. Equipped with native Indian-language models, Legal Saathi understands subtle accents and local nuances, making legal consultations effortless.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Feature 1 */}
          <div className="group relative p-8 bg-gradient-to-br from-[#151413] to-[#0a0a09] border border-white/5 rounded-3xl hover:border-primary-500/30 transition-all duration-500 overflow-hidden shadow-2xl hover:shadow-[0_0_40px_rgba(197,149,91,0.1)]">
            <div className="absolute inset-0 bg-primary-500/0 opacity-0 group-hover:opacity-10 transition-opacity duration-500 rounded-3xl" />
            <div className="w-14 h-14 bg-primary-900/30 border border-primary-500/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 shadow-inner">
              <Mic className="w-6 h-6 text-primary-400" />
            </div>
            <h3 className="text-xl font-medium text-white mb-3">Intelligent Silence Detection</h3>
            <p className="text-gray-400 text-sm leading-relaxed font-light">
              Don't worry about manually clicking buttons. Our advanced Web Audio API automatically detects when you've finished speaking, seamlessly routing your query to our bot.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="group relative p-8 bg-gradient-to-br from-[#151413] to-[#0a0a09] border border-white/5 rounded-3xl hover:border-primary-500/30 transition-all duration-500 overflow-hidden shadow-2xl hover:shadow-[0_0_40px_rgba(197,149,91,0.1)]">
            <div className="absolute inset-0 bg-primary-500/0 opacity-0 group-hover:opacity-10 transition-opacity duration-500 rounded-3xl" />
            <div className="w-14 h-14 bg-primary-900/30 border border-primary-500/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 shadow-inner">
              <Volume2 className="w-6 h-6 text-primary-400" />
            </div>
            <h3 className="text-xl font-medium text-white mb-3">Indian-Accent Readouts</h3>
            <p className="text-gray-400 text-sm leading-relaxed font-light">
              Powered by Sarvam AI TTS, hear document analyses vividly explained through natural, localized voice models that sound comfortingly human.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="group relative p-8 bg-gradient-to-br from-[#151413] to-[#0a0a09] border border-white/5 rounded-3xl hover:border-primary-500/30 transition-all duration-500 overflow-hidden shadow-2xl hover:shadow-[0_0_40px_rgba(197,149,91,0.1)]">
            <div className="absolute inset-0 bg-primary-500/0 opacity-0 group-hover:opacity-10 transition-opacity duration-500 rounded-3xl" />
            <div className="w-14 h-14 bg-primary-900/30 border border-primary-500/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 shadow-inner">
              <History className="w-6 h-6 text-primary-400" />
            </div>
            <h3 className="text-xl font-medium text-white mb-3">Persisted History</h3>
            <p className="text-gray-400 text-sm leading-relaxed font-light">
              Just like ChatGPT, your multi-language voice exchanges and documents are gracefully saved locally, ensuring your insights are never lost across sessions.
            </p>
          </div>
        </div>

        {/* Big visualization */}
        <div className="mt-12 bg-[#151413]/50 backdrop-blur-xl border border-white/5 rounded-3xl p-8 md:p-12 relative overflow-hidden group">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-gradient-to-r from-transparent via-primary-500/5 to-transparent skew-x-12 translate-x-[-150%] group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out" />
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
            <div className="md:w-1/2 space-y-4">
              <h3 className="text-2xl font-medium text-white">Client-Side Media Processing</h3>
              <p className="text-gray-400 font-light text-sm leading-relaxed max-w-md">
                We handle intensive processing right in your browser. Microphone `.webm` fragments are natively compiled and transformed to high-fidelity `.wav` signals, ensuring fast cross-browser compatibility before it even hits our API.
              </p>
            </div>
            <div className="md:w-1/2 flex justify-center">
              <div className="relative w-64 h-32 flex items-center justify-center gap-1.5 isolate">
                {/* Simulated audio waveform */}
                {[...Array(20)].map((_, i) => (
                  <div
                    key={i}
                    className="w-2 rounded-full bg-primary-500/50"
                    style={{
                      height: `${Math.random() * 80 + 20}%`,
                      animation: `pulse ${Math.random() * 1 + 0.5}s infinite alternate`
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes pulse {
          0% { opacity: 0.3; transform: scaleY(0.5); }
          100% { opacity: 1; transform: scaleY(1); }
        }
      `}} />
    </section>
  );
}
