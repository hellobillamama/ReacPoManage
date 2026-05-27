import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import ReadyToPrint from './pages/ReadyToPrint';
import PendingHandover from './pages/PendingHandover';
import IssuedToKarigar from './pages/IssuedToKarigar';
import Completed from './pages/Completed';
import KarigarView from './pages/KarigarView';

const TABS = {
  dashboard: 'Dashboard',
  readyToPrint: 'Ready to Print',
  pendingHandover: 'Pending Handover',
  issued: 'Issued to Karigar',
  completed: 'Completed',
  karigarView: 'Karigar-wise View',
};

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'readyToPrint':
        return <ReadyToPrint />;
      case 'pendingHandover':
        return <PendingHandover />;
      case 'issued':
        return <IssuedToKarigar />;
      case 'completed':
        return <Completed />;
      case 'karigarView':
        return <KarigarView />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} tabs={TABS} />
      <main className="flex-1 overflow-auto p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">{TABS[activeTab]}</h1>
        {renderPage()}
      </main>
    </div>
  );
}

export default App;
