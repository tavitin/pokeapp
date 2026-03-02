const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

exports.getAll = async (type) => {
  const where = type
    ? { OR: [{ type1: type }, { type2: type }] }
    : {};

  return prisma.pokemon.findMany({
    where,
    orderBy: { id: 'asc' },
  });
};

exports.getById = async (id) => {
  return prisma.pokemon.findUnique({
    where: { id },
  });
};

exports.getTypeStats = async () => {
  // Contamos type1 y type2 por separado y los sumamos para tener el total real por tipo
  const byType1 = await prisma.pokemon.groupBy({
    by: ['type1'],
    _count: { type1: true },
  });

  const byType2 = await prisma.pokemon.groupBy({
    by: ['type2'],
    _count: { type2: true },
    where: { type2: { not: null } },
  });

  const counts = {};

  for (const row of byType1) {
    counts[row.type1] = (counts[row.type1] || 0) + row._count.type1;
  }
  for (const row of byType2) {
    if (row.type2) {
      counts[row.type2] = (counts[row.type2] || 0) + row._count.type2;
    }
  }

  return Object.entries(counts)
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count);
};

exports.getTopAttack = async () => {
  return prisma.pokemon.findMany({
    orderBy: { attack: 'desc' },
    take: 10,
    select: {
      id: true,
      name: true,
      attack: true,
      type1: true,
      imageUrl: true,
    },
  });
};
