const borrowService = require('./service');

class BorrowController {
  async getAll(req, res, next) {
    try {
      const { status } = req.query;
      const records = await borrowService.findAll(status);
      res.json(records);
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const record = await borrowService.findById(req.params.id);
      res.json(record);
    } catch (error) {
      next(error);
    }
  }

  async borrow(req, res, next) {
    try {
      const { readerId, copyId } = req.body;
      const record = await borrowService.borrowBook(readerId, copyId, req.user.id);
      res.status(201).json(record);
    } catch (error) {
      next(error);
    }
  }

  async returnBook(req, res, next) {
    try {
      const { copyStatus } = req.body;
      const record = await borrowService.returnBook(req.params.id, copyStatus);
      res.json(record);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new BorrowController();
