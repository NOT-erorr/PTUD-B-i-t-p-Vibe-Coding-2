const prisma = require('../../config/database');

class ReportService {
  async getTopBorrowedBooks(limit = 10) {
    const results = await prisma.borrowRecord.groupBy({
      by: ['copyId'],
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: limit,
    });

    // Enrich with book information
    const enriched = await Promise.all(
      results.map(async (item) => {
        const copy = await prisma.bookCopy.findUnique({
          where: { id: item.copyId },
          include: { bookTitle: { include: { category: true } } },
        });
        return {
          bookTitle: copy?.bookTitle?.name || 'Unknown',
          author: copy?.bookTitle?.author || 'Unknown',
          category: copy?.bookTitle?.category?.name || 'Unknown',
          copyId: item.copyId,
          borrowCount: item._count.id,
        };
      })
    );

    // Aggregate by book title
    const aggregated = {};
    for (const item of enriched) {
      if (!aggregated[item.bookTitle]) {
        aggregated[item.bookTitle] = {
          bookTitle: item.bookTitle,
          author: item.author,
          category: item.category,
          totalBorrows: 0,
        };
      }
      aggregated[item.bookTitle].totalBorrows += item.borrowCount;
    }

    return Object.values(aggregated)
      .sort((a, b) => b.totalBorrows - a.totalBorrows)
      .slice(0, limit);
  }

  async getUnreturnedBooks() {
    return prisma.borrowRecord.findMany({
      where: { status: 'ACTIVE' },
      include: {
        reader: true,
        copy: { include: { bookTitle: true } },
        librarian: { select: { id: true, fullName: true } },
      },
      orderBy: { borrowDate: 'asc' },
    });
  }

  async getDashboardStats() {
    const [totalBooks, totalCopies, totalReaders, activeBorrows, totalBorrows] =
      await Promise.all([
        prisma.bookTitle.count(),
        prisma.bookCopy.count(),
        prisma.reader.count(),
        prisma.borrowRecord.count({ where: { status: 'ACTIVE' } }),
        prisma.borrowRecord.count(),
      ]);

    const availableCopies = await prisma.bookCopy.count({
      where: { status: 'AVAILABLE' },
    });

    return {
      totalBooks,
      totalCopies,
      availableCopies,
      totalReaders,
      activeBorrows,
      totalBorrows,
    };
  }
}

module.exports = new ReportService();
