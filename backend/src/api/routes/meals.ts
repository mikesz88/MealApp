import { Router, Request, Response, NextFunction } from 'express';
import { body, query, validationResult } from 'express-validator';
import { requireAuth } from '../middleware/auth';
import { createError } from '../middleware/error';
import { mealService } from '../../services/mealService';

export const mealsRouter = Router();
mealsRouter.use(requireAuth);

mealsRouter.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('dietary').optional().isString(),
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const dietary = req.query.dietary
        ? (req.query.dietary as string).split(',').map((d) => d.trim())
        : undefined;
      const result = await mealService.getMeals(req.user!.id, {
        page: req.query.page ? Number(req.query.page) : undefined,
        limit: req.query.limit ? Number(req.query.limit) : undefined,
        dietary,
      });
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);

mealsRouter.get(
  '/my-recipes',
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await mealService.getMyRecipes(req.user!.id);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);

mealsRouter.get(
  '/suggest',
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const suggestions = await mealService.suggestMeals(req.user!.id);
      res.json({ suggestions });
    } catch (err) {
      next(err);
    }
  },
);

mealsRouter.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('instructions').trim().notEmpty().withMessage('Instructions are required'),
    body('servings').isInt({ min: 1 }).withMessage('Servings must be at least 1'),
    body('prepTime').isInt({ min: 0 }).withMessage('Prep time must be 0 or greater'),
    body('cookTime').isInt({ min: 0 }).withMessage('Cook time must be 0 or greater'),
    body('difficulty').isIn(['easy', 'medium', 'hard']).withMessage('Difficulty must be easy, medium, or hard'),
    body('dietaryTags').isArray().withMessage('Dietary tags must be an array'),
    body('ingredients').isArray({ min: 1 }).withMessage('At least one ingredient is required'),
    body('ingredients.*.ingredientName').trim().notEmpty().withMessage('Ingredient name is required'),
    body('ingredients.*.quantity').isFloat({ gt: 0 }).withMessage('Ingredient quantity must be greater than 0'),
    body('ingredients.*.unit').trim().notEmpty().withMessage('Ingredient unit is required'),
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw createError('Validation failed', 400, 'VALIDATION_ERROR', errors.array());
      }
      const meal = await mealService.createMeal(req.user!.id, req.body);
      res.status(201).json(meal);
    } catch (err) {
      next(err);
    }
  },
);

mealsRouter.get(
  '/:id',
  async (req: Request<{ id: string }>, res: Response, next: NextFunction): Promise<void> => {
    try {
      const meal = await mealService.getMealById(req.params.id);
      res.json(meal);
    } catch (err) {
      next(err);
    }
  },
);

mealsRouter.put(
  '/:id',
  [
    body('name').optional().trim().notEmpty(),
    body('description').optional().trim().notEmpty(),
    body('instructions').optional().trim().notEmpty(),
    body('servings').optional().isInt({ min: 1 }),
    body('prepTime').optional().isInt({ min: 0 }),
    body('cookTime').optional().isInt({ min: 0 }),
    body('difficulty').optional().isIn(['easy', 'medium', 'hard']),
    body('dietaryTags').optional().isArray(),
    body('ingredients').optional().isArray(),
  ],
  async (req: Request<{ id: string }>, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw createError('Validation failed', 400, 'VALIDATION_ERROR', errors.array());
      }
      const meal = await mealService.updateMeal(req.user!.id, req.params.id, req.body);
      res.json(meal);
    } catch (err) {
      next(err);
    }
  },
);

mealsRouter.delete(
  '/:id',
  async (req: Request<{ id: string }>, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await mealService.deleteMeal(req.user!.id, req.params.id);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);
