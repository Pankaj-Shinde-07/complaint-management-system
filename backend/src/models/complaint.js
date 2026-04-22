/**
 * Complaint — Concrete Model (extends BaseModel)
 *
 * OOP Hierarchy:
 *   BaseModel  ←  Complaint
 *
 * Demonstrates:
 *   • Inheritance    — extends BaseModel for id + createdAt
 *   • Encapsulation  — all fields private via #
 *   • Polymorphism   — overrides toJSON() from BaseModel
 *   • Abstraction    — Complaint.create() / Complaint.fromDB() hide complexity
 */

const { v4: uuidv4 } = require('uuid');
const BaseModel      = require('./BaseModel');

class Complaint extends BaseModel {
  // ─── Private fields (Encapsulation) ───────────────────────────────────────
  #studentName;
  #studentEmail;
  #category;
  #description;
  #status;
  #adminRemarks;
  #attachmentUrl;
  #priority;

  // ─── Enum constants (static — shared by all instances) ────────────────────
  static STATUS_ENUM   = ['Pending', 'In Progress', 'Resolved'];
  static CATEGORY_ENUM = ['Academic', 'Infrastructure', 'Admin', 'Hostel', 'Other'];
  static PRIORITY_ENUM = ['Low', 'Medium', 'High'];

  // ─── Constructor ──────────────────────────────────────────────────────────
  /**
   * Use Complaint.create() or Complaint.fromDB() — do not call directly.
   */
  constructor(data) {
    // Pass shared fields to parent (BaseModel)
    super({ id: data.id || data.complaintId, createdAt: data.createdAt || data.timestamp });

    this.#studentName   = data.studentName;
    this.#studentEmail  = data.studentEmail  ?? '';
    this.#category      = data.category;
    this.#description   = data.description;
    this.#status        = data.status        ?? 'Pending';
    this.#adminRemarks  = data.adminRemarks  ?? '';
    this.#attachmentUrl = data.attachmentUrl ?? '';
    this.#priority      = data.priority      ?? 'Medium';
  }

  // ─── Getters (controlled read access) ─────────────────────────────────────
  // Alias inherited fields for API compatibility
  get complaintId()   { return this.id; }
  get timestamp()     { return this.createdAt; }

  get studentName()   { return this.#studentName; }
  get studentEmail()  { return this.#studentEmail; }
  get category()      { return this.#category; }
  get description()   { return this.#description; }
  get status()        { return this.#status; }
  get adminRemarks()  { return this.#adminRemarks; }
  get attachmentUrl() { return this.#attachmentUrl; }
  get priority()      { return this.#priority; }

  // ─── Setters with validation ───────────────────────────────────────────────
  set status(val) {
    if (!Complaint.STATUS_ENUM.includes(val)) {
      throw new Error(`status must be one of: ${Complaint.STATUS_ENUM.join(', ')}`);
    }
    this.#status = val;
  }

  set priority(val) {
    if (!Complaint.PRIORITY_ENUM.includes(val)) {
      throw new Error(`priority must be one of: ${Complaint.PRIORITY_ENUM.join(', ')}`);
    }
    this.#priority = val;
  }

  set adminRemarks(val) { this.#adminRemarks = String(val ?? ''); }

  // ─── Static Factory: create from user input ────────────────────────────────
  static create({ studentName, studentEmail = '', category, description, attachmentUrl = '', priority = 'Medium' }) {
    if (!studentName || !studentName.trim())   throw new Error('studentName is required.');
    if (!category)                             throw new Error('category is required.');
    if (!description || !description.trim())   throw new Error('description is required.');
    if (description.trim().length < 10)        throw new Error('description must be at least 10 characters.');
    if (!Complaint.CATEGORY_ENUM.includes(category))
      throw new Error(`category must be one of: ${Complaint.CATEGORY_ENUM.join(', ')}`);
    if (!Complaint.PRIORITY_ENUM.includes(priority))
      throw new Error(`priority must be one of: ${Complaint.PRIORITY_ENUM.join(', ')}`);

    return new Complaint({
      id:            uuidv4(),
      createdAt:     new Date().toISOString(),
      studentName:   studentName.trim(),
      studentEmail:  studentEmail.trim(),
      category,
      description:   description.trim(),
      status:        'Pending',
      adminRemarks:  '',
      attachmentUrl: attachmentUrl.trim(),
      priority,
    });
  }

  // ─── Static Factory: map MySQL/storage row → Complaint ────────────────────
  static fromDB(row) {
    let ts = row.timestamp || row.createdAt;
    if (ts instanceof Date) ts = ts.toISOString();
    else if (typeof ts === 'string' && !ts.includes('T'))
      ts = new Date(ts.replace(' ', 'T') + 'Z').toISOString();

    return new Complaint({
      id:            row.complaint_id || row.id || row.complaintId,
      createdAt:     ts,
      studentName:   row.student_name  || row.studentName,
      studentEmail:  row.student_email ?? row.studentEmail ?? '',
      category:      row.category,
      description:   row.description,
      status:        row.status        ?? 'Pending',
      adminRemarks:  row.admin_remarks ?? row.adminRemarks ?? '',
      attachmentUrl: row.attachment_url ?? row.attachmentUrl ?? '',
      priority:      row.priority      ?? 'Medium',
    });
  }

  // ─── Polymorphic override of BaseModel.toJSON() ───────────────────────────
  toJSON() {
    return {
      complaintId:   this.id,
      studentName:   this.#studentName,
      studentEmail:  this.#studentEmail,
      category:      this.#category,
      description:   this.#description,
      timestamp:     this.createdAt,
      status:        this.#status,
      adminRemarks:  this.#adminRemarks,
      attachmentUrl: this.#attachmentUrl,
      priority:      this.#priority,
    };
  }
}

module.exports = Complaint;
