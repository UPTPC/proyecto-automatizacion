import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleOlimpiadasHttp } from '../olimpiadas/server/handler.js';

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  await handleOlimpiadasHttp(req, res);
}
