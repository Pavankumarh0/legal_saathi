import { Layers, Zap, Server, Code2, Globe2, ShieldCheck } from 'lucide-react';

export default function TechStack() {
  return (
    <section id="tech-stack" className="relative bg-[#FDFBF7] py-32 overflow-hidden text-brand-dark">
      {/* Background accents */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary-100 rounded-full blur-[100px] pointer-events-none translate-x-1/2 -translate-y-1/2 opacity-60" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-primary-50 rounded-full blur-[100px] pointer-events-none -translate-x-1/2 translate-y-1/4" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h2 className="text-4xl md:text-5xl font-medium mb-6 tracking-tight text-brand-dark">
            Architecture of <span className="italic font-serif text-primary-700">Legal Saathi</span>
          </h2>
          <p className="text-lg text-gray-600 font-light leading-relaxed">
            Built using modern, scalable, and secure technologies tailored to process complex legal linguistics and high-capacity data arrays instantly.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          
          {/* Next.js Frontend */}
          <div className="bg-white/60 backdrop-blur-xl border border-primary-900/5 p-8 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 group hover:-translate-y-1 relative overflow-hidden flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-50 to-primary-100 rounded-2xl flex items-center justify-center mb-6 text-primary-600 shadow-sm border border-primary-200 border-opacity-50">
              <Layers className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-medium tracking-tight mb-3">Modern Frontend</h3>
            <p className="text-gray-600 font-light text-sm leading-relaxed">
              Powered by <strong>Next.js 14 App Router</strong> and <strong>React</strong> for exceptional performance, seamless rendering, and a state-of-the-art developer experience with TypeScript.
            </p>
          </div>

          {/* NestJS Backend */}
          <div className="bg-white/60 backdrop-blur-xl border border-primary-900/5 p-8 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 group hover:-translate-y-1 relative overflow-hidden flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-50 to-primary-100 rounded-2xl flex items-center justify-center mb-6 text-primary-600 shadow-sm border border-primary-200 border-opacity-50">
              <Server className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-medium tracking-tight mb-3">Robust Backend</h3>
            <p className="text-gray-600 font-light text-sm leading-relaxed">
              A highly modular and scalable <strong>NestJS</strong> service architecture securely manages REST endpoints, handling file streams, user sessions, and API chaining perfectly.
            </p>
          </div>

          {/* AI Core */}
          <div className="bg-white/60 backdrop-blur-xl border border-primary-900/5 p-8 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 group hover:-translate-y-1 relative overflow-hidden flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-50 to-primary-100 rounded-2xl flex items-center justify-center mb-6 text-primary-600 shadow-sm border border-primary-200 border-opacity-50">
              <Zap className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-medium tracking-tight mb-3">Dual AI Brain</h3>
            <p className="text-gray-600 font-light text-sm leading-relaxed">
              Combining the analytical power of <strong>OpenAI</strong> for deep legal comprehension and <strong>Sarvam AI</strong> for flawless native Indian STT/TTS routing.
            </p>
          </div>

        </div>

        {/* Banner */}
        <div className="mt-16 bg-brand-dark rounded-3xl p-1 relative overflow-hidden shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-r from-primary-600/30 via-transparent to-primary-600/30 mix-blend-overlay" />
          <div className="bg-brand-dark rounded-[22px] px-8 py-10 md:py-16 border border-white/10 relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="md:w-2/3">
              <h4 className="text-2xl md:text-3xl font-medium text-white mb-4 tracking-tight">Enterprise-Grade Security</h4>
              <p className="text-gray-400 font-light leading-relaxed">
                By utilizing memory-first local caching and strict server-side document parsing mechanisms, none of your sensitive legal texts are permanently logged in centralized databases. It's rapid, ephemeral, and fully encrypted.
              </p>
            </div>
            <div className="hidden md:flex flex-1 justify-end">
               <div className="w-24 h-24 bg-primary-900/30 rounded-full border border-primary-500/20 flex items-center justify-center shadow-[0_0_30px_rgba(197,149,91,0.2)]">
                 <ShieldCheck className="w-12 h-12 text-primary-400" />
               </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
