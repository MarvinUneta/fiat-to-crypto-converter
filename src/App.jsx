import React from 'react';
import CurrencyConverter from './components/CurrencyConverter';

function App() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-slate-950">
      {/* Background ambient light effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600 rounded-full mix-blend-screen filter blur-[128px] opacity-20 animate-blob"></div>
      <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-purple-600 rounded-full mix-blend-screen filter blur-[128px] opacity-20 animate-blob animation-delay-2000"></div>

      <div className="max-w-md w-full bg-slate-900/60 backdrop-blur-xl rounded-3xl shadow-2xl shadow-indigo-900/20 p-6 sm:p-8 border border-slate-700/50 relative z-10">
        <h1 className="text-3xl font-extrabold text-center mb-2 bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
          Currency Converter
        </h1>
        <p className="text-slate-400 text-center text-sm mb-8 font-medium">
          Fast, accurate, and completely free.
        </p>
        
        <CurrencyConverter />
      </div>
    </div>
  );
}

export default App;
