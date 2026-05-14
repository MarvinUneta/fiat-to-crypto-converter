import React, { useState, useEffect } from 'react';
import { ArrowRightLeft, Loader2, AlertCircle } from 'lucide-react';

const FIAT_CURRENCIES = new Set([
  'aed', 'afn', 'all', 'amd', 'ang', 'aoa', 'ars', 'aud', 'awg', 'azn', 'bam', 'bbd', 'bdt', 'bgn', 'bhd', 'bif', 'bmd', 'bnd', 'bob', 'brl', 'bsd', 'btn', 'bwp', 'byn', 'bzd', 'cad', 'cdf', 'chf', 'clp', 'cny', 'cop', 'crc', 'cup', 'cve', 'czk', 'djf', 'dkk', 'dop', 'dzd', 'egp', 'ern', 'etb', 'eur', 'fjd', 'fkp', 'fok', 'gbp', 'gel', 'ggp', 'ghs', 'gip', 'gmd', 'gnf', 'gtq', 'gyd', 'hkd', 'hnl', 'hrk', 'htg', 'huf', 'idr', 'ils', 'imp', 'inr', 'iqd', 'irr', 'isk', 'jep', 'jmd', 'jod', 'jpy', 'kes', 'kgs', 'khr', 'kid', 'kmf', 'krw', 'kwd', 'kyd', 'kzt', 'lak', 'lbp', 'lkr', 'lrd', 'lsl', 'lyd', 'mad', 'mdl', 'mga', 'mkd', 'mmk', 'mnt', 'mop', 'mru', 'mur', 'mvr', 'mwk', 'mxn', 'myr', 'mzn', 'nad', 'ngn', 'nio', 'nok', 'npr', 'nzd', 'omr', 'pab', 'pen', 'pgk', 'php', 'pkr', 'pln', 'pyg', 'qar', 'ron', 'rsd', 'rub', 'rwf', 'sar', 'sbd', 'scr', 'sdg', 'sek', 'sgd', 'shp', 'sle', 'sll', 'sos', 'srd', 'ssp', 'stn', 'syp', 'szl', 'thb', 'tjs', 'tmt', 'tnd', 'top', 'try', 'ttd', 'tvd', 'twd', 'tzs', 'uah', 'ugx', 'usd', 'uyu', 'uzs', 'ves', 'vnd', 'vuv', 'wst', 'xaf', 'xcd', 'xdr', 'xof', 'xpf', 'yer', 'zar', 'zmw', 'zwl'
]);

