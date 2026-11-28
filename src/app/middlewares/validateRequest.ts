import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';

const validateRequest =
  (schema: z.ZodTypeAny) =>
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
        cookies: req.cookies,
      });
      req.body = (parsed as { body: unknown }).body;
      return next();
    } catch (error) {
      next(error);
    }
  };

export default validateRequest;
