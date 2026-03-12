import { prisma } from '../db/prisma';
import { createError } from '../api/middleware/error';

export const dietaryService = {
  async getRestrictions(userId: string) {
    return prisma.dietaryRestriction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  },

  async addRestriction(userId: string, type: string, severity: string = 'strict') {
    const existing = await prisma.dietaryRestriction.findUnique({
      where: { userId_type: { userId, type } },
    });

    if (existing) {
      return prisma.dietaryRestriction.update({
        where: { id: existing.id },
        data: { severity },
      });
    }

    return prisma.dietaryRestriction.create({
      data: { userId, type, severity },
    });
  },

  async removeRestriction(userId: string, restrictionId: string) {
    const restriction = await prisma.dietaryRestriction.findFirst({
      where: { id: restrictionId, userId },
    });

    if (!restriction) {
      throw createError('Restriction not found', 404, 'NOT_FOUND');
    }

    await prisma.dietaryRestriction.delete({ where: { id: restrictionId } });
    return { message: 'Restriction removed' };
  },

  async getCompatibleMeals(userId: string) {
    const restrictions = await prisma.dietaryRestriction.findMany({
      where: { userId },
    });
    const restrictionTypes = restrictions.map((r) => r.type);

    const meals = await prisma.meal.findMany({
      where: {
        OR: [{ createdBy: null }, { createdBy: userId }],
      },
      include: { ingredients: true },
    });

    const compatible = meals.filter((meal) => {
      const tags = meal.dietaryTags as string[];
      return restrictionTypes.every((restriction) => tags.includes(restriction));
    });

    return { meals: compatible, count: compatible.length };
  },
};
