import { prisma } from '../db/prisma';
import { createError } from '../api/middleware/error';

interface GetMealsParams {
  page?: number;
  limit?: number;
  dietary?: string[];
}

interface MealInput {
  name: string;
  description: string;
  instructions: string;
  servings: number;
  prepTime: number;
  cookTime: number;
  difficulty: string;
  dietaryTags: string[];
  ingredients: Array<{ ingredientName: string; quantity: number; unit: string }>;
}

export const mealService = {
  async getMeals(userId: string, params: GetMealsParams = {}) {
    const { page = 1, limit = 20, dietary } = params;
    const skip = (page - 1) * limit;

    const meals = await prisma.meal.findMany({
      where: {
        OR: [{ createdBy: null }, { createdBy: userId }],
      },
      include: { ingredients: true },
      skip,
      take: limit,
      orderBy: { name: 'asc' },
    });

    const filtered = dietary && dietary.length > 0
      ? meals.filter((meal) => {
          const tags = meal.dietaryTags as string[];
          return dietary.every((d) => tags.includes(d));
        })
      : meals;

    const total = await prisma.meal.count({
      where: {
        OR: [{ createdBy: null }, { createdBy: userId }],
      },
    });

    return { meals: filtered, total, page, totalPages: Math.ceil(total / limit) };
  },

  async getMealById(mealId: string) {
    const meal = await prisma.meal.findUnique({
      where: { id: mealId },
      include: { ingredients: true },
    });

    if (!meal) {
      throw createError('Meal not found', 404, 'NOT_FOUND');
    }

    return meal;
  },

  async suggestMeals(userId: string) {
    const inventory = await prisma.inventoryItem.findMany({
      where: { userId },
    });
    const inventoryNames = new Set(
      inventory.map((item) => item.name.toLowerCase().trim()),
    );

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

    const scored = meals
      .filter((meal) => {
        const tags = meal.dietaryTags as string[];
        return restrictionTypes.every((restriction) => tags.includes(restriction));
      })
      .map((meal) => {
        const totalIngredients = meal.ingredients.length;
        const availableIngredients = meal.ingredients.filter((ing) =>
          inventoryNames.has(ing.ingredientName.toLowerCase().trim()),
        );
        const missingIngredients = meal.ingredients.filter((ing) =>
          !inventoryNames.has(ing.ingredientName.toLowerCase().trim()),
        );
        const availabilityScore = totalIngredients > 0
          ? availableIngredients.length / totalIngredients
          : 0;

        return {
          meal,
          availabilityScore: Math.round(availabilityScore * 100),
          missingIngredients: missingIngredients.map((i) => i.ingredientName),
        };
      });

    scored.sort((a, b) => {
      if (b.availabilityScore !== a.availabilityScore) {
        return b.availabilityScore - a.availabilityScore;
      }
      return a.meal.prepTime - b.meal.prepTime;
    });

    return scored.slice(0, 10);
  },

  async createMeal(userId: string, data: MealInput) {
    return prisma.$transaction(async (tx) => {
      const meal = await tx.meal.create({
        data: {
          name: data.name,
          description: data.description,
          instructions: data.instructions,
          servings: data.servings,
          prepTime: data.prepTime,
          cookTime: data.cookTime,
          difficulty: data.difficulty,
          dietaryTags: data.dietaryTags,
          createdBy: userId,
        },
      });

      if (data.ingredients.length > 0) {
        await tx.mealIngredient.createMany({
          data: data.ingredients.map((ing) => ({
            mealId: meal.id,
            ingredientName: ing.ingredientName,
            quantity: ing.quantity,
            unit: ing.unit,
          })),
        });
      }

      return tx.meal.findUnique({
        where: { id: meal.id },
        include: { ingredients: true },
      });
    });
  },

  async updateMeal(userId: string, mealId: string, data: Partial<MealInput>) {
    const meal = await prisma.meal.findUnique({ where: { id: mealId } });

    if (!meal) {
      throw createError('Meal not found', 404, 'NOT_FOUND');
    }

    if (meal.createdBy !== userId) {
      throw createError('You can only edit your own recipes', 403, 'FORBIDDEN');
    }

    return prisma.$transaction(async (tx) => {
      await tx.meal.update({
        where: { id: mealId },
        data: {
          ...(data.name !== undefined && { name: data.name }),
          ...(data.description !== undefined && { description: data.description }),
          ...(data.instructions !== undefined && { instructions: data.instructions }),
          ...(data.servings !== undefined && { servings: data.servings }),
          ...(data.prepTime !== undefined && { prepTime: data.prepTime }),
          ...(data.cookTime !== undefined && { cookTime: data.cookTime }),
          ...(data.difficulty !== undefined && { difficulty: data.difficulty }),
          ...(data.dietaryTags !== undefined && { dietaryTags: data.dietaryTags }),
        },
      });

      if (data.ingredients !== undefined) {
        await tx.mealIngredient.deleteMany({ where: { mealId } });
        if (data.ingredients.length > 0) {
          await tx.mealIngredient.createMany({
            data: data.ingredients.map((ing) => ({
              mealId,
              ingredientName: ing.ingredientName,
              quantity: ing.quantity,
              unit: ing.unit,
            })),
          });
        }
      }

      return tx.meal.findUnique({
        where: { id: mealId },
        include: { ingredients: true },
      });
    });
  },

  async deleteMeal(userId: string, mealId: string) {
    const meal = await prisma.meal.findUnique({ where: { id: mealId } });

    if (!meal) {
      throw createError('Meal not found', 404, 'NOT_FOUND');
    }

    if (meal.createdBy !== userId) {
      throw createError('You can only delete your own recipes', 403, 'FORBIDDEN');
    }

    await prisma.meal.delete({ where: { id: mealId } });
    return { message: 'Meal deleted' };
  },

  async getMyRecipes(userId: string) {
    const meals = await prisma.meal.findMany({
      where: { createdBy: userId },
      include: { ingredients: true },
      orderBy: { createdAt: 'desc' },
    });

    return { meals, count: meals.length };
  },
};
