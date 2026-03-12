# Project: Meal Order & Inventory Management App

## Project Overview
A full-stack meal planning and ordering application that helps users manage grocery inventory and generate meal suggestions based on available items. The app tracks what groceries users buy, respects dietary restrictions, and provides meal recommendations to reduce food waste and simplify meal planning.

### Core Features
- **Grocery Inventory Management**: Track items purchased, expiration dates, quantities
- **Dietary Restrictions**: Define and filter meals by allergies, vegetarian/vegan, gluten-free, etc.
- **Smart Meal Suggestions**: Generate meal ideas based on available ingredients (seeded vegetarian kid-friendly meals)
- **Custom Recipe Creation**: Create, edit, and delete your own recipes
- **Meal Planning**: Create weekly meal plans based on seeded or custom recipes
- **Purchase History**: View previous grocery runs and reorder favorite items

## Tech Stack
- **Frontend**: React 18+, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **State Management**: React Context API + useReducer
- **Testing**: Jest, React Testing Library
- **Real-time**: WebSockets for live inventory updates (optional)

## Project Structure
```
meal-app/
├── frontend/                      # React client application
│   ├── src/
│   │   ├── components/
│   │   │   ├── inventory/        # Grocery management components
│   │   │   ├── meals/            # Meal suggestion & planning components
│   │   │   ├── dietary/          # Dietary restrictions components
│   │   │   └── common/           # Reusable UI components
│   │   ├── hooks/
│   │   │   ├── useInventory.ts
│   │   │   ├── useMealSuggestions.ts
│   │   │   ├── useDietaryRestrictions.ts
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Inventory.tsx
│   │   │   ├── MealPlanner.tsx
│   │   │   └── Settings.tsx
│   │   ├── services/
│   │   │   └── api.ts           # API client utilities
│   │   ├── types/
│   │   │   └── index.ts
│   │   └── App.tsx
│   └── tests/
├── backend/                       # Express server
│   ├── src/
│   │   ├── api/
│   │   │   ├── routes/
│   │   │   │   ├── inventory.ts
│   │   │   │   ├── meals.ts
│   │   │   │   ├── dietary.ts
│   │   │   │   └── users.ts
│   │   │   └── middleware/
│   │   │       ├── auth.ts
│   │   │       └── error.ts
│   │   ├── services/
│   │   │   ├── inventoryService.ts
│   │   │   ├── mealService.ts
│   │   │   └── dietaryService.ts
│   │   ├── db/
│   │   │   └── seed.ts           # Database seeding
│   │   └── index.ts              # Server entry point
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   └── tests/
├── .env.example                   # Environment variables template
├── docker-compose.yml            # Optional: containerization
└── README.md

## Database Schema (Key Models)
- **User**: id, email, password, dietary restrictions, preferences
- **InventoryItem**: id, userId, name, quantity, unit, expirationDate, category, purchaseDate
- **Meal**: id, name, description, instructions, servings, prepTime, cookTime, difficulty, dietaryTags, createdBy (userId, null for seeded meals), createdAt
- **MealIngredient**: mealId, ingredientName, quantity, unit
- **DietaryRestriction**: id, userId, type (vegetarian, vegan, gluten-free, nut-allergy, etc.)
- **GroceryRun**: id, userId, date, totalCost, items
- **UserPreferences**: id, userId, favoriteMeals, dislikedIngredients

## Code Style & Conventions
- **Language**: TypeScript strict mode (no `any` types)
- **Exports**: Use named exports, not default exports
- **Functions**: Functional components with React hooks
- **Naming**: camelCase for variables/functions, PascalCase for components/classes
- **Formatting**: 2-space indentation, trailing commas, semicolons required
- **CSS**: Tailwind utility classes only, no custom CSS files
- **Async**: Use async/await over .then() chains
- **Error Handling**: All async operations must have try/catch with proper logging

## Development Commands
- `npm run dev`: Start dev server (frontend + backend concurrently)
- `npm run dev:frontend`: Start React dev server (port 3000)
- `npm run dev:backend`: Start Express server (port 5000)
- `npm run build`: Build both frontend and backend
- `npm test`: Run test suite for both apps
- `npm run lint`: Check TypeScript and ESLint
- `npm run db:migrate`: Run Prisma migrations
- `npm run db:seed`: Populate database with sample meals and ingredients
- `npm run db:studio`: Open Prisma Studio (visual database viewer)
- `npm run type-check`: Verify TypeScript types

## API Routes Structure
### Inventory Routes (`/api/inventory`)
- `GET /` - List user's inventory items
- `POST /` - Add new inventory item
- `PUT /:id` - Update item quantity/expiration
- `DELETE /:id` - Remove item
- `POST /import` - Import from grocery receipt/CSV
- `GET /expiring-soon` - Items expiring in next 7 days

### Meal Routes (`/api/meals`)
- `GET /` - Get all meals (seeded + custom, with pagination)
- `GET /suggest` - Get meal suggestions based on inventory
- `POST /` - Create new custom recipe (authenticated users)
- `GET /my-recipes` - Get recipes you created
- `GET /:id` - Get meal details
- `PUT /:id` - Update your own custom recipe
- `DELETE /:id` - Delete your own custom recipe

### Dietary Routes (`/api/dietary`)
- `GET /restrictions` - Get user's dietary restrictions
- `POST /restrictions` - Add restriction
- `DELETE /restrictions/:id` - Remove restriction
- `GET /compatible-meals` - Meals matching user's restrictions

## Important Implementation Notes

### Inventory Management
- Track inventory as kitchen "inventory items" (not shopping list items)
- Inventory items come FROM grocery runs (purchases)
- Always validate quantity changes don't go negative
- Handle fractional quantities (1.5 cups, 0.5 kg)
- Support multiple unit types (cups, tbsp, g, kg, oz, lb, pieces, etc.)

### Meal Suggestion Algorithm
1. Parse user's inventory (items available)
2. Check dietary restrictions
3. Match inventory items to meal ingredients
4. Rank meals by:
   - % of ingredients available (prefer high %)
   - Prep time (prefer quick meals)
   - Dietary compliance (essential)
5. Return suggestions with missing ingredients if needed

### Dietary Restrictions
- Store as flags/array: ['vegetarian', 'nut-allergy', 'gluten-free']
- Every meal must have compatible dietary tags
- If user has restrictions, only suggest compatible meals
- Filter recipes in backend before sending to frontend

### Error Handling
- All errors should return consistent JSON: `{ error: string, code: string, details?: any }`
- Log all errors to console in development
- Return 400 for validation errors, 401 for auth, 500 for server errors
- Never expose internal error details to frontend in production

## Testing Strategy
- Unit tests for services (inventoryService, mealService, dietaryService)
- Component tests for major UI features (add item, view inventory, get suggestions)
- Integration tests for critical API routes
- Target 70%+ coverage on business logic

## Performance & Optimization
- Paginate inventory lists (default 20 items)
- Cache meal database in frontend (refresh on demand)
- Use useCallback for expensive computations
- Index database on: userId, expirationDate, mealId
- Debounce search/filter inputs (300ms)

## Security Notes
- Implement JWT authentication (HttpOnly cookies)
- All API routes require user authentication
- Validate all user inputs server-side
- Never trust client-side dietary restriction data (verify server-side)
- Hash passwords with bcrypt (12 rounds)
- CORS: Allow only frontend origin in production

## Git Workflow
- Feature branches: `feature/descriptive-name`
- Bug fixes: `fix/descriptive-name`
- Main branch is production-ready
- Require passing tests before merge

## Known Limitations & Future Work
- Manual ingredient entry only for custom recipes (no barcode scanning yet)
- Seeded meal database is vegetarian kid-friendly focused (future: expand variety)
- No multi-user household support (future)
- No image recognition for receipts (future)
- No LLM-based meal generation (future: use Anthropic API)
- No recipe adjustment for serving size (future)

## References & Documentation
For detailed implementation patterns, see:
- `/docs/inventory-management.md` - Detailed inventory logic
- `/docs/meal-suggestions.md` - Algorithm details
- `/docs/dietary-restrictions.md` - Restriction handling
- `/docs/api-examples.md` - API request/response examples
