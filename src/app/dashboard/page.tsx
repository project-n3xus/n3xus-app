'use client';
import { useState } from 'react';

export default function N3xusConsole() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const runMatchingEngine = async () => {
    setLoading(true);
    setResult(null);
    try {
      const response = await fetch('/api/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ startupId: 's_demo' }), // Testing our seeded target profile
      });
      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-8 font-sans">
      {/* Header Panel */}
      <header className="border-b border-slate-800 pb-4 mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
          PROJECT N3XUS
        </h1>
        <p className="text-sm text-slate-400">Autonomous Innovation Network Engine // Cradle Framework MVP</p>
      </header>

      {/* Primary Workspace split screen */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Side: Active Context Data Registry */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h2 className="text-lg font-bold mb-4 text-cyan-400">Target Ecosystem Entity</h2>
          <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="font-mono text-xs text-slate-500">ID: s_demo</span>
              <span className="px-2 py-0.5 bg-cyan-500/10 text-cyan-400 text-xs rounded border border-cyan-500/20 font-semibold">DeepTech</span>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">NexaVision AI</h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              "Building specialized automated application logic utilizing state-of-the-art generative AI and LLM multi-agent orchestration structures."
            </p>
          </div>
          
          <button
            onClick={runMatchingEngine}
            disabled={loading}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold py-3 px-4 rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider text-sm shadow-lg shadow-cyan-500/10"
          >
            {loading ? 'Executing N3xus Hybrid Query...' : 'Run Constraint-Aware Match Engine'}
          </button>
        </div>

        {/* Right Side: Real-time System Output Presentation */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold mb-4 text-blue-400">System Recommendation Engine</h2>
            
            {!result && !loading && (
              <div className="h-48 flex items-center justify-center border border-dashed border-slate-800 rounded-lg text-slate-500 text-sm">
                Awaiting engine execution trigger...
              </div>
            )}

            {loading && (
              <div className="h-48 flex flex-col items-center justify-center gap-3">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400"></div>
                <p className="text-xs text-slate-400 font-mono">Traversing graph structures & validating constraint vectors...</p>
              </div>
            )}

            {result && (
              <div className="space-y-6 animate-fadeIn">
                <div className="p-4 bg-slate-950 rounded-lg border border-slate-800">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <span className="text-xs font-mono text-slate-500">RECOMMENDED MENTOR</span>
                      <h4 className="text-2xl font-bold text-white">{result.mentorName}</h4>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-mono text-slate-500">SEMANTIC FIT</span>
                      <p className="text-xl font-black text-emerald-400">{result.matchScore}%</p>
                    </div>
                  </div>

                  {/* Slot Utilization Display Component */}
                  <div className="mt-4 pt-4 border-t border-slate-900 flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-mono">Network Slot Capacity:</span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-200">{result.activeSlots} / {result.totalSlots} Slots Used</span>
                      <div className="flex gap-1">
                        {[...Array(result.totalSlots)].map((_, i) => (
                          <span 
                            key={i} 
                            className={`h-2 w-4 rounded-sm ${i < result.activeSlots ? 'bg-amber-500' : 'bg-slate-700'}`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* AI Justification Grounded Section */}
                <div className="p-4 bg-slate-950 rounded-lg border border-slate-800">
                  <span className="text-xs font-mono text-cyan-400 block mb-2">✦ N3XUS AGENT REASONING PROFILE</span>
                  <p className="text-sm text-slate-300 leading-relaxed font-serif italic">
                    "{result.aiJustification}"
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="text-[10px] font-mono text-slate-600 mt-4 text-center border-t border-slate-850 pt-2">
            Project N3xus v1.0.0 // Powered by Cloud Spanner Graph + Google ADK
          </div>
        </div>

      </div>
    </div>
  );
}
