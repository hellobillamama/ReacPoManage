import { useState } from 'react';
import { useStore } from '../hooks/useStore';
import { Clock, AlertTriangle } from 'lucide-react';
import SignatureModal from '../components/SignatureModal';

function SLABadge({ po, store }) {
  const breached = store.isSLABreached(po);
  const remaining = store.getSLATimeRemaining(po);

  if (breached) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-red-100 text-red-700 text-xs font-bold rounded">
        <AlertTriangle size={12} />
        SLA BREACHED
      </span>
    );
  }

  if (remaining !== null) {
    const hours = Math.floor(remaining / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-medium rounded">
        <Clock size={12} />
        {hours}h {minutes}m left
      </span>
    );
  }

  return null;
}

export default function PendingHandover() {
  const store = useStore();
  const rows = store.getPendingHandover();
  const [signatureModal, setSignatureModal] = useState(null);

  const handleIssue = (po) => {
    setSignatureModal(po);
  };

  const handleSignatureConfirm = (signatureBase64) => {
    if (signatureModal) {
      store.markAsIssued(signatureModal.id, 'Admin', signatureBase64);
      setSignatureModal(null);
    }
  };

  if (rows.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <Clock size={48} className="mx-auto mb-3 opacity-50" />
        <p>No POs pending handover.</p>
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
                <th className="text-left px-4 py-3 font-medium text-gray-600">Factory</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Prod Qty</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">SLA Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((po) => (
                <tr key={po.id} className={`hover:bg-gray-50 ${store.isSLABreached(po) ? 'bg-red-50' : ''}`}>
                  <td className="px-4 py-3 font-medium">{po.ordNo}</td>
                  <td className="px-4 py-3">{po.styleNo}</td>
                  <td className="px-4 py-3">{po.factory}</td>
                  <td className="px-4 py-3">{po.prodQty}</td>
                  <td className="px-4 py-3">
                    <SLABadge po={po} store={store} />
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleIssue(po)}
                      className="px-3 py-1.5 bg-green-600 text-white text-xs font-medium rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Issue to Karigar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {signatureModal && (
        <SignatureModal
          po={signatureModal}
          onConfirm={handleSignatureConfirm}
          onClose={() => setSignatureModal(null)}
        />
      )}
    </>
  );
}
