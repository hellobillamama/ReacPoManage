import { useState } from 'react';
import { useStore } from '../hooks/useStore';
import { UserCheck, RotateCcw } from 'lucide-react';
import ReprintModal from '../components/ReprintModal';

export default function IssuedToKarigar() {
  const store = useStore();
  const rows = store.getIssuedToKarigar();
  const [reprintModal, setReprintModal] = useState(null);

  const handleComplete = (id) => {
    store.markAsCompleted(id);
  };

  const handleReprintRequest = (po) => {
    setReprintModal(po);
  };

  const handleReprintConfirm = (reason) => {
    if (reprintModal) {
      store.requestReprint(reprintModal.id, reason);
      setReprintModal(null);
    }
  };

  if (rows.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <UserCheck size={48} className="mx-auto mb-3 opacity-50" />
        <p>No POs currently issued to Karigar.</p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Ord No</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Style No</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">EO No</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Factory</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Prod Qty</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((po) => (
                <tr key={po.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{po.ordNo}</td>
                  <td className="px-4 py-3">{po.styleNo}</td>
                  <td className="px-4 py-3">{po.eoNo}</td>
                  <td className="px-4 py-3">{po.factory}</td>
                  <td className="px-4 py-3">{po.prodQty}</td>
                  <td className="px-4 py-3 flex gap-2">
                    <button
                      onClick={() => handleComplete(po.id)}
                      className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700 transition-colors"
                    >
                      Mark Complete
                    </button>
                    <button
                      onClick={() => handleReprintRequest(po)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-orange-500 text-white text-xs font-medium rounded-lg hover:bg-orange-600 transition-colors"
                    >
                      <RotateCcw size={12} />
                      Request Reprint
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {reprintModal && (
        <ReprintModal
          po={reprintModal}
          onConfirm={handleReprintConfirm}
          onClose={() => setReprintModal(null)}
        />
      )}
    </>
  );
}
