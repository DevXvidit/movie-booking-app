import type { ApiErrorBody } from '@movie-booking/shared';
import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError, z } from 'zod';

import { AppError } from '@/lib/app-error';
import { logger } from '@/lib/logger';

function body(code: string, message: string): ApiErrorBody {
  return { error: { code, message } };
}

export const notFound: RequestHandler = (req, res) => {
  res.status(404).json(body('not_found', `No route for ${req.method} ${req.path}`));
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    res.status(error.status).json(body(error.code, error.message));
    return;
  }
  if (error instanceof ZodError) {
    res.status(400).json(body('invalid_request', z.prettifyError(error)));
    return;
  }
  logger.error({ err: error }, 'Unhandled error');
  res.status(500).json(body('internal_error', 'Something went wrong'));
};
