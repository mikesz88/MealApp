import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const meals = [
  {
    name: 'Classic Mac and Cheese',
    description: 'Creamy, comforting macaroni and cheese that kids love.',
    instructions: '1. Cook macaroni according to package directions, drain.\n2. In a saucepan, melt butter over medium heat.\n3. Stir in flour and cook 1 minute.\n4. Gradually whisk in milk, cook until thickened (3-4 min).\n5. Remove from heat, stir in shredded cheese until melted.\n6. Add cooked pasta to cheese sauce, stir to combine.\n7. Season with salt and pepper. Serve warm.',
    servings: 4,
    prepTime: 10,
    cookTime: 20,
    difficulty: 'easy',
    dietaryTags: ['vegetarian', 'kid-friendly'],
    ingredients: [
      { ingredientName: 'macaroni pasta', quantity: 2, unit: 'cups' },
      { ingredientName: 'cheddar cheese', quantity: 2, unit: 'cups' },
      { ingredientName: 'milk', quantity: 1, unit: 'cup' },
      { ingredientName: 'butter', quantity: 2, unit: 'tbsp' },
      { ingredientName: 'flour', quantity: 2, unit: 'tbsp' },
    ],
  },
  {
    name: 'Spaghetti with Marinara',
    description: 'Simple spaghetti with a classic tomato marinara sauce.',
    instructions: '1. Cook spaghetti in salted boiling water until al dente, drain.\n2. Heat olive oil in a pan over medium heat.\n3. Sauté garlic for 30 seconds.\n4. Add crushed tomatoes, basil, salt, and pepper.\n5. Simmer 15 minutes, stirring occasionally.\n6. Toss sauce with cooked spaghetti.\n7. Top with parmesan cheese.',
    servings: 4,
    prepTime: 5,
    cookTime: 20,
    difficulty: 'easy',
    dietaryTags: ['vegetarian', 'kid-friendly'],
    ingredients: [
      { ingredientName: 'spaghetti', quantity: 1, unit: 'lb' },
      { ingredientName: 'crushed tomatoes', quantity: 28, unit: 'oz' },
      { ingredientName: 'garlic', quantity: 3, unit: 'pieces' },
      { ingredientName: 'olive oil', quantity: 2, unit: 'tbsp' },
      { ingredientName: 'basil', quantity: 1, unit: 'tsp' },
      { ingredientName: 'parmesan cheese', quantity: 0.5, unit: 'cup' },
    ],
  },
  {
    name: 'Veggie Quesadillas',
    description: 'Crispy tortillas filled with cheese and colorful veggies.',
    instructions: '1. Dice bell pepper and onion.\n2. Sauté veggies in a pan with a little oil until soft (5 min).\n3. Place a tortilla in a clean pan over medium heat.\n4. Sprinkle half with cheese, add sautéed veggies.\n5. Fold tortilla in half, cook 2-3 min per side until golden.\n6. Cut into wedges and serve with salsa or sour cream.',
    servings: 2,
    prepTime: 10,
    cookTime: 10,
    difficulty: 'easy',
    dietaryTags: ['vegetarian', 'kid-friendly'],
    ingredients: [
      { ingredientName: 'flour tortillas', quantity: 4, unit: 'pieces' },
      { ingredientName: 'cheddar cheese', quantity: 1, unit: 'cup' },
      { ingredientName: 'bell pepper', quantity: 1, unit: 'pieces' },
      { ingredientName: 'onion', quantity: 0.5, unit: 'pieces' },
      { ingredientName: 'olive oil', quantity: 1, unit: 'tbsp' },
    ],
  },
  {
    name: 'Homemade Cheese Pizza',
    description: 'Simple homemade pizza with gooey mozzarella cheese.',
    instructions: '1. Preheat oven to 450°F.\n2. Roll out pizza dough on a floured surface.\n3. Transfer to a baking sheet or pizza stone.\n4. Spread marinara sauce evenly over dough.\n5. Top with shredded mozzarella.\n6. Bake 12-15 minutes until crust is golden and cheese is bubbly.\n7. Let cool 5 minutes, slice and serve.',
    servings: 4,
    prepTime: 15,
    cookTime: 15,
    difficulty: 'easy',
    dietaryTags: ['vegetarian', 'kid-friendly'],
    ingredients: [
      { ingredientName: 'pizza dough', quantity: 1, unit: 'lb' },
      { ingredientName: 'marinara sauce', quantity: 0.5, unit: 'cup' },
      { ingredientName: 'mozzarella cheese', quantity: 2, unit: 'cups' },
      { ingredientName: 'olive oil', quantity: 1, unit: 'tbsp' },
    ],
  },
  {
    name: 'Vegetable Fried Rice',
    description: 'Quick and easy fried rice loaded with colorful vegetables.',
    instructions: '1. Heat sesame oil in a large pan or wok over high heat.\n2. Add diced carrots and peas, stir-fry 3 minutes.\n3. Push veggies to the side, scramble eggs in the pan.\n4. Add cooked rice, soy sauce, and mix everything together.\n5. Stir-fry 3-4 minutes until rice is heated through.\n6. Top with green onions and serve.',
    servings: 4,
    prepTime: 10,
    cookTime: 10,
    difficulty: 'easy',
    dietaryTags: ['vegetarian', 'kid-friendly'],
    ingredients: [
      { ingredientName: 'cooked rice', quantity: 3, unit: 'cups' },
      { ingredientName: 'eggs', quantity: 2, unit: 'pieces' },
      { ingredientName: 'carrots', quantity: 1, unit: 'cup' },
      { ingredientName: 'peas', quantity: 0.5, unit: 'cup' },
      { ingredientName: 'soy sauce', quantity: 2, unit: 'tbsp' },
      { ingredientName: 'sesame oil', quantity: 1, unit: 'tbsp' },
      { ingredientName: 'green onions', quantity: 2, unit: 'pieces' },
    ],
  },
  {
    name: 'Bean Tacos',
    description: 'Flavorful black bean tacos with fresh toppings.',
    instructions: '1. Heat black beans in a saucepan with cumin and garlic powder.\n2. Mash beans slightly with a fork for texture.\n3. Warm taco shells in the oven or microwave.\n4. Fill shells with bean mixture.\n5. Top with shredded cheese, lettuce, and diced tomatoes.\n6. Add sour cream or salsa if desired.',
    servings: 4,
    prepTime: 10,
    cookTime: 10,
    difficulty: 'easy',
    dietaryTags: ['vegetarian', 'kid-friendly'],
    ingredients: [
      { ingredientName: 'black beans', quantity: 15, unit: 'oz' },
      { ingredientName: 'taco shells', quantity: 8, unit: 'pieces' },
      { ingredientName: 'cheddar cheese', quantity: 0.5, unit: 'cup' },
      { ingredientName: 'lettuce', quantity: 1, unit: 'cup' },
      { ingredientName: 'tomatoes', quantity: 1, unit: 'pieces' },
      { ingredientName: 'cumin', quantity: 1, unit: 'tsp' },
    ],
  },
  {
    name: 'Grilled Cheese Sandwich',
    description: 'Golden, crispy grilled cheese sandwiches.',
    instructions: '1. Butter one side of each bread slice.\n2. Place one slice butter-side down in a pan over medium heat.\n3. Layer cheese slices on top.\n4. Place second bread slice on top, butter-side up.\n5. Cook 3-4 minutes until golden, flip carefully.\n6. Cook another 3-4 minutes until cheese is melted.\n7. Cut in half and serve.',
    servings: 2,
    prepTime: 5,
    cookTime: 10,
    difficulty: 'easy',
    dietaryTags: ['vegetarian', 'kid-friendly'],
    ingredients: [
      { ingredientName: 'bread', quantity: 4, unit: 'pieces' },
      { ingredientName: 'cheddar cheese', quantity: 4, unit: 'pieces' },
      { ingredientName: 'butter', quantity: 2, unit: 'tbsp' },
    ],
  },
  {
    name: 'Creamy Tomato Soup',
    description: 'Smooth and comforting tomato soup, perfect with grilled cheese.',
    instructions: '1. Heat olive oil in a pot over medium heat.\n2. Sauté diced onion until soft (5 min).\n3. Add garlic, cook 30 seconds.\n4. Add crushed tomatoes, vegetable broth, and sugar.\n5. Simmer 15 minutes.\n6. Blend with an immersion blender until smooth.\n7. Stir in cream, season with salt and pepper.',
    servings: 4,
    prepTime: 10,
    cookTime: 20,
    difficulty: 'easy',
    dietaryTags: ['vegetarian', 'kid-friendly', 'gluten-free'],
    ingredients: [
      { ingredientName: 'crushed tomatoes', quantity: 28, unit: 'oz' },
      { ingredientName: 'vegetable broth', quantity: 1, unit: 'cup' },
      { ingredientName: 'onion', quantity: 1, unit: 'pieces' },
      { ingredientName: 'garlic', quantity: 2, unit: 'pieces' },
      { ingredientName: 'heavy cream', quantity: 0.25, unit: 'cup' },
      { ingredientName: 'olive oil', quantity: 1, unit: 'tbsp' },
      { ingredientName: 'sugar', quantity: 1, unit: 'tsp' },
    ],
  },
  {
    name: 'Pasta Primavera',
    description: 'Colorful pasta loaded with fresh seasonal vegetables.',
    instructions: '1. Cook penne pasta according to package, drain and reserve 1/2 cup pasta water.\n2. Heat olive oil in a large pan over medium heat.\n3. Sauté zucchini, bell pepper, and cherry tomatoes 5-6 minutes.\n4. Add garlic, cook 30 seconds.\n5. Add cooked pasta and a splash of pasta water.\n6. Toss with parmesan, salt, and pepper.\n7. Serve topped with fresh basil.',
    servings: 4,
    prepTime: 10,
    cookTime: 15,
    difficulty: 'easy',
    dietaryTags: ['vegetarian', 'kid-friendly'],
    ingredients: [
      { ingredientName: 'penne pasta', quantity: 1, unit: 'lb' },
      { ingredientName: 'zucchini', quantity: 1, unit: 'pieces' },
      { ingredientName: 'bell pepper', quantity: 1, unit: 'pieces' },
      { ingredientName: 'cherry tomatoes', quantity: 1, unit: 'cup' },
      { ingredientName: 'garlic', quantity: 2, unit: 'pieces' },
      { ingredientName: 'parmesan cheese', quantity: 0.5, unit: 'cup' },
      { ingredientName: 'olive oil', quantity: 2, unit: 'tbsp' },
    ],
  },
  {
    name: 'Veggie Stir-Fry with Rice',
    description: 'Quick vegetable stir-fry with a savory soy sauce glaze.',
    instructions: '1. Heat vegetable oil in a wok or large pan over high heat.\n2. Add broccoli florets and sliced carrots, stir-fry 3 min.\n3. Add sliced bell pepper and snap peas, stir-fry 2 min.\n4. Mix soy sauce, sesame oil, and cornstarch in a small bowl.\n5. Pour sauce over vegetables, toss to coat.\n6. Cook 1-2 minutes until sauce thickens.\n7. Serve over cooked rice.',
    servings: 4,
    prepTime: 10,
    cookTime: 10,
    difficulty: 'easy',
    dietaryTags: ['vegetarian', 'kid-friendly'],
    ingredients: [
      { ingredientName: 'broccoli', quantity: 2, unit: 'cups' },
      { ingredientName: 'carrots', quantity: 1, unit: 'cup' },
      { ingredientName: 'bell pepper', quantity: 1, unit: 'pieces' },
      { ingredientName: 'snap peas', quantity: 1, unit: 'cup' },
      { ingredientName: 'soy sauce', quantity: 3, unit: 'tbsp' },
      { ingredientName: 'sesame oil', quantity: 1, unit: 'tbsp' },
      { ingredientName: 'cooked rice', quantity: 3, unit: 'cups' },
    ],
  },
  {
    name: 'Cheese Omelette',
    description: 'Fluffy cheese omelette, a quick and satisfying meal.',
    instructions: '1. Beat eggs with a splash of milk, salt, and pepper.\n2. Heat butter in a non-stick pan over medium heat.\n3. Pour in egg mixture, let set for 1 minute.\n4. Gently push edges toward center, tilt pan to let uncooked egg flow.\n5. When almost set, sprinkle cheese on one half.\n6. Fold omelette in half, cook 30 more seconds.\n7. Slide onto plate and serve.',
    servings: 1,
    prepTime: 5,
    cookTime: 5,
    difficulty: 'easy',
    dietaryTags: ['vegetarian', 'kid-friendly', 'gluten-free'],
    ingredients: [
      { ingredientName: 'eggs', quantity: 3, unit: 'pieces' },
      { ingredientName: 'cheddar cheese', quantity: 0.5, unit: 'cup' },
      { ingredientName: 'milk', quantity: 1, unit: 'tbsp' },
      { ingredientName: 'butter', quantity: 1, unit: 'tbsp' },
    ],
  },
  {
    name: 'Pancakes',
    description: 'Fluffy, golden pancakes perfect for breakfast or dinner.',
    instructions: '1. Mix flour, sugar, baking powder, and salt in a bowl.\n2. In another bowl, whisk together milk, egg, and melted butter.\n3. Pour wet ingredients into dry, stir until just combined (lumps are fine).\n4. Heat a griddle or pan over medium heat, lightly grease.\n5. Pour 1/4 cup batter per pancake.\n6. Cook until bubbles form on surface, flip and cook 1-2 more minutes.\n7. Serve with maple syrup and fresh fruit.',
    servings: 4,
    prepTime: 10,
    cookTime: 15,
    difficulty: 'easy',
    dietaryTags: ['vegetarian', 'kid-friendly'],
    ingredients: [
      { ingredientName: 'flour', quantity: 1.5, unit: 'cups' },
      { ingredientName: 'milk', quantity: 1.25, unit: 'cups' },
      { ingredientName: 'eggs', quantity: 1, unit: 'pieces' },
      { ingredientName: 'butter', quantity: 3, unit: 'tbsp' },
      { ingredientName: 'sugar', quantity: 2, unit: 'tbsp' },
      { ingredientName: 'baking powder', quantity: 2, unit: 'tsp' },
    ],
  },
  {
    name: 'Black Bean Burrito Bowl',
    description: 'A hearty bowl with seasoned black beans, rice, and fresh toppings.',
    instructions: '1. Heat black beans with cumin, chili powder, and garlic powder.\n2. Prepare toppings: dice tomatoes, shred lettuce, slice avocado.\n3. Scoop warm rice into bowls.\n4. Top with seasoned black beans.\n5. Add corn, tomatoes, lettuce, and avocado.\n6. Drizzle with sour cream or salsa.\n7. Sprinkle with cheese and serve.',
    servings: 4,
    prepTime: 10,
    cookTime: 10,
    difficulty: 'easy',
    dietaryTags: ['vegetarian', 'kid-friendly', 'gluten-free'],
    ingredients: [
      { ingredientName: 'black beans', quantity: 15, unit: 'oz' },
      { ingredientName: 'cooked rice', quantity: 2, unit: 'cups' },
      { ingredientName: 'corn', quantity: 1, unit: 'cup' },
      { ingredientName: 'tomatoes', quantity: 1, unit: 'pieces' },
      { ingredientName: 'avocado', quantity: 1, unit: 'pieces' },
      { ingredientName: 'cheddar cheese', quantity: 0.5, unit: 'cup' },
      { ingredientName: 'cumin', quantity: 1, unit: 'tsp' },
    ],
  },
  {
    name: 'Penne with Pesto',
    description: 'Penne pasta tossed in a vibrant basil pesto sauce.',
    instructions: '1. Cook penne pasta according to package, drain and reserve 1/2 cup pasta water.\n2. Toss hot pasta with pesto sauce.\n3. Add a splash of pasta water to loosen if needed.\n4. Mix in cherry tomatoes and mozzarella.\n5. Season with salt and pepper.\n6. Serve topped with extra parmesan.',
    servings: 4,
    prepTime: 5,
    cookTime: 12,
    difficulty: 'easy',
    dietaryTags: ['vegetarian', 'kid-friendly'],
    ingredients: [
      { ingredientName: 'penne pasta', quantity: 1, unit: 'lb' },
      { ingredientName: 'pesto sauce', quantity: 0.5, unit: 'cup' },
      { ingredientName: 'cherry tomatoes', quantity: 1, unit: 'cup' },
      { ingredientName: 'mozzarella cheese', quantity: 1, unit: 'cup' },
      { ingredientName: 'parmesan cheese', quantity: 0.25, unit: 'cup' },
    ],
  },
  {
    name: 'Baked Sweet Potato with Toppings',
    description: 'Baked sweet potatoes loaded with your favorite toppings.',
    instructions: '1. Preheat oven to 400°F.\n2. Wash sweet potatoes, prick with a fork several times.\n3. Place on a baking sheet, bake 45 minutes until tender.\n4. Cut open and fluff the inside with a fork.\n5. Top with butter, a sprinkle of cinnamon.\n6. Add black beans and cheese for a savory version.\n7. Or top with brown sugar and marshmallows for sweet.',
    servings: 2,
    prepTime: 5,
    cookTime: 45,
    difficulty: 'easy',
    dietaryTags: ['vegetarian', 'kid-friendly', 'gluten-free'],
    ingredients: [
      { ingredientName: 'sweet potatoes', quantity: 2, unit: 'pieces' },
      { ingredientName: 'butter', quantity: 2, unit: 'tbsp' },
      { ingredientName: 'cinnamon', quantity: 0.5, unit: 'tsp' },
      { ingredientName: 'black beans', quantity: 0.5, unit: 'cup' },
      { ingredientName: 'cheddar cheese', quantity: 0.5, unit: 'cup' },
    ],
  },
  {
    name: 'Scrambled Eggs with Toast',
    description: 'Soft, fluffy scrambled eggs served with buttered toast.',
    instructions: '1. Crack eggs into a bowl, add milk, salt, and pepper.\n2. Whisk until well combined.\n3. Heat butter in a non-stick pan over medium-low heat.\n4. Pour in egg mixture.\n5. Stir gently with a spatula as eggs set, creating soft curds.\n6. Remove from heat while eggs are still slightly wet.\n7. Serve with buttered toast.',
    servings: 2,
    prepTime: 5,
    cookTime: 5,
    difficulty: 'easy',
    dietaryTags: ['vegetarian', 'kid-friendly'],
    ingredients: [
      { ingredientName: 'eggs', quantity: 4, unit: 'pieces' },
      { ingredientName: 'milk', quantity: 2, unit: 'tbsp' },
      { ingredientName: 'butter', quantity: 1, unit: 'tbsp' },
      { ingredientName: 'bread', quantity: 4, unit: 'pieces' },
    ],
  },
  {
    name: 'Veggie Burgers',
    description: 'Hearty homemade veggie burgers with a crispy exterior.',
    instructions: '1. Mash black beans in a bowl, leaving some chunks.\n2. Add breadcrumbs, egg, diced onion, garlic, cumin, and salt.\n3. Mix well and form into 4 patties.\n4. Heat oil in a pan over medium heat.\n5. Cook patties 4-5 minutes per side until crispy.\n6. Serve on buns with lettuce, tomato, and condiments.',
    servings: 4,
    prepTime: 15,
    cookTime: 10,
    difficulty: 'easy',
    dietaryTags: ['vegetarian', 'kid-friendly'],
    ingredients: [
      { ingredientName: 'black beans', quantity: 15, unit: 'oz' },
      { ingredientName: 'breadcrumbs', quantity: 0.5, unit: 'cup' },
      { ingredientName: 'eggs', quantity: 1, unit: 'pieces' },
      { ingredientName: 'onion', quantity: 0.5, unit: 'pieces' },
      { ingredientName: 'garlic', quantity: 2, unit: 'pieces' },
      { ingredientName: 'hamburger buns', quantity: 4, unit: 'pieces' },
      { ingredientName: 'lettuce', quantity: 4, unit: 'pieces' },
    ],
  },
  {
    name: 'Caprese Salad',
    description: 'Fresh mozzarella, tomatoes, and basil with balsamic glaze.',
    instructions: '1. Slice fresh mozzarella and tomatoes into rounds.\n2. Arrange alternating slices on a plate.\n3. Tuck fresh basil leaves between slices.\n4. Drizzle with olive oil and balsamic glaze.\n5. Season with salt and pepper.\n6. Serve immediately as a light meal or side.',
    servings: 2,
    prepTime: 10,
    cookTime: 0,
    difficulty: 'easy',
    dietaryTags: ['vegetarian', 'kid-friendly', 'gluten-free'],
    ingredients: [
      { ingredientName: 'fresh mozzarella', quantity: 8, unit: 'oz' },
      { ingredientName: 'tomatoes', quantity: 2, unit: 'pieces' },
      { ingredientName: 'basil', quantity: 0.25, unit: 'cup' },
      { ingredientName: 'olive oil', quantity: 2, unit: 'tbsp' },
      { ingredientName: 'balsamic glaze', quantity: 1, unit: 'tbsp' },
    ],
  },
  {
    name: 'Minestrone Soup',
    description: 'Hearty Italian vegetable soup with pasta and beans.',
    instructions: '1. Heat olive oil in a large pot over medium heat.\n2. Sauté diced onion, carrots, and celery 5 minutes.\n3. Add garlic, cook 30 seconds.\n4. Add diced tomatoes, vegetable broth, and Italian seasoning.\n5. Bring to a boil, add small pasta and kidney beans.\n6. Simmer 10-12 minutes until pasta is tender.\n7. Season with salt and pepper, serve with parmesan.',
    servings: 6,
    prepTime: 15,
    cookTime: 25,
    difficulty: 'easy',
    dietaryTags: ['vegetarian', 'kid-friendly'],
    ingredients: [
      { ingredientName: 'onion', quantity: 1, unit: 'pieces' },
      { ingredientName: 'carrots', quantity: 2, unit: 'pieces' },
      { ingredientName: 'celery', quantity: 2, unit: 'pieces' },
      { ingredientName: 'diced tomatoes', quantity: 14, unit: 'oz' },
      { ingredientName: 'vegetable broth', quantity: 4, unit: 'cups' },
      { ingredientName: 'small pasta', quantity: 0.5, unit: 'cup' },
      { ingredientName: 'kidney beans', quantity: 15, unit: 'oz' },
      { ingredientName: 'olive oil', quantity: 2, unit: 'tbsp' },
    ],
  },
  {
    name: 'Cheese and Spinach Enchiladas',
    description: 'Corn tortillas filled with cheese and spinach, baked in enchilada sauce.',
    instructions: '1. Preheat oven to 375°F.\n2. Sauté spinach with garlic until wilted, drain excess liquid.\n3. Mix spinach with ricotta, shredded cheese, and cumin.\n4. Spread a thin layer of enchilada sauce in a baking dish.\n5. Fill each tortilla with cheese-spinach mixture, roll up.\n6. Place seam-side down in dish, cover with remaining sauce and cheese.\n7. Bake 20-25 minutes until bubbly. Let cool 5 minutes before serving.',
    servings: 4,
    prepTime: 15,
    cookTime: 25,
    difficulty: 'easy',
    dietaryTags: ['vegetarian', 'kid-friendly', 'gluten-free'],
    ingredients: [
      { ingredientName: 'corn tortillas', quantity: 8, unit: 'pieces' },
      { ingredientName: 'spinach', quantity: 5, unit: 'oz' },
      { ingredientName: 'ricotta cheese', quantity: 1, unit: 'cup' },
      { ingredientName: 'cheddar cheese', quantity: 1.5, unit: 'cups' },
      { ingredientName: 'enchilada sauce', quantity: 15, unit: 'oz' },
      { ingredientName: 'garlic', quantity: 2, unit: 'pieces' },
      { ingredientName: 'cumin', quantity: 0.5, unit: 'tsp' },
    ],
  },
];

