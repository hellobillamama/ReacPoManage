import { useStore } from '../hooks/useStore';
import {
  Package,
  CheckCircle,
  Printer,
  Clock,
  UserCheck,
  AlertTriangle,
} from 'lucide-react';

const STAT_CARDS = [
  { key: 'totalActive', label: 'Total Active', icon: Package, color: 'bg-blue-500' },
  { key: 'approved', label: 'Approved', icon: CheckCircle, color: 'bg-green-500' },
  { key: 'pendingPrint', label: 'Pending Print', icon: Printer, color: 'bg-yellow-500' },
  { key: 'printed', label: 'Printed', icon: Clock, color: 'bg-purple-500' },
  { key: 'issued', label: 'Issued', icon: UserCheck, color: 'bg-indigo-500' },
  { key: 'slaBreached', label: 'SLA Breached', icon: AlertTriangle, color: 'bg-red-500' },
];

export default function Dashboard() {
  const store = useStore();
  const stats = store.getStats();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {STAT_CARDS.map(({ key, label, icon: Icon, color }) => (
        <div
          key={key}
          className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center gap-4"
        >
          <div className={`${color} p-3 rounded-lg`}>
            <Icon size={24} className="text-white" />
          </div>
          <div>
            <p className="text-sm text-gray-500">{label}</p>
            <p
              className={`text-3xl font-bold ${
                key === 'slaBreached' && stats[key] > 0 ? 'text-red-600' : 'text-gray-800'
              }`}
            >
              {stats[key]}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