export default function CurrencyConverter() {
  const [amount, setAmount] = useState('1');
  const [fromCurrency, setFromCurrency] = useState('php');
  const [toCurrency, setToCurrency] = useState('btc');
  const [isFiatToCrypto, setIsFiatToCrypto] = useState(true);
  
  const [exchangeRate, setExchangeRate] = useState(null);
  const [convertedAmount, setConvertedAmount] = useState(null);
  
  const [currencies, setCurrencies] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch available currencies on mount
  useEffect(() => {
    const fetchCurrencies = async () => {
      try {
        const response = await fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies.json');
        if (!response.ok) throw new Error('Failed to fetch currencies');
        const data = await response.json();
        setCurrencies(data);
      } catch (err) {
        setError('Unable to load currencies. Please check your connection.');
        console.error(err);
      }
    };
    
    fetchCurrencies();
  }, []);

  // Fetch exchange rate when amount, fromCurrency, or toCurrency changes
  useEffect(() => {
    // Prevent fetching if currencies are the same
    if (fromCurrency === toCurrency) {
      setExchangeRate(1);
      setConvertedAmount(amount);
      setError(null);
      return;
    }

    const fetchExchangeRate = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        // Fetch conversion rates for the fromCurrency
        const response = await fetch(
          `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${fromCurrency}.json`
        );
        
        if (!response.ok) {
          throw new Error('Failed to fetch exchange rate');
        }
        
        const data = await response.json();
        
        // The API returns an object where the key is the fromCurrency, containing rates
        const rate = data[fromCurrency][toCurrency];
        
        if (rate === undefined) {
          throw new Error('Conversion rate not found');
        }

        const parsedAmount = parseFloat(amount) || 0;
        setConvertedAmount(parsedAmount * rate);
        setExchangeRate(rate);
        
      } catch (err) {
        setError('Failed to calculate conversion. Please try again.');
        console.error(err);
        setConvertedAmount(null);
        setExchangeRate(null);
      } finally {
        setIsLoading(false);
      }
    };

    // Debounce the API call slightly to avoid spamming the API on rapid typing
    const timeoutId = setTimeout(() => {
      const parsedAmount = parseFloat(amount);
      if (!isNaN(parsedAmount) && parsedAmount > 0) {
        fetchExchangeRate();
      } else {
        setConvertedAmount(0);
        setExchangeRate(null);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [amount, fromCurrency, toCurrency]);

  const handleSwap = () => {
    setIsFiatToCrypto(!isFiatToCrypto);
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const fiatList = Object.entries(currencies).filter(([code]) => FIAT_CURRENCIES.has(code));
  const cryptoList = Object.entries(currencies).filter(([code]) => !FIAT_CURRENCIES.has(code));

  return (
    <div className="space-y-6">
      {/* Amount Input */}
      <div>
        <label htmlFor="amount" className="block text-sm font-semibold text-slate-300 mb-2">
          Amount
        </label>
        <div className="relative group">
          <input
            id="amount"
            type="number"
            min="0"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="block w-full bg-slate-950/50 border border-slate-700/80 rounded-2xl py-3.5 px-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-300 text-lg font-bold shadow-inner"
            placeholder="0.00"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 relative">
        {/* From Currency Dropdown */}
        <div className="flex-1">
          <label htmlFor="fromCurrency" className="block text-sm font-semibold text-slate-300 mb-2">
            From
          </label>
          <div className="relative group">
            <select
              id="fromCurrency"
              value={fromCurrency}
              onChange={(e) => setFromCurrency(e.target.value)}
              className="block w-full bg-slate-950/50 border border-slate-700/80 rounded-2xl py-3.5 pl-4 pr-10 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 appearance-none transition-all duration-300 font-medium cursor-pointer"
            >
              {(isFiatToCrypto ? fiatList : cryptoList).map(([code, name]) => (
                <option key={code} value={code} className="bg-slate-900 text-slate-100">
                  {code.toUpperCase()} - {name}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400 group-hover:text-indigo-400 transition-colors">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        {/* Swap Button */}
        <div className="flex flex-col justify-end h-full pt-7 z-10">
          <button
            type="button"
            onClick={handleSwap}
            className="flex items-center justify-center w-12 h-12 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full transition-all duration-300 hover:rotate-180 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-slate-900 shadow-[0_0_15px_rgba(79,70,229,0.5)]"
            aria-label="Swap currencies"
          >
            <ArrowRightLeft className="w-5 h-5" />
          </button>
        </div>

        {/* To Currency Dropdown */}
        <div className="flex-1">
          <label htmlFor="toCurrency" className="block text-sm font-semibold text-slate-300 mb-2">
            To
          </label>
          <div className="relative group">
            <select
              id="toCurrency"
              value={toCurrency}
              onChange={(e) => setToCurrency(e.target.value)}
              className="block w-full bg-slate-950/50 border border-slate-700/80 rounded-2xl py-3.5 pl-4 pr-10 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 appearance-none transition-all duration-300 font-medium cursor-pointer"
            >
              {(isFiatToCrypto ? cryptoList : fiatList).map(([code, name]) => (
                <option key={code} value={code} className="bg-slate-900 text-slate-100">
                  {code.toUpperCase()} - {name}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400 group-hover:text-indigo-400 transition-colors">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-200 px-4 py-3 rounded-2xl text-sm flex items-center gap-2 animate-in fade-in zoom-in duration-300">
          <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Result Display */}
      <div className="mt-8 pt-8 border-t border-slate-700/50">
        <div className="flex flex-col items-center justify-center min-h-[120px]">
          {isLoading ? (
            <div className="flex flex-col items-center space-y-3 text-indigo-400 animate-in fade-in duration-300">
              <Loader2 className="w-10 h-10 animate-spin" />
              <span className="text-sm font-medium tracking-wide">Fetching latest rates...</span>
            </div>
          ) : convertedAmount !== null ? (
            <div className="text-center w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
              <p className="text-slate-400 text-lg mb-2 font-medium">
                {amount} {fromCurrency.toUpperCase()} =
              </p>
              <h2 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight break-all">
                {convertedAmount.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{' '}
                <span className="text-2xl sm:text-3xl text-indigo-400 font-bold ml-1">
                  {toCurrency.toUpperCase()}
                </span>
              </h2>
              {exchangeRate && exchangeRate !== 1 && (
                <p className="text-slate-500 text-sm mt-4 font-medium bg-slate-950/50 py-2 px-4 rounded-full inline-block border border-slate-800">
                  1 {fromCurrency.toUpperCase()} = {exchangeRate.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 4,
                  })} {toCurrency.toUpperCase()}
                </p>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
