import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import EpkList from './components/EpkList';
import EpkWizard from './components/EpkWizard';
import EpkPreview from './components/EpkPreview';
import { LayoutDashboard, Users, Settings, Music } from 'lucide-react';

const Sidebar = () => (
  <div className="w-64 bg-zinc-900 text-white min-h-screen p-4 hidden md:flex flex-col">
    <div className="mb-8 px-2 flex items-center gap-2">
      <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center font-bold">A</div>
      <span className="text-xl font-bold tracking-tight">Artispreneur</span>
    </div>
    
    <nav className="space-y-1">
      <Link to="/app/dashboard" className="flex items-center px-3 py-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-md transition-colors">
        <LayoutDashboard className="w-5 h-5 mr-3" />
        Dashboard
      </Link>
       <Link to="/app/epk" className="flex items-center px-3 py-2 bg-red-600/10 text-red-500 rounded-md font-medium transition-colors">
        <Users className="w-5 h-5 mr-3" />
        EPK Generator
      </Link>
      <Link to="/app/music" className="flex items-center px-3 py-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-md transition-colors">
        <Music className="w-5 h-5 mr-3" />
        Releases
      </Link>
      <div className="mt-auto pt-10">
        <Link to="/settings" className="flex items-center px-3 py-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-md transition-colors">
            <Settings className="w-5 h-5 mr-3" />
            Settings
        </Link>
      </div>
    </nav>
  </div>
);

const AppContent = () => {
    // Basic View State Management for the "SPA within an SPA" feel requested
    // In a full app, we rely entirely on Router, but here we mix to keep state simple for the demo wizard
    const [view, setView] = useState<'list' | 'wizard' | 'preview'>('list');
    const [activeId, setActiveId] = useState<string | null>(null);

    const handleEdit = (id: string) => {
        setActiveId(id);
        setView('wizard');
    };

    const handlePreview = (id: string) => {
        setActiveId(id);
        setView('preview');
    };

    const handleBack = () => {
        setActiveId(null);
        setView('list');
    };

    return (
        <div className="flex bg-gray-50 min-h-screen font-sans">
            <Sidebar />
            <div className="flex-1 flex flex-col h-screen overflow-hidden">
                <header className="h-16 bg-white border-b border-gray-200 flex items-center px-8 justify-between md:hidden">
                    <span className="font-bold">Artispreneur</span>
                </header>
                <main className="flex-1 overflow-auto p-8">
                    {view === 'list' && <EpkList onEdit={handleEdit} onPreview={handlePreview} />}
                    {view === 'wizard' && activeId && <EpkWizard id={activeId} onBack={handleBack} onPreview={handlePreview} />}
                    {view === 'preview' && activeId && <EpkPreview id={activeId} onBack={handleBack} />}
                </main>
            </div>
        </div>
    );
}

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/app/epk" replace />} />
        <Route path="/app/epk/*" element={<AppContent />} />
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/app/epk" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
