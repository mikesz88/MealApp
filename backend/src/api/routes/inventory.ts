import { Router, Request, Response, NextFunction } from 'express';
import { body, query, validationResult } from 'express-validator';
import { requireAuth } from '../middleware/auth';
import { createError } from '../middleware/error';
import { inventoryService } from '../../services/inventoryService';

export const inventoryRouter = Router();
inventoryRouter.use(requireAuth);

inventoryRouter.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('category').optional().isString(),
    query('sortBy').optional().isIn(['name', 'expirationDate', 'category', 'createdAt', 'quantity']),
    query('sortOrder').optional().isIn(['asc', 'desc']),
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await inventoryService.getItems(req.user!.id, {
        page: req.query.page ? Number(req.query.page) : undefined,
        limit: req.query.limit ? Number(req.query.limit) : undefined,
        category: req.query.category as string | undefined,
        sortBy: req.query.sortBy as string | undefined,
        sortOrder: req.query.sortOrder as 'asc' | 'desc' | undefined,
      });
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);

inventoryRouter.get(
  '/expiring-soon',
  [query('days').optional().isInt({ min: 1 })],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const days = req.query.days ? Number(req.query.days) : 7;
      const result = await inventoryService.getExpiringSoon(req.user!.id, days);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);

inventoryRouter.get(
  '/summary',
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await inventoryService.getSummary(req.user!.id);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);

inventoryRouter.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('quantity').isFloat({ gt: 0 }).withMessage('Quantity must be greater than 0'),
    body('unit').trim().notEmpty().withMessage('Unit is required'),
    body('category').trim().notEmpty().withMessage('Category is required'),
    body('expirationDate').optional().isISO8601(),
    body('purchaseDate').optional().isISO8601(),
    body('cost').optional().isFloat({ min: 0 }),
    body('notes').optional().isString(),
  ],
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw createError('Validation failed', 400, 'VALIDATION_ERROR', errors.array());
      }
      const item = await inventoryService.addItem(req.user!.id, req.body);
      res.status(201).json(item);
    } catch (err) {
      next(err);
    }
  },
);

inventoryRouter.put(
  '/:id',
  [
    body('name').optional().trim().notEmpty(),
    body('quantity').optional().isFloat({ min: 0 }),
    body('unit').optional().trim().notEmpty(),
    body('category').optional().trim().notEmpty(),
    body('expirationDate').optional().isISO8601(),
    body('cost').optional().isFloat({ min: 0 }),
    body('notes').optional().isString(),
  ],
  async (req: Request<{ id: string }>, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw createError('Validation failed', 400, 'VALIDATION_ERROR', errors.array());
      }
      const item = await inventoryService.updateItem(req.user!.id, req.params.id, req.body);
      res.json(item);
    } catch (err) {
      next(err);
    }
  },
);

inventoryRouter.delete(
  '/:id',
  async (req: Request<{ id: string }>, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await inventoryService.deleteItem(req.user!.id, req.params.id);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);
