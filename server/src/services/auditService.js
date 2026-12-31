import { AuditLog } from '../models/SystemModels.js';

export async function logAudit({
  actorId = null,
  action,
  entityType,
  entityId = '',
  metadata = {},
  ipAddress = '',
}) {
  try {
    await AuditLog.create({
      actorId,
      action,
      entityType,
      entityId: entityId ? String(entityId) : '',
      metadata,
      ipAddress,
      timestamp: new Date(),
    });
  } catch (err) {
    if (process.env.NODE_ENV !== 'test') {
      console.warn('[AuditLog Error]', err.message);
    }
  }
}
