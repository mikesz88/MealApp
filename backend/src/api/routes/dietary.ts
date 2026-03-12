import { Router, Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { requireAuth } from '../middleware/auth';
import { createError } from '../middleware/error';
import { dietaryService } from '../../services/dietaryService';

export const dietaryRouter = Router();
dietaryRouter.use(requireAuth);

dietaryRouter.get(
  '/restrictions',
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const restrictions = await dietaryService.getRestrictions(req.user!.id);
      res.json({ restrictions });
    } catch (err) {
      next(err);
    }
  },
);

dietaryRouter.post(
  '/restrictions',
  [
    body('type').trim().notEmpty().withMessage('Restriction type is required'),
    body('severity').optional().isIn(['strict', 'preference']).withMessage('Severity must be strict or preference'),
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw createError('Validation failed', 400, 'VALIDATION_ERROR', errors.array());
      }
      const restriction = await dietaryService.addRestriction(
        req.user!.id,
        req.body.type,
        req.body.severity,
      );
      res.status(201).json(restriction);
    } catch (err) {
      next(err);
    }
  },
);

dietaryRouter.delete(
  '/restrictions/:id',
  async (req: Request<{ id: string }>, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await dietaryService.removeRestriction(req.user!.id, req.params.id);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);

dietaryRouter.get(
  '/compatible-meals',
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await dietaryService.getCompatibleMeals(req.user!.id);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);
