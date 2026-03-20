const reportService = require('./service');

class ReportController {
  async getTopBorrowed(req, res, next) {
    try {
      const limit = parseInt(req.query.limit) || 10;
      const data = await reportService.getTopBorrowedBooks(limit);
      res.json(data);
    } catch (error) {
      next(error);
    }
  }

  async getUnreturned(req, res, next) {
    try {
      const data = await reportService.getUnreturnedBooks();
      res.json(data);
    } catch (error) {
      next(error);
    }
  }

  async getDashboard(req, res, next) {
    try {
      const data = await reportService.getDashboardStats();
      res.json(data);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ReportController();
