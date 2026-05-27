// Google Apps Script Web App API Service Layer
// Replace this URL with your deployed Google Apps Script Web App URL
const API_BASE_URL = import.meta.env.VITE_GOOGLE_SCRIPT_URL || 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec';

class GoogleSheetsService {
  constructor() {
    this.baseUrl = API_BASE_URL;
  }

  async request(action, params = {}) {
    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...params }),
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error);
      return data;
    } catch (error) {
      console.error(`API Error [${action}]:`, error);
      throw error;
    }
  }

  // PO_MASTER Operations
  async fetchPOMaster() {
    return this.request('getPOMaster');
  }

  async updatePOStatus(id, status, additionalFields = {}) {
    return this.request('updatePOStatus', { id, status, ...additionalFields });
  }

  async deletePOFromMaster(id) {
    return this.request('deletePO', { id });
  }

  // COMPLETED Operations
  async fetchCompleted() {
    return this.request('getCompleted');
  }

  async appendToCompleted(row) {
    return this.request('appendCompleted', { row });
  }

  // IMPORT Operations
  async fetchImportRows() {
    return this.request('getImport');
  }

  async deleteImportRows(ids) {
    return this.request('deleteImportRows', { ids });
  }

  // PRINT_LOG Operations
  async logPrint(entry) {
    return this.request('logPrint', { entry });
  }

  async fetchPrintLog() {
    return this.request('getPrintLog');
  }

  // ISSUE_LOG Operations
  async logIssue(entry) {
    return this.request('logIssue', { entry });
  }

  async fetchIssueLog() {
    return this.request('getIssueLog');
  }

  // Bulk sync - process IMPORT sheet
  async processImport() {
    return this.request('processImport');
  }
}

export const sheetsService = new GoogleSheetsService();
export default sheetsService;
