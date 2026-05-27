import {
  LayoutDashboard,
  Printer,
  Clock,
  UserCheck,
  CheckCircle2,
  Users,
} from 'lucide-react';

const ICONS = {
  dashboard: LayoutDashboard,
  readyToPrint: Printer,
  pendingHandover: Clock,
  issued: UserCheck,
  completed: CheckCircle2,
  karigarView: Users,
};

export default function Sidebar({ activeTab, setActiveTab, tabs }) {
  return (
    <aside className="w-64 bg-slate-900 text-white flex flex-col min-h-screen">
      <div className="p-5 border-b border-slate-700">
        <h2 className="text-xl font-bold tracking-tight">PO Manager</h2>
        <p className="text-xs text-slate-400 mt-1">Print & Handover System</p>
      </div>
      <nav className="flex-1 py-4">
        {Object.entries(tabs).map(([key, label]) => {
          const Icon = ICONS[key];
          const isActive = activeTab === key;
          return (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`w-full flex items-center gap-3 px-5 py-3 text-sm transition-colors ${
                isActive
                  ? 'bg-indigo-600 text-white font-medium'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={18} />
              {label}
            </button>
          );
        })}
      </nav>
      <div className="p-4 border-t border-slate-700 text-xs text-slate-500">
        v1.0.0 &middot; Google Sheets Backend
      </div>
    </aside>
  );
}
