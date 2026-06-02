import { auditLogRepository } from '../repositories/auditLogRepository';

export class AuditService {
  async log(action: string, userId?: number, ipAddress?: string) {
    return auditLogRepository.create({ userId, action, ipAddress });
  }
}

export const auditService = new AuditService();
