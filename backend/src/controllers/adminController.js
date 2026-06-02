const { adminService } = require('../services/adminService');
const { getClientIp } = require('../utils/getClientIp');
const { usersToCsv } = require('../utils/exportCsv');

function parseId(param) {
  return parseInt(Array.isArray(param) ? param[0] : param, 10);
}

function parseUserQuery(req) {
  return {
    page: req.query.page ? parseInt(String(req.query.page), 10) : 1,
    limit: req.query.limit ? parseInt(String(req.query.limit), 10) : 10,
    sortBy: req.query.sortBy,
    sortOrder: req.query.sortOrder === 'asc' ? 'asc' : 'desc',
    searchName: req.query.searchName,
    searchEmail: req.query.searchEmail,
    role: req.query.role,
    status: req.query.status,
    registrationFrom: req.query.registrationFrom,
    registrationTo: req.query.registrationTo,
  };
}

class AdminController {
  async getMetrics(req, res) {
    try {
      const metrics = await adminService.getMetrics();
      res.json(metrics);
    } catch {
      res.status(500).json({ message: 'Failed to fetch metrics' });
    }
  }

  async getUsers(req, res) {
    try {
      const result = await adminService.getUsers(parseUserQuery(req));
      res.json(result);
    } catch {
      res.status(500).json({ message: 'Failed to fetch users' });
    }
  }

  async exportUsers(req, res) {
    try {
      const query = parseUserQuery(req);
      const users = await adminService.exportUsers(query);
      const csv = usersToCsv(users);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=users-export.csv');
      res.send(csv);
    } catch {
      res.status(500).json({ message: 'Export failed' });
    }
  }

  async getUserById(req, res) {
    try {
      const user = await adminService.getUserById(parseId(req.params.id));
      res.json(user);
    } catch (err) {
      res.status(err.statusCode || 500).json({ message: err.message });
    }
  }

  async updateUser(req, res) {
    try {
      const user = await adminService.updateUser(
        parseId(req.params.id),
        req.body,
        req.user.userId,
        getClientIp(req)
      );
      res.json({ message: 'User updated', user });
    } catch (err) {
      res.status(err.statusCode || 500).json({ message: err.message });
    }
  }

  async updateStatus(req, res) {
    try {
      const user = await adminService.updateStatus(
        parseId(req.params.id),
        req.body.status,
        req.user.userId,
        getClientIp(req)
      );
      res.json({ message: 'Status updated', user });
    } catch (err) {
      res.status(err.statusCode || 500).json({ message: err.message });
    }
  }

  async deleteUser(req, res) {
    try {
      await adminService.deleteUser(
        parseId(req.params.id),
        req.user.userId,
        getClientIp(req)
      );
      res.json({ message: 'User deleted successfully' });
    } catch (err) {
      res.status(err.statusCode || 500).json({ message: err.message });
    }
  }
}

const adminController = new AdminController();

module.exports = { AdminController, adminController };
