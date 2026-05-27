/**
 * Background Automation Mock Functions
 * These represent cron-style tasks that would run on the server side
 * (e.g., via Google Apps Script time-based triggers).
 */

import poStore from '../store/poStore';

/**
 * 9:00 AM SLA Breach Alert Automation
 * Checks for rows where Status == "PRINTED" and SLA Due < Current Time
 * Fires alert routines for breached POs.
 */
export function morningSlaBreach() {
  const now = new Date();
  const printed = poStore.getPendingHandover();
  const breached = printed.filter((po) => {
    if (!po.slaDue) return false;
    return new Date(po.slaDue) < now;
  });

  if (breached.length === 0) {
    console.log('[9:00 AM Automation] No SLA breaches detected.');
    return { triggered: false, count: 0, items: [] };
  }

  console.log(`[9:00 AM Automation] ALERT: ${breached.length} PO(s) have breached SLA!`);
  breached.forEach((po) => {
    console.log(`  - PO ${po.id} | Factory: ${po.factory} | SLA Due: ${po.slaDue}`);
  });

  // In production, this would send email/SMS/webhook notifications
  return {
    triggered: true,
    count: breached.length,
    items: breached.map((po) => ({
      id: po.id,
      factory: po.factory,
      slaDue: po.slaDue,
      ordNo: po.ordNo,
      styleNo: po.styleNo,
    })),
  };
}

/**
 * 7:00 PM Daily Summary Generator
 * Parses daily performance analytics and generates a summary report.
 */
export function eveningSummary() {
  const stats = poStore.getStats();
  const completed = poStore.getCompletedList();
  const today = new Date().toISOString().split('T')[0];

  const completedToday = completed.filter((po) => {
    if (!po.completedAt) return false;
    return po.completedAt.startsWith(today);
  });

  const summary = {
    date: today,
    timestamp: new Date().toISOString(),
    metrics: {
      totalActiveOrders: stats.totalActive,
      approvedOrders: stats.approved,
      pendingPrint: stats.pendingPrint,
      currentlyPrinted: stats.printed,
      issuedToKarigar: stats.issued,
      slaBreaches: stats.slaBreached,
      completedToday: completedToday.length,
      totalCompleted: completed.length,
    },
    performance: {
      throughputToday: completedToday.length,
      breachRate: stats.printed > 0
        ? ((stats.slaBreached / stats.printed) * 100).toFixed(1) + '%'
        : '0%',
    },
  };

  console.log('[7:00 PM Automation] Daily Summary Report:');
  console.log(JSON.stringify(summary, null, 2));

  // In production, this would post to a dashboard/email/Slack
  return summary;
}

/**
 * Run all scheduled automations (for testing/demo)
 */
export function runAllAutomations() {
  console.log('=== Running All Background Automations ===');
  const slaResult = morningSlaBreach();
  const summaryResult = eveningSummary();
  console.log('=== Automations Complete ===');
  return { sla: slaResult, summary: summaryResult };
}
