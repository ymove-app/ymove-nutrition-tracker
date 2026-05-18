import type { NextApiRequest, NextApiResponse } from 'next';
import { ymove } from '../../lib/ymove';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const { text } = req.body;
    if (!text || typeof text !== 'string') {
      res.status(400).json({ error: 'Missing `text` body parameter' });
      return;
    }

    const result = await ymove.foods.logText({ text });
    res.status(200).json(result);
  } catch (e: any) {
    res.status(500).json({ error: e?.message ?? 'Failed to parse meal' });
  }
}
