# ymove-nutrition-tracker

Meal log with AI text-parse and food search, built on the [ymove Exercise Video API](https://ymove.app/exercise-api). Bevel-inspired three-method input (Describe / Search) backed by `/foods/log/text` + `/foods` search.

**Live demo:** _coming with first Vercel deploy_

## What's in here

- **Next.js 14** + **Tailwind** + **TypeScript**
- Calorie ring + macro bars (Lifesum-inspired)
- Two input methods backed by API routes (so the API key stays server-side):
  - **Describe a meal** → `/api/log-text` → `ymove.foods.logText()` (AI text-parse)
  - **Search food database** → `/api/search` → `ymove.foods.search()`
- Uses the official **`ymove-exercise-api`** SDK
- Works against the **demo key** by default

## Run locally

```bash
git clone https://github.com/ymoveapp/ymove-nutrition-tracker
cd ymove-nutrition-tracker
npm install
cp .env.example .env.local      # optional: drop in your real API key
npm run dev
```

Open http://localhost:3000.

## Get a real API key

Free trial at [ymove.app/exercise-api/signup](https://ymove.app/exercise-api/signup). No credit card.

```
YMOVE_API_KEY=your_key_here
```

## Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fymoveapp%2Fymove-nutrition-tracker&env=YMOVE_API_KEY&envDescription=Get%20a%20free%20trial%20key%20at%20ymove.app/exercise-api/signup&envLink=https%3A%2F%2Fymove.app%2Fexercise-api%2Fsignup)

## How it works

```ts
import { YMoveClient } from 'ymove-exercise-api';

const ymove = new YMoveClient(process.env.YMOVE_API_KEY || 'demo');

// AI parse: "grilled chicken with rice and broccoli"
const parsed = await ymove.foods.logText({ text });
// parsed.items[]:  { name, estimatedGrams, nutrition: { calories, protein, fat, carbs } }
// parsed.totals:   { calories, protein, fat, carbs }

// Search by name
const results = await ymove.foods.search({ q: 'oats', pageSize: 10 });
```

## Build with Claude

Hook up the ymove MCP server and ask Claude to extend this:

> Add a barcode scan input that calls /api/barcode and resolves a UPC to a food row.

The SDK already has `foods.barcode(upc)` for that.

## License

MIT
