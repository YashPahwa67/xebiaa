const { auditLogRepository } = require('../repositories/auditLogRepository');

class AuditService {
  async log(action, userId, ipAddress) {
    return auditLogRepository.create({ userId, action, ipAddress });
  }
}

const auditService = new AuditService();

module.exports = { AuditService, auditService };
