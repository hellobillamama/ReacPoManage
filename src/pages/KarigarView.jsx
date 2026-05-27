import { useState } from 'react';
import { useStore } from '../hooks/useStore';
import { ChevronDown, ChevronRight, Users } from 'lucide-react';

function StatusBadge({ status }) {
  const colors = {
    PENDING: 'bg-yellow-100 text-yellow-700',
    PRINTED: 'bg-purple-100 text-purple-700',
    ISSUED: 'bg-blue-100 text-blue-700',
  };
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${colors[status] || 'bg-gray-100 text-gray-700'}`}>
      {status}
    </span>
  );
}

export default function KarigarView() {
  const store = useStore();
  const groups = store.getByFactory();
  const [expanded, setExpanded] = useState({});

  const toggleFactory = (factory) => {
    setExpanded((prev) => ({ ...prev, [factory]: !prev[factory] }));
  };

  const factories = Object.keys(groups);

  if (factories.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <Users size={48} className="mx-auto mb-3 opacity-50" />
        <p>No active jobs to display.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {factories.map((factory) => {
        const isExpanded = expanded[factory] !== false; // default open
        const jobs = groups[factory];
        return (
          <div key={factory} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <button
              onClick={() => toggleFactory(factory)}
              className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                {isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                <span className="font-semibold text-gray-800">{factory}</span>
                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                  {jobs.length} job{jobs.length !== 1 ? 's' : ''}
                </span>
              </div>
            </button>
            {isExpanded && (
              <div className="border-t">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-4 py-2 font-medium text-gray-500 text-xs">Ord No</th>
                      <th className="text-left px-4 py-2 font-medium text-gray-500 text-xs">Style No</th>
                      <th className="text-left px-4 py-2 font-medium text-gray-500 text-xs">EO No</th>
                      <th className="text-left px-4 py-2 font-medium text-gray-500 text-xs">Prod Qty</th>
                      <th className="text-left px-4 py-2 font-medium text-gray-500 text-xs">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {jobs.map((po) => (
                      <tr key={po.id} className="hover:bg-gray-50">
                        <td className="px-4 py-2.5">{po.ordNo}</td>
                        <td className="px-4 py-2.5">{po.styleNo}</td>
                        <td className="px-4 py-2.5">{po.eoNo}</td>
                        <td className="px-4 py-2.5">{po.prodQty}</td>
                        <td className="px-4 py-2.5">
                          <StatusBadge status={po.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
