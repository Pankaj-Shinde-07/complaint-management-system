/**
 * NotificationService
 *
 * Demonstrates OOP Service Pattern:
 *   • Encapsulation  — subscriber list stored privately
 *   • Single Responsibility — all notification logic in one place
 *   • Observer Pattern — components can subscribe to complaint events
 *
 * In production, swap console.log for email/SMS/push notifications.
 */

class NotificationService {
  #subscribers = [];
  #log         = [];

  // ─── Subscribe to events ─────────────────────────────────────────────────
  subscribe(callback) {
    this.#subscribers.push(callback);
  }

  // ─── Core emitter ─────────────────────────────────────────────────────────
  #emit(event, payload) {
    const entry = { event, payload, at: new Date().toISOString() };
    this.#log.push(entry);
    this.#subscribers.forEach(cb => {
      try { cb(entry); } catch { /* never crash server on notification failure */ }
    });
    // In dev, surface the event; strip in production via NODE_ENV check
    if (process.env.NODE_ENV !== 'production') {
      console.log(`📣 [Notification] ${event}`, payload);
    }
  }

  // ─── Domain events ────────────────────────────────────────────────────────
  onComplaintCreated(complaint) {
    this.#emit('complaint:created', {
      id:       complaint.id,
      student:  complaint.studentName,
      category: complaint.category,
      priority: complaint.priority,
    });
  }

  onStatusUpdated(complaint, oldStatus) {
    this.#emit('complaint:status_updated', {
      id:        complaint.id,
      student:   complaint.studentName,
      fromStatus: oldStatus,
      toStatus:  complaint.status,
    });
  }

  onComplaintDeleted(complaintId) {
    this.#emit('complaint:deleted', { id: complaintId });
  }

  // ─── Audit log accessor ───────────────────────────────────────────────────
  getLog() {
    return [...this.#log];
  }
}

// Singleton — shared across the entire server process
const notificationService = new NotificationService();
module.exports = notificationService;
