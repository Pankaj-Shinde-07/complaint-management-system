/**
 * BaseModel — Abstract Base Class
 *
 * Demonstrates OOP Inheritance:
 *   BaseModel  ←  Complaint
 *
 * Provides common fields (id, createdAt) shared by all domain models.
 * Cannot be instantiated directly — enforces abstract class behaviour.
 *
 * OOP Principles:
 *   • Abstraction    — hides common plumbing from concrete subclasses
 *   • Encapsulation  — id and createdAt stored as private fields
 *   • Polymorphism   — toJSON() must be overridden in each subclass
 */

class BaseModel {
  #id;
  #createdAt;

  /**
   * @param {{ id: string, createdAt: string }} params
   */
  constructor({ id, createdAt }) {
    // Prevent direct instantiation — enforces "abstract class" semantics
    if (new.target === BaseModel) {
      throw new Error('BaseModel is abstract and cannot be instantiated directly.');
    }
    if (!id) throw new Error('BaseModel: id is required.');

    this.#id        = id;
    this.#createdAt = createdAt || new Date().toISOString();
  }

  // ─── Getters ──────────────────────────────────────────────────────────────
  get id()        { return this.#id; }
  get createdAt() { return this.#createdAt; }

  // ─── Abstract method (must override in subclass) ─────────────────────────
  toJSON() {
    throw new Error(`toJSON() must be implemented by ${this.constructor.name}.`);
  }

  // ─── Shared utility ───────────────────────────────────────────────────────
  toString() {
    return `[${this.constructor.name} id=${this.#id} createdAt=${this.#createdAt}]`;
  }
}

module.exports = BaseModel;
