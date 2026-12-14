import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  roleName: string;
  permissions: string[];
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  try {
    const cookieToken = req.cookies?.mhps_token;
    const header = req.headers.authorization;
    const bearerToken = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
    const token = cookieToken || bearerToken;

    if (!token) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const decoded = jwt.verify(token, env.JWT_SECRET) as { userId: string };
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        role: {
          include: {
            permissions: {
              include: { permission: true },
            },
          },
        },
      },
    });

    if (!user || !user.isActive || user.deletedAt) {
      res.status(401).json({ error: 'Invalid or deactivated account' });
      return;
    }

    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      roleName: user.role.name,
      permissions: user.role.permissions.map((rp) => rp.permission.code),
    };

    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired session' });
  }
}

export function requirePermission(permissionCode: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    if (req.user.roleName === 'SUPER_ADMIN' || req.user.permissions.includes(permissionCode)) {
      next();
      return;
    }
    res.status(403).json({
      error: 'Forbidden: insufficient permissions',
      required: permissionCode,
    });
  };
}
