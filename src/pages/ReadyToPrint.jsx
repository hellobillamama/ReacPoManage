import { useStore } from '../hooks/useStore';
import { Printer } from 'lucide-react';

export default function ReadyToPrint() {
  const store = useStore();
  const rows = store.getReadyToPrint();

  const handlePrint = (id) => {
    store.markAsPrinted(id);
  };

  if (rows.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <Printer size={48} className="mx-auto mb-3 opacity-50" />
        <p>No POs ready to print at this time.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Ord No</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Style No</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">EO No</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Factory</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Ord Type</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Prod Qty</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((po) => (
              <tr key={po.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{po.ordNo}</td>
                <td className="px-4 py-3">{po.styleNo}</td>
                <td className="px-4 py-3">{po.eoNo}</td>
                <td className="px-4 py-3">{po.factory}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-0.5 bg-gray-100 rounded text-xs">{po.ordType}</span>
                </td>
                <td className="px-4 py-3">{po.prodQty}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => handlePrint(po.id)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 text-white text-xs font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    <Printer size={14} />
                    Mark as Printed
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
