const readerService = require('./service');

class ReaderController {
  async getAll(req, res, next) {
    try {
      const { search } = req.query;
      const readers = await readerService.findAll(search);
      res.json(readers);
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const reader = await readerService.findById(req.params.id);
      res.json(reader);
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const reader = await readerService.create(req.body);
      res.status(201).json(reader);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const reader = await readerService.update(req.params.id, req.body);
      res.json(reader);
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      await readerService.delete(req.params.id);
      res.json({ message: 'Reader deleted successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ReaderController();
