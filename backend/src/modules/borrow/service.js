const prisma = require('../../config/database');

class BorrowService {
  async findAll(status) {
    const where = status ? { status } : {};
    return prisma.borrowRecord.findMany({
      where,
      include: {
        reader: true,
        copy: { include: { bookTitle: true } },
        librarian: { select: { id: true, fullName: true } },
      },
      orderBy: { borrowDate: 'desc' },
    });
  }

  async findById(id) {
    const record = await prisma.borrowRecord.findUnique({
      where: { id: parseInt(id) },
      include: {
        reader: true,
        copy: { include: { bookTitle: true } },
        librarian: { select: { id: true, fullName: true } },
      },
    });
    if (!record) {
      const error = new Error('Borrow record not found');
      error.statusCode = 404;
      throw error;
    }
    return record;
  }

  async borrowBook(readerId, copyId, librarianId) {
    // 1. Validate reader exists
    const reader = await prisma.reader.findUnique({ where: { id: readerId } });
    if (!reader) {
      const error = new Error('Reader not found');
      error.statusCode = 404;
      throw error;
    }

    // 2. Check no active borrow for this reader
    const activeBorrow = await prisma.borrowRecord.findFirst({
      where: { readerId, status: 'ACTIVE' },
    });
    if (activeBorrow) {
      const error = new Error('Reader already has an active borrow. Must return before borrowing again.');
      error.statusCode = 400;
      throw error;
    }

    // 3. Check book copy exists and is available
    const copy = await prisma.bookCopy.findUnique({ where: { id: copyId } });
    if (!copy) {
      const error = new Error('Book copy not found');
      error.statusCode = 404;
      throw error;
    }
    if (copy.status !== 'AVAILABLE') {
      const error = new Error(`Book copy is not available (current status: ${copy.status})`);
      error.statusCode = 400;
      throw error;
    }

    // 4. Create borrow record and update copy status in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const borrowRecord = await tx.borrowRecord.create({
        data: {
          readerId,
          copyId,
          librarianId,
        },
        include: {
          reader: true,
          copy: { include: { bookTitle: true } },
          librarian: { select: { id: true, fullName: true } },
        },
      });

      await tx.bookCopy.update({
        where: { id: copyId },
        data: { status: 'BORROWED' },
      });

      return borrowRecord;
    });

    return result;
  }

  async returnBook(borrowId, copyStatus = 'AVAILABLE') {
    const record = await prisma.borrowRecord.findUnique({
      where: { id: parseInt(borrowId) },
    });

    if (!record) {
      const error = new Error('Borrow record not found');
      error.statusCode = 404;
      throw error;
    }

    if (record.status === 'RETURNED') {
      const error = new Error('This book has already been returned');
      error.statusCode = 400;
      throw error;
    }

    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.borrowRecord.update({
        where: { id: parseInt(borrowId) },
        data: {
          status: 'RETURNED',
          returnDate: new Date(),
        },
        include: {
          reader: true,
          copy: { include: { bookTitle: true } },
          librarian: { select: { id: true, fullName: true } },
        },
      });

      await tx.bookCopy.update({
        where: { id: record.copyId },
        data: { status: copyStatus },
      });

      return updated;
    });

    return result;
  }
}

module.exports = new BorrowService();
