
import React, { useState, useEffect } from 'react';
import { AppView, AIMode, ChatSession } from './types';
import Sidebar from './components/Sidebar';
import ChatInterface from './components/ChatInterface';
import Dashboard from './components/Dashboard';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('multiai_chats');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Fix dates
        const formatted = parsed.map((c: any) => ({
          ...c,
          createdAt: new Date(c.createdAt),
          messages: c.messages.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) }))
        }));
        setChats(formatted);
      } catch (e) {
        console.error("Error parsing saved chats", e);
      }
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('multiai_chats', JSON.stringify(chats));
  }, [chats]);

  const createNewChat = (mode: AIMode = 'talkdraft') => {
    const newChat: ChatSession = {
      id: Date.now().toString(),
      title: 'Nuevo Chat',
      mode,
      messages: [],
      createdAt: new Date()
    };
    setChats(prev => [newChat, ...prev]);
    setActiveChatId(newChat.id);
    setCurrentView('newchat');
  };

  const updateChatMessages = (chatId: string, messages: any[], title?: string) => {
    setChats(prev => prev.map(c => {
      if (c.id === chatId) {
        return { 
          ...c, 
          messages, 
          title: title || c.title,
          // Update mode if it changed during the session (though usually fixed per chat)
        };
      }
      return c;
    }));
  };

  const deleteChat = (chatId: string) => {
    setChats(prev => prev.filter(c => c.id !== chatId));
    if (activeChatId === chatId) {
      setActiveChatId(null);
      setCurrentView('dashboard');
    }
  };

  const activeChat = chats.find(c => c.id === activeChatId);

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard 
          setView={setCurrentView} 
          setMode={(mode) => createNewChat(mode)} 
        />;
      case 'newchat':
        return activeChat ? (
          <ChatInterface 
            activeChat={activeChat} 
            onUpdateMessages={(msgs, title) => updateChatMessages(activeChat.id, msgs, title)}
          />
        ) : (
          <Dashboard setView={setCurrentView} setMode={(mode) => createNewChat(mode)} />
        );
      default:
        return <Dashboard setView={setCurrentView} setMode={(mode) => createNewChat(mode)} />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-900 text-slate-100">
      <Sidebar 
        currentView={currentView} 
        setView={setCurrentView} 
        chats={chats}
        activeChatId={activeChatId}
        onSelectChat={(id) => { setActiveChatId(id); setCurrentView('newchat'); }}
        onDeleteChat={deleteChat}
        onNewChat={() => createNewChat()}
      />
      <main className="flex-1 relative bg-slate-900">
        {renderView()}
      </main>
    </div>
  );
};

export default App;
