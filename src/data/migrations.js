import { SCHEMA_VERSION, DEFAULT_PREFERENCES, validateState } from '../domain/ledger.js?v=12';

export function migrateState(source) {
  if (!source || !Number.isInteger(source.schemaVersion)) throw new TypeError('Archivo sin versión de esquema');
  if (source.schemaVersion > SCHEMA_VERSION) throw new TypeError('Versión de datos más reciente; no se modificó nada');
  if (source.schemaVersion < 1) throw new TypeError('Versión de datos no admitida');
  const next = structuredClone(source);
  if (next.schemaVersion === 1) {
    next.schemaVersion = 2;
    next.snapshotId = crypto.randomUUID();
    next.parentSnapshotId = null;
    next.audit = [];
    next.preferences = { ...DEFAULT_PREFERENCES };
  }
  if (next.schemaVersion === 2) {
    next.schemaVersion = 3;
    next.accounts = [];
    next.transfers = [];
  }
  if (next.schemaVersion === 3) {
    next.schemaVersion = 4;
    next.limits = [];
    next.periods = [];
    next.categories = next.categories.map(category => ({ ...category, parentId: category.parentId || null }));
    next.preferences = { ...next.preferences, viewMode: 'simple' };
  }
  if (next.schemaVersion === 4) {
    next.schemaVersion = 5;
    next.goals = [];
    next.goalEvents = [];
    next.debts = [];
    next.debtEvents = [];
    next.recurringTemplates = [];
    next.occurrences = [];
  }
  if (next.schemaVersion === 5) {
    next.schemaVersion = 6;
    next.distributions = [];
  }
  return validateState(next);
}
