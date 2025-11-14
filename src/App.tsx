import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { TopNav } from '@/components/TopNav';
import { Home } from '@/routes/Home';
import { SetManager } from '@/features/editor/SetManager';
import { initializeStorage } from '@/lib/storage';

function App() {
  useEffect(() => {
    initializeStorage();
  }, []);

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-light-bg-secondary dark:bg-dark-bg">
        <TopNav />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/sets" element={<SetManager onBack={() => window.history.back()} />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
