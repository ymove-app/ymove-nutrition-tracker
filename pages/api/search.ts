import type { NextApiRequest, NextApiResponse } from 'next';
import { ymove } from '../../lib/ymove';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  if (!q) {
    res.status(400).json({ error: 'Missing `q` parameter' });
    return;
  }

  try {
    const result = await ymove.foods.search({ q, pageSize: 10 });
    res.status(200).json(result);
  } catch (e: any) {
    res.status(500).json({ error: e?.message ?? 'Search failed' });
  }
}
