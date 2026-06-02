import { Request, Response, NextFunction } from 'express';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  console.error(err);

  const statusCode = (err as Error & { statusCode?: number }).statusCode;

  if (statusCode) {
    res.status(statusCode).json({ message: err.message });
    return;
  }

  if (err.message.includes('Only image files')) {
    res.status(400).json({ message: err.message });
    return;
  }

  if ((err as { code?: string }).code === 'P2002') {
    res.status(409).json({ message: 'Email already exists' });
    return;
  }

  res.status(500).json({ message: 'Internal server error' });
}
