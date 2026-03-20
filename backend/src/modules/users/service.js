const bcrypt = require('bcryptjs');
const prisma = require('../../config/database');

class UserService {
  async findAll() {
    return prisma.user.findMany({
      select: { id: true, username: true, fullName: true, role: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id) {
    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) },
      select: { id: true, username: true, fullName: true, role: true, createdAt: true },
    });
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }
    return user;
  }

  async create(data) {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    return prisma.user.create({
      data: { ...data, password: hashedPassword },
      select: { id: true, username: true, fullName: true, role: true, createdAt: true },
    });
  }

  async update(id, data) {
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }
    return prisma.user.update({
      where: { id: parseInt(id) },
      data,
      select: { id: true, username: true, fullName: true, role: true, createdAt: true },
    });
  }

  async delete(id) {
    return prisma.user.delete({ where: { id: parseInt(id) } });
  }
}

module.exports = new UserService();