async function main() {
  console.log('Seeding database...');

  // Clean up existing seeded data
  await prisma.mealIngredient.deleteMany({
    where: { meal: { createdBy: null } },
  });
  await prisma.meal.deleteMany({ where: { createdBy: null } });

  // Clean up sample users if they exist
  await prisma.user.deleteMany({
    where: { email: { in: ['michaelsanchez8815@gmail.com'] } },
  });

  // Create sample user
  const hashedPassword = await bcrypt.hash('test123', 12);

  const user1 = await prisma.user.create({
    data: {
      email: 'michaelsanchez8815@gmail.com',
      password: hashedPassword,
      name: 'Michael',
      preferences: { create: { mealsPerWeek: 5 } },
      dietaryRestrictions: {
        create: [{ type: 'vegetarian', severity: 'strict' }],
      },
    },
  });

  console.log(`Created user: ${user1.name}`);

  // Seed meals
  for (const mealData of meals) {
    const { ingredients, ...mealFields } = mealData;
    await prisma.meal.create({
      data: {
        ...mealFields,
        createdBy: null,
        ingredients: {
          create: ingredients,
        },
      },
    });
  }

  console.log(`Seeded ${meals.length} meals`);

  // Create sample inventory for user1
  const sampleInventory = [
    { name: 'macaroni pasta', quantity: 3, unit: 'cups', category: 'grains', expirationDate: new Date('2026-06-01') },
    { name: 'cheddar cheese', quantity: 4, unit: 'cups', category: 'dairy', expirationDate: new Date('2026-03-25') },
    { name: 'milk', quantity: 2, unit: 'cups', category: 'dairy', expirationDate: new Date('2026-03-17') },
    { name: 'butter', quantity: 8, unit: 'tbsp', category: 'dairy', expirationDate: new Date('2026-04-15') },
    { name: 'flour', quantity: 5, unit: 'cups', category: 'grains', expirationDate: new Date('2026-09-01') },
    { name: 'eggs', quantity: 12, unit: 'pieces', category: 'dairy', expirationDate: new Date('2026-03-20') },
    { name: 'bread', quantity: 1, unit: 'pieces', category: 'grains', expirationDate: new Date('2026-03-14') },
    { name: 'tomatoes', quantity: 4, unit: 'pieces', category: 'produce', expirationDate: new Date('2026-03-16') },
    { name: 'onion', quantity: 3, unit: 'pieces', category: 'produce', expirationDate: new Date('2026-03-25') },
    { name: 'garlic', quantity: 6, unit: 'pieces', category: 'produce', expirationDate: new Date('2026-04-01') },
    { name: 'olive oil', quantity: 16, unit: 'tbsp', category: 'condiments', expirationDate: new Date('2027-01-01') },
    { name: 'soy sauce', quantity: 8, unit: 'tbsp', category: 'condiments', expirationDate: new Date('2027-06-01') },
    { name: 'cooked rice', quantity: 4, unit: 'cups', category: 'grains', expirationDate: new Date('2026-03-13') },
    { name: 'black beans', quantity: 30, unit: 'oz', category: 'canned', expirationDate: new Date('2027-03-01') },
    { name: 'bell pepper', quantity: 2, unit: 'pieces', category: 'produce', expirationDate: new Date('2026-03-15') },
    { name: 'spaghetti', quantity: 2, unit: 'lb', category: 'grains', expirationDate: new Date('2026-12-01') },
    { name: 'crushed tomatoes', quantity: 28, unit: 'oz', category: 'canned', expirationDate: new Date('2027-01-15') },
    { name: 'parmesan cheese', quantity: 1, unit: 'cup', category: 'dairy', expirationDate: new Date('2026-04-20') },
  ];

  for (const item of sampleInventory) {
    await prisma.inventoryItem.create({
      data: { userId: user1.id, ...item },
    });
  }

  console.log(`Seeded ${sampleInventory.length} inventory items for ${user1.name}`);
  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
