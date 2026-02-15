
import React, { useState } from 'react';
import { AppView, AIMode } from './types';
import Sidebar from './components/Sidebar';
import ChatInterface from './components/ChatInterface';
import Dashboard from './components/Dashboard';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [initialMode, setInitialMode] = useState<AIMode>('talkdraft');

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard setView={setCurrentView} setMode={setInitialMode} />;
      case 'newchat':
        return <ChatInterface initialMode={initialMode} />;
      default:
        return <Dashboard setView={setCurrentView} setMode={setInitialMode} />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-900 text-slate-100">
      <Sidebar currentView={currentView} setView={setCurrentView} />
      <main className="flex-1 relative bg-slate-900">
        {renderView()}
      </main>
    </div>
  );
};

export default App;
