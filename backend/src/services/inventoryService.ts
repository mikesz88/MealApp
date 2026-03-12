import { prisma } from '../db/prisma';
import { createError } from '../api/middleware/error';

interface GetItemsParams {
  page?: number;
  limit?: number;
  category?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export const inventoryService = {
  async getItems(userId: string, params: GetItemsParams = {}) {
    const { page = 1, limit = 20, category, sortBy = 'createdAt', sortOrder = 'desc' } = params;
    const skip = (page - 1) * limit;

    const where = {
      userId,
      ...(category && { category }),
    };

    const [items, total] = await Promise.all([
      prisma.inventoryItem.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      prisma.inventoryItem.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  },

  async addItem(userId: string, data: {
    name: string;
    quantity: number;
    unit: string;
    category: string;
    expirationDate?: string;
    purchaseDate?: string;
    cost?: number;
    notes?: string;
  }) {
    if (data.quantity <= 0) {
      throw createError('Quantity must be greater than 0', 400, 'VALIDATION_ERROR');
    }

    return prisma.inventoryItem.create({
      data: {
        userId,
        name: data.name,
        quantity: data.quantity,
        unit: data.unit,
        category: data.category,
        expirationDate: data.expirationDate ? new Date(data.expirationDate) : null,
        purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : new Date(),
        cost: data.cost ?? null,
        notes: data.notes ?? null,
      },
    });
  },

  async updateItem(userId: string, itemId: string, data: {
    name?: string;
    quantity?: number;
    unit?: string;
    category?: string;
    expirationDate?: string;
    cost?: number;
    notes?: string;
  }) {
    const item = await prisma.inventoryItem.findFirst({
      where: { id: itemId, userId },
    });

    if (!item) {
      throw createError('Item not found', 404, 'NOT_FOUND');
    }

    if (data.quantity !== undefined && data.quantity < 0) {
      throw createError('Quantity cannot be negative', 400, 'VALIDATION_ERROR');
    }

    return prisma.inventoryItem.update({
      where: { id: itemId },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.quantity !== undefined && { quantity: data.quantity }),
        ...(data.unit !== undefined && { unit: data.unit }),
        ...(data.category !== undefined && { category: data.category }),
        ...(data.expirationDate !== undefined && { expirationDate: new Date(data.expirationDate) }),
        ...(data.cost !== undefined && { cost: data.cost }),
        ...(data.notes !== undefined && { notes: data.notes }),
      },
    });
  },

  async deleteItem(userId: string, itemId: string) {
    const item = await prisma.inventoryItem.findFirst({
      where: { id: itemId, userId },
    });

    if (!item) {
      throw createError('Item not found', 404, 'NOT_FOUND');
    }

    await prisma.inventoryItem.delete({ where: { id: itemId } });
    return { message: 'Item removed' };
  },

  async getExpiringSoon(userId: string, days: number = 7) {
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);

    const items = await prisma.inventoryItem.findMany({
      where: {
        userId,
        expirationDate: {
          gte: now,
          lte: futureDate,
        },
      },
      orderBy: { expirationDate: 'asc' },
    });

    return { items, count: items.length };
  },

  async getSummary(userId: string) {
    const [totalItems, expiring] = await Promise.all([
      prisma.inventoryItem.count({ where: { userId } }),
      this.getExpiringSoon(userId),
    ]);

    const items = await prisma.inventoryItem.findMany({
      where: { userId },
      select: { category: true },
    });

    const categoryBreakdown: Record<string, number> = {};
    for (const item of items) {
      categoryBreakdown[item.category] = (categoryBreakdown[item.category] ?? 0) + 1;
    }

    return {
      totalItems,
      expiringSoonCount: expiring.count,
      categoryBreakdown,
    };
  },
};
