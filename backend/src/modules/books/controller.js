const bookService = require('./service');

class BookController {
  // ========== Categories ==========
  async getAllCategories(req, res, next) {
    try {
      const categories = await bookService.findAllCategories();
      res.json(categories);
    } catch (error) {
      next(error);
    }
  }

  async getCategoryById(req, res, next) {
    try {
      const category = await bookService.findCategoryById(req.params.id);
      res.json(category);
    } catch (error) {
      next(error);
    }
  }

  async createCategory(req, res, next) {
    try {
      const category = await bookService.createCategory(req.body);
      res.status(201).json(category);
    } catch (error) {
      next(error);
    }
  }

  async updateCategory(req, res, next) {
    try {
      const category = await bookService.updateCategory(req.params.id, req.body);
      res.json(category);
    } catch (error) {
      next(error);
    }
  }

  async deleteCategory(req, res, next) {
    try {
      await bookService.deleteCategory(req.params.id);
      res.json({ message: 'Category deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  // ========== Book Titles ==========
  async getAllBookTitles(req, res, next) {
    try {
      const { search } = req.query;
      const books = await bookService.findAllBookTitles(search);
      res.json(books);
    } catch (error) {
      next(error);
    }
  }

  async getBookTitleById(req, res, next) {
    try {
      const book = await bookService.findBookTitleById(req.params.id);
      res.json(book);
    } catch (error) {
      next(error);
    }
  }

  async createBookTitle(req, res, next) {
    try {
      const book = await bookService.createBookTitle(req.body);
      res.status(201).json(book);
    } catch (error) {
      next(error);
    }
  }

  async updateBookTitle(req, res, next) {
    try {
      const book = await bookService.updateBookTitle(req.params.id, req.body);
      res.json(book);
    } catch (error) {
      next(error);
    }
  }

  async deleteBookTitle(req, res, next) {
    try {
      await bookService.deleteBookTitle(req.params.id);
      res.json({ message: 'Book title deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  // ========== Book Copies ==========
  async createBookCopy(req, res, next) {
    try {
      const copy = await bookService.createBookCopy(req.body);
      res.status(201).json(copy);
    } catch (error) {
      next(error);
    }
  }

  async updateBookCopyStatus(req, res, next) {
    try {
      const copy = await bookService.updateBookCopyStatus(req.params.id, req.body.status);
      res.json(copy);
    } catch (error) {
      next(error);
    }
  }

  async deleteBookCopy(req, res, next) {
    try {
      await bookService.deleteBookCopy(req.params.id);
      res.json({ message: 'Book copy deleted successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new BookController();
