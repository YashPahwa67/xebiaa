import { Response } from 'express';

function parseId(param: string | string[]): number {
  return parseInt(Array.isArray(param) ? param[0] : param, 10);
}
import { Role, UserStatus } from '@prisma/client';
import { adminService } from '../services/adminService';
import { AuthRequest } from '../middleware/auth';
import { getClientIp } from '../utils/getClientIp';
import { usersToCsv } from '../utils/exportCsv';
import { UserListQuery } from '../types';

function parseUserQuery(req: AuthRequest): UserListQuery {
  return {
    page: req.query.page ? parseInt(String(req.query.page), 10) : 1,
    limit: req.query.limit ? parseInt(String(req.query.limit), 10) : 10,
    sortBy: req.query.sortBy as string,
    sortOrder: req.query.sortOrder === 'asc' ? 'asc' : 'desc',
    searchName: req.query.searchName as string,
    searchEmail: req.query.searchEmail as string,
    role: req.query.role as Role | undefined,
    status: req.query.status as UserStatus | undefined,
    registrationFrom: req.query.registrationFrom as string,
    registrationTo: req.query.registrationTo as string,
  };
}

export class AdminController {
  async getMetrics(req: AuthRequest, res: Response) {
    try {
      const metrics = await adminService.getMetrics();
      res.json(metrics);
    } catch (err) {
      res.status(500).json({ message: 'Failed to fetch metrics' });
    }
  }

  async getUsers(req: AuthRequest, res: Response) {
    try {
      const result = await adminService.getUsers(parseUserQuery(req));
      res.json(result);
    } catch (err) {
      res.status(500).json({ message: 'Failed to fetch users' });
    }
  }

  async exportUsers(req: AuthRequest, res: Response) {
    try {
      const query = parseUserQuery(req);
      const users = await adminService.exportUsers(query);
      const csv = usersToCsv(users);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=users-export.csv');
      res.send(csv);
    } catch (err) {
      res.status(500).json({ message: 'Export failed' });
    }
  }

  async getUserById(req: AuthRequest, res: Response) {
    try {
      const user = await adminService.getUserById(parseId(req.params.id));
      res.json(user);
    } catch (err) {
      const error = err as Error & { statusCode?: number };
      res.status(error.statusCode || 500).json({ message: error.message });
    }
  }

  async updateUser(req: AuthRequest, res: Response) {
    try {
      const user = await adminService.updateUser(
        parseId(req.params.id),
        req.body,
        req.user!.userId,
        getClientIp(req)
      );
      res.json({ message: 'User updated', user });
    } catch (err) {
      const error = err as Error & { statusCode?: number };
      res.status(error.statusCode || 500).json({ message: error.message });
    }
  }

  async updateStatus(req: AuthRequest, res: Response) {
    try {
      const user = await adminService.updateStatus(
        parseId(req.params.id),
        req.body.status,
        req.user!.userId,
        getClientIp(req)
      );
      res.json({ message: 'Status updated', user });
    } catch (err) {
      const error = err as Error & { statusCode?: number };
      res.status(error.statusCode || 500).json({ message: error.message });
    }
  }

  async deleteUser(req: AuthRequest, res: Response) {
    try {
      await adminService.deleteUser(
        parseId(req.params.id),
        req.user!.userId,
        getClientIp(req)
      );
      res.json({ message: 'User deleted successfully' });
    } catch (err) {
      const error = err as Error & { statusCode?: number };
      res.status(error.statusCode || 500).json({ message: error.message });
    }
  }
}

export const adminController = new AdminController();
