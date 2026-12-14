import { Request } from 'express';
import { prisma } from '../config/prisma.js';

export async function logAudit(params: {
  userId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: Record<string, unknown>;
  req?: Request;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.userId ?? null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        details: params.details ? (params.details as object) : undefined,
        ipAddress: params.req?.ip || params.req?.socket?.remoteAddress || null,
      },
    });
  } catch (err) {
    console.error('Audit log write failed:', err);
  }
}
