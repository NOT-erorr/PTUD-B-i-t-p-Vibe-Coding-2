const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {
      password: hashedPassword,
      fullName: 'System Administrator',
      role: 'ADMIN',
    },
    create: {
      username: 'admin',
      password: hashedPassword,
      fullName: 'System Administrator',
      role: 'ADMIN',
    },
  });
  console.log(`✅ Admin user created: ${admin.username}`);

  // Create librarian user
  const librarianPass = await bcrypt.hash('librarian123', 10);
  const librarian = await prisma.user.upsert({
    where: { username: 'librarian1' },
    update: {
      password: librarianPass,
      fullName: 'Jane Librarian',
      role: 'LIBRARIAN',
    },
    create: {
      username: 'librarian1',
      password: librarianPass,
      fullName: 'Jane Librarian',
      role: 'LIBRARIAN',
    },
  });
  console.log(`✅ Librarian user created: ${librarian.username}`);

  // Create categories
  const categories = ['Fiction', 'Non-Fiction', 'Science', 'Technology', 'History', 'Art'];
  for (const name of categories) {
    await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
  console.log(`✅ ${categories.length} categories created`);

  // Create sample readers (idempotent: avoid duplicates on re-run)
  const readers = [
    { fullName: 'Nguyen Van A', className: '12A1', dob: new Date('2005-03-15'), gender: 'MALE' },
    { fullName: 'Tran Thi B', className: '11B2', dob: new Date('2006-07-22'), gender: 'FEMALE' },
    { fullName: 'Le Van C', className: '10A3', dob: new Date('2007-11-10'), gender: 'MALE' },
  ];
  for (const reader of readers) {
    const existing = await prisma.reader.findFirst({
      where: {
        fullName: reader.fullName,
        className: reader.className,
        dob: reader.dob,
        gender: reader.gender,
      },
    });
    if (!existing) {
      await prisma.reader.create({ data: reader });
    }
  }
  console.log(`✅ ${readers.length} readers created`);

  // Create sample book titles with copies
  const fictionCat = await prisma.category.findUnique({ where: { name: 'Fiction' } });
  const scienceCat = await prisma.category.findUnique({ where: { name: 'Science' } });
  const techCat = await prisma.category.findUnique({ where: { name: 'Technology' } });

  const bookTitles = [
    { name: 'To Kill a Mockingbird', author: 'Harper Lee', publisher: 'HarperCollins', pages: 336, size: '20x14cm', categoryId: fictionCat.id },
    { name: '1984', author: 'George Orwell', publisher: 'Penguin Books', pages: 328, size: '19x13cm', categoryId: fictionCat.id },
    { name: 'A Brief History of Time', author: 'Stephen Hawking', publisher: 'Bantam Books', pages: 256, size: '21x15cm', categoryId: scienceCat.id },
    { name: 'Clean Code', author: 'Robert C. Martin', publisher: "Prentice Hall", pages: 464, size: '23x16cm', categoryId: techCat.id },
  ];

  for (const book of bookTitles) {
    const existing = await prisma.bookTitle.findFirst({
      where: {
        name: book.name,
        author: book.author,
        publisher: book.publisher,
        categoryId: book.categoryId,
      },
    });

    const titleId = existing?.id ?? (await prisma.bookTitle.create({ data: book })).id;

    // Create 3 copies for each title only if none exist
    const copiesCount = await prisma.bookCopy.count({
      where: { bookTitleId: titleId },
    });

    if (copiesCount === 0) {
      for (let i = 0; i < 3; i++) {
        await prisma.bookCopy.create({ data: { bookTitleId: titleId } });
      }
    }
  }
  console.log(`✅ ${bookTitles.length} book titles with copies created`);

  console.log('🎉 Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
