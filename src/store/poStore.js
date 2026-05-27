import { mockPOMaster, mockCompleted, mockPrintLog, mockIssueLog } from '../services/mockData';

// State management store for PO data
// In production, replace mock calls with sheetsService calls

const SLA_DURATION_MS = 48 * 60 * 60 * 1000; // 48 hours

class POStore {
  constructor() {
    this.poMaster = [...mockPOMaster];
    this.completed = [...mockCompleted];
    this.printLog = [...mockPrintLog];
    this.issueLog = [...mockIssueLog];
    this.listeners = new Set();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach((fn) => fn());
  }

  // === BUSINESS RULES ENGINE ===

  generateId(ordNo, styleNo, eoNo) {
    return `${ordNo}_${styleNo}_${eoNo}`;
  }

  // Import deduplication logic
  processImport(importRows) {
    const processed = [];
    importRows.forEach((row) => {
      const id = this.generateId(row.ordNo, row.styleNo, row.eoNo);
      const existing = this.poMaster.find((po) => po.id === id);

      if (existing) {
        // Check if approval status changed from Not Approved -> Approved
        if (existing.approvalStatus === 'Not Approved' && row.approvalStatus === 'Approved') {
          existing.approvalStatus = 'Approved';
          processed.push(id);
        }
        // Otherwise SKIP
      } else {
        // New row - add to PO_MASTER
        this.poMaster.push({
          id,
          ordNo: row.ordNo,
          ordType: row.ordType,
          factory: row.factory,
          ordDt: row.ordDt,
          ourRef: row.ourRef,
          eoNo: row.eoNo,
          styleNo: row.styleNo,
          prodQty: row.prodQty,
          approvalStatus: row.approvalStatus,
          status: 'PENDING',
          slaDue: null,
          uploadedAt: new Date().toISOString(),
        });
        processed.push(id);
      }
    });
    this.notify();
    return processed;
  }

  // Status workflow: PENDING -> PRINTED -> ISSUED -> COMPLETED
  markAsPrinted(id, printedBy = 'Admin') {
    const po = this.poMaster.find((p) => p.id === id);
    if (!po || po.status !== 'PENDING') return false;

    po.status = 'PRINTED';
    po.slaDue = new Date(Date.now() + SLA_DURATION_MS).toISOString();

    // Log to PRINT_LOG
    this.printLog.push({
      id: `PL${Date.now()}`,
      poId: id,
      printedAt: new Date().toISOString(),
      printedBy,
      reason: '',
    });

    this.notify();
    return true;
  }

  markAsIssued(id, issuedBy = 'Admin', signatureBase64 = '') {
    const po = this.poMaster.find((p) => p.id === id);
    if (!po || po.status !== 'PRINTED') return false;

    po.status = 'ISSUED';

    // Log to ISSUE_LOG
    this.issueLog.push({
      id: `IL${Date.now()}`,
      poId: id,
      issuedAt: new Date().toISOString(),
      issuedBy,
      signature: signatureBase64,
    });

    this.notify();
    return true;
  }

  markAsCompleted(id) {
    const poIndex = this.poMaster.findIndex((p) => p.id === id);
    if (poIndex === -1) return false;

    const po = this.poMaster[poIndex];
    if (po.status !== 'ISSUED') return false;

    // Update status and stamp completion time
    po.status = 'COMPLETED';
    po.completedAt = new Date().toISOString();

    // Append to COMPLETED sheet
    this.completed.push({ ...po });

    // Delete from PO_MASTER
    this.poMaster.splice(poIndex, 1);

    this.notify();
    return true;
  }

  // Reprint Lock Override - reset status back to PENDING
  requestReprint(id, reason, requestedBy = 'Admin') {
    const po = this.poMaster.find((p) => p.id === id);
    if (!po || (po.status !== 'PRINTED' && po.status !== 'ISSUED')) return false;

    // Log reprint reason to PRINT_LOG
    this.printLog.push({
      id: `PL${Date.now()}`,
      poId: id,
      printedAt: new Date().toISOString(),
      printedBy: requestedBy,
      reason,
    });

    // Reset status back to PENDING
    po.status = 'PENDING';
    po.slaDue = null;

    this.notify();
    return true;
  }

  // SLA Check
  isSLABreached(po) {
    if (po.status !== 'PRINTED' || !po.slaDue) return false;
    return new Date() > new Date(po.slaDue);
  }

  getSLATimeRemaining(po) {
    if (!po.slaDue) return null;
    const remaining = new Date(po.slaDue).getTime() - Date.now();
    return remaining;
  }

  // === QUERY METHODS ===

  getActivePOs() {
    return this.poMaster.filter((po) => po.status !== 'COMPLETED');
  }

  getReadyToPrint() {
    return this.poMaster.filter(
      (po) => po.status === 'PENDING' && po.approvalStatus === 'Approved'
    );
  }

  getPendingHandover() {
    return this.poMaster.filter((po) => po.status === 'PRINTED');
  }

  getIssuedToKarigar() {
    return this.poMaster.filter((po) => po.status === 'ISSUED');
  }

  getCompletedList() {
    return this.completed;
  }

  getByFactory() {
    const groups = {};
    this.getActivePOs().forEach((po) => {
      if (!groups[po.factory]) groups[po.factory] = [];
      groups[po.factory].push(po);
    });
    return groups;
  }

  // Dashboard stats (exclude COMPLETED from PO_MASTER)
  getStats() {
    const active = this.getActivePOs();
    const approved = active.filter((po) => po.approvalStatus === 'Approved');
    const pendingPrint = this.getReadyToPrint();
    const printed = this.getPendingHandover();
    const issued = this.getIssuedToKarigar();
    const slaBreached = printed.filter((po) => this.isSLABreached(po));

    return {
      totalActive: active.length,
      approved: approved.length,
      pendingPrint: pendingPrint.length,
      printed: printed.length,
      issued: issued.length,
      slaBreached: slaBreached.length,
    };
  }
}

export const poStore = new POStore();
export default poStore;
