const prisma = require('../../config/database');

class BookService {
  // ========== Categories ==========
  async findAllCategories() {
    return prisma.category.findMany({
      include: { _count: { select: { bookTitles: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async findCategoryById(id) {
    const category = await prisma.category.findUnique({
      where: { id: parseInt(id) },
      include: { bookTitles: true },
    });
    if (!category) {
      const error = new Error('Category not found');
      error.statusCode = 404;
      throw error;
    }
    return category;
  }

  async createCategory(data) {
    return prisma.category.create({ data });
  }

  async updateCategory(id, data) {
    return prisma.category.update({
      where: { id: parseInt(id) },
      data,
    });
  }

  async deleteCategory(id) {
    const booksCount = await prisma.bookTitle.count({
      where: { categoryId: parseInt(id) },
    });
    if (booksCount > 0) {
      const error = new Error('Cannot delete category that has books');
      error.statusCode = 400;
      throw error;
    }
    return prisma.category.delete({ where: { id: parseInt(id) } });
  }

  // ========== Book Titles ==========
  async findAllBookTitles(search) {
    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { author: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {};

    return prisma.bookTitle.findMany({
      where,
      include: {
        category: true,
        copies: true,
        _count: { select: { copies: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findBookTitleById(id) {
    const book = await prisma.bookTitle.findUnique({
      where: { id: parseInt(id) },
      include: {
        category: true,
        copies: {
          include: {
            borrowRecords: {
              where: { status: 'ACTIVE' },
              include: { reader: true },
            },
          },
        },
      },
    });
    if (!book) {
      const error = new Error('Book title not found');
      error.statusCode = 404;
      throw error;
    }
    return book;
  }

  async createBookTitle(data) {
    return prisma.bookTitle.create({
      data,
      include: { category: true },
    });
  }

  async updateBookTitle(id, data) {
    return prisma.bookTitle.update({
      where: { id: parseInt(id) },
      data,
      include: { category: true },
    });
  }

  async deleteBookTitle(id) {
    return prisma.bookTitle.delete({ where: { id: parseInt(id) } });
  }

  // ========== Book Copies ==========
  async createBookCopy(data) {
    return prisma.bookCopy.create({
      data,
      include: { bookTitle: true },
    });
  }

  async updateBookCopyStatus(id, status) {
    return prisma.bookCopy.update({
      where: { id: parseInt(id) },
      data: { status },
      include: { bookTitle: true },
    });
  }

  async deleteBookCopy(id) {
    const activeBorrow = await prisma.borrowRecord.findFirst({
      where: { copyId: parseInt(id), status: 'ACTIVE' },
    });
    if (activeBorrow) {
      const error = new Error('Cannot delete copy that is currently borrowed');
      error.statusCode = 400;
      throw error;
    }
    return prisma.bookCopy.delete({ where: { id: parseInt(id) } });
  }
}

module.exports = new BookService();
