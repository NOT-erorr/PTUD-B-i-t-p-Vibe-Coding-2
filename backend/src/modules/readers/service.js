const prisma = require('../../config/database');

class ReaderService {
  async findAll(search) {
    const where = search
      ? { fullName: { contains: search, mode: 'insensitive' } }
      : {};

    return prisma.reader.findMany({
      where,
      include: {
        borrowRecords: {
          where: { status: 'ACTIVE' },
          include: {
            copy: { include: { bookTitle: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id) {
    const reader = await prisma.reader.findUnique({
      where: { id: parseInt(id) },
      include: {
        borrowRecords: {
          include: {
            copy: { include: { bookTitle: true } },
            librarian: { select: { fullName: true } },
          },
          orderBy: { borrowDate: 'desc' },
        },
      },
    });
    if (!reader) {
      const error = new Error('Reader not found');
      error.statusCode = 404;
      throw error;
    }
    return reader;
  }

  async create(data) {
    return prisma.reader.create({
      data: {
        ...data,
        dob: new Date(data.dob),
      },
    });
  }

  async update(id, data) {
    if (data.dob) {
      data.dob = new Date(data.dob);
    }
    return prisma.reader.update({
      where: { id: parseInt(id) },
      data,
    });
  }

  async delete(id) {
    // Check for active borrows
    const activeBorrow = await prisma.borrowRecord.findFirst({
      where: { readerId: parseInt(id), status: 'ACTIVE' },
    });
    if (activeBorrow) {
      const error = new Error('Cannot delete reader with active borrow');
      error.statusCode = 400;
      throw error;
    }
    return prisma.reader.delete({ where: { id: parseInt(id) } });
  }
}

module.exports = new ReaderService();
