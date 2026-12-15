import { useMemo, useState } from 'react';
import Landing from './components/Landing.jsx';
import EstimatorForm from './components/EstimatorForm.jsx';
import ResultsDashboard from './components/ResultsDashboard.jsx';
import EstimateHistoryPage from './components/EstimateHistory.jsx';
import About from './components/About.jsx';
import { computeBudgets, computeEstimate, defaultInput } from './lib/estimator';
import { useHistory } from './lib/useHistory';
import { downloadPdf } from './lib/pdf';

const PAGES = [
  { id: 'home', label: 'Home' },
  { id: 'estimate', label: 'Estimate Project' },
  { id: 'results', label: 'Material Calculator' },
  { id: 'history', label: 'Estimate History' },
  { id: 'about', label: 'About' },
];

export default function App() {
  const [page, setPage] = useState('home');
  const [input, setInputState] = useState(defaultInput);
  const { history, save, remove, clear } = useHistory();

  const result = useMemo(() => {
    const r = computeEstimate(input);
    return { ...r, budgetOptions: computeBudgets(input, r) };
  }, [input]);

  const setInput = (u) => setInputState(u);

  const go = (p) => {
    setPage(p);
    window.scrollTo({ top: 0 });
  };

  const handleReset = () => {
    if (window.confirm('Reset the form to sample defaults? Your current entries will be lost.')) {
      setInputState(defaultInput());
      setPage('estimate');
    }
  };

  const handleSaveCurrent = (name) => {
    save({
      id: crypto.randomUUID(),
      name,
      savedAt: Date.now(),
      input,
      result,
    });
    go('history');
  };

  const handleOpenSaved = (est) => {
    setInputState(structuredClone(est.input));
    go('results');
  };

  return (
    <div>
      <header className="header">
        <div className="header-inner">
          <button className="brand" onClick={() => go('home')}>
            <span className="brand-badge">◧</span>
            BuildWise
          </button>
          <nav className="nav">
            {PAGES.map((n) => (
              <button key={n.id} className={page === n.id ? 'active' : ''} onClick={() => go(n.id)}>
                {n.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main>
        {page === 'home' && <Landing onStart={() => go('estimate')} />}
        {page === 'estimate' && (
          <EstimatorForm input={input} setInput={setInput} result={result} onCalculate={() => go('results')} onReset={handleReset} />
        )}
        {page === 'results' && (
          <ResultsDashboard
            input={input}
            result={result}
            onDownloadPdf={() =>
              downloadPdf({
                id: 'active',
                name: `${input.location.city || 'Construction'} Estimate`,
                savedAt: Date.now(),
                input,
                result,
              })
            }
          />
        )}
        {page === 'history' && (
          <EstimateHistoryPage
            history={history}
            canSave={result.totalCost > 0}
            onOpen={handleOpenSaved}
            onDelete={remove}
            onClearAll={clear}
            onSaveCurrent={handleSaveCurrent}
          />
        )}
        {page === 'about' && <About />}
      </main>

      <footer className="footer">
        <p className="name">BuildWise</p>
        <p>
          Preliminary estimates only, based on your inputs and sample assumptions. Not a professional quotation.
          Rates are entered by you — BuildWise never fetches live prices. History is stored only in this browser.
        </p>
      </footer>
    </div>
  );
}
