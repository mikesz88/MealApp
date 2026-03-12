import { useEffect, useState, type FormEvent } from 'react';
import { useMeals } from '../context/MealContext';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Modal } from '../components/common/Modal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import type { Meal, CreateMealDto } from '../types';

const DIETARY_OPTIONS = ['vegetarian', 'vegan', 'gluten-free', 'nut-free', 'dairy-free', 'egg-free', 'kid-friendly'];
const UNITS = ['cups', 'tbsp', 'tsp', 'pieces', 'oz', 'lb', 'g', 'kg', 'ml', 'liters'];

type Tab = 'suggestions' | 'all' | 'mine';

const emptyIngredient = () => ({ ingredientName: '', quantity: 1, unit: 'cups' });

const emptyMeal: CreateMealDto = {
  name: '',
  description: '',
  instructions: '',
  servings: 4,
  prepTime: 10,
  cookTime: 20,
  difficulty: 'easy',
  dietaryTags: ['vegetarian'],
  ingredients: [emptyIngredient()],
};

export const MealPlanner = () => {
  const { meals, suggestions, myRecipes, isLoading, suggestionsLoading, fetchMeals, fetchSuggestions, fetchMyRecipes, createMeal, deleteMeal } = useMeals();
  const [tab, setTab] = useState<Tab>('suggestions');
  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState<CreateMealDto>(emptyMeal);

  useEffect(() => {
    fetchSuggestions();
    fetchMeals();
    fetchMyRecipes();
  }, [fetchSuggestions, fetchMeals, fetchMyRecipes]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = {
      ...form,
      ingredients: form.ingredients.filter((i) => i.ingredientName.trim() !== ''),
    };
    await createMeal(cleaned);
    setForm(emptyMeal);
    setShowCreate(false);
  };

  const handleDelete = async (id: string) => {
    await deleteMeal(id);
  };

  const addIngredient = () => {
    setForm((prev) => ({ ...prev, ingredients: [...prev.ingredients, emptyIngredient()] }));
  };

  const removeIngredient = (index: number) => {
    setForm((prev) => ({ ...prev, ingredients: prev.ingredients.filter((_, i) => i !== index) }));
  };

  const updateIngredient = (index: number, field: string, value: string | number) => {
    setForm((prev) => ({
      ...prev,
      ingredients: prev.ingredients.map((ing, i) => i === index ? { ...ing, [field]: value } : ing),
    }));
  };

  const toggleTag = (tag: string) => {
    setForm((prev) => ({
      ...prev,
      dietaryTags: prev.dietaryTags.includes(tag)
        ? prev.dietaryTags.filter((t) => t !== tag)
        : [...prev.dietaryTags, tag],
    }));
  };

  const tabClass = (t: Tab) =>
    `px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
      tab === t ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
    }`;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Meal Planner</h1>
        <Button onClick={() => { setForm(emptyMeal); setShowCreate(true); }}>Create Recipe</Button>
      </div>

      <div className="flex gap-2 mb-6">
        <button className={tabClass('suggestions')} onClick={() => setTab('suggestions')}>Suggestions</button>
        <button className={tabClass('all')} onClick={() => setTab('all')}>All Meals</button>
        <button className={tabClass('mine')} onClick={() => setTab('mine')}>My Recipes</button>
      </div>

      {tab === 'suggestions' && (
        suggestionsLoading ? <LoadingSpinner /> : suggestions.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
            <p className="text-gray-500">Add inventory items to get personalized meal suggestions.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {suggestions.map((s) => (
              <div key={s.meal.id} className="bg-white rounded-xl border border-gray-200 p-4 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setSelectedMeal(s.meal)}>
                <h3 className="font-semibold text-gray-900">{s.meal.name}</h3>
                <p className="text-xs text-gray-500 mt-1">{s.meal.prepTime + s.meal.cookTime} min | {s.meal.difficulty}</p>
                <div className="flex items-center gap-2 mt-3">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div className={`h-2 rounded-full ${s.availabilityScore >= 80 ? 'bg-green-500' : s.availabilityScore >= 50 ? 'bg-amber-500' : 'bg-red-400'}`} style={{ width: `${s.availabilityScore}%` }} />
                  </div>
                  <span className="text-xs font-medium text-gray-600">{s.availabilityScore}%</span>
                </div>
                {s.missingIngredients.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {s.missingIngredients.slice(0, 3).map((ing) => (
                      <span key={ing} className="text-xs px-2 py-0.5 bg-red-50 text-red-600 rounded-full">missing: {ing}</span>
                    ))}
                    {s.missingIngredients.length > 3 && (
                      <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full">+{s.missingIngredients.length - 3} more</span>
                    )}
                  </div>
                )}
                <div className="mt-2 flex flex-wrap gap-1">
                  {(s.meal.dietaryTags as string[]).map((tag) => (
                    <span key={tag} className="text-xs px-2 py-0.5 bg-brand-50 text-brand-700 rounded-full">{tag}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'all' && (
        isLoading ? <LoadingSpinner /> : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {meals.map((meal) => (
              <div key={meal.id} className="bg-white rounded-xl border border-gray-200 p-4 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setSelectedMeal(meal)}>
                <h3 className="font-semibold text-gray-900">{meal.name}</h3>
                <p className="text-sm text-gray-500 mt-1 line-clamp-2">{meal.description}</p>
                <div className="flex items-center gap-2 mt-3 text-xs text-gray-500">
                  <span>{meal.prepTime + meal.cookTime} min</span>
                  <span className="px-2 py-0.5 bg-gray-100 rounded-full">{meal.difficulty}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {(meal.dietaryTags as string[]).map((tag) => (
                    <span key={tag} className="text-xs px-2 py-0.5 bg-brand-50 text-brand-700 rounded-full">{tag}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'mine' && (
        isLoading ? <LoadingSpinner /> : myRecipes.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
            <p className="text-gray-500">You haven't created any recipes yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myRecipes.map((meal) => (
              <div key={meal.id} className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="flex items-start justify-between">
                  <h3 className="font-semibold text-gray-900 cursor-pointer hover:text-brand-600" onClick={() => setSelectedMeal(meal)}>{meal.name}</h3>
                  <button onClick={() => handleDelete(meal.id)} className="text-xs text-red-500 hover:text-red-700">Delete</button>
                </div>
                <p className="text-sm text-gray-500 mt-1 line-clamp-2">{meal.description}</p>
                <div className="flex items-center gap-2 mt-3 text-xs text-gray-500">
                  <span>{meal.prepTime + meal.cookTime} min</span>
                  <span className="px-2 py-0.5 bg-gray-100 rounded-full">{meal.difficulty}</span>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      <Modal isOpen={!!selectedMeal} onClose={() => setSelectedMeal(null)} title={selectedMeal?.name ?? ''}>
        {selectedMeal && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">{selectedMeal.description}</p>
            <div className="flex gap-4 text-sm text-gray-500">
              <span>Prep: {selectedMeal.prepTime} min</span>
              <span>Cook: {selectedMeal.cookTime} min</span>
              <span>Serves: {selectedMeal.servings}</span>
              <span className="capitalize">{selectedMeal.difficulty}</span>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Ingredients</h4>
              <ul className="space-y-1">
                {selectedMeal.ingredients.map((ing) => (
                  <li key={ing.id} className="text-sm text-gray-600">
                    {ing.quantity} {ing.unit} {ing.ingredientName}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Instructions</h4>
              <div className="text-sm text-gray-600 whitespace-pre-line">{selectedMeal.instructions}</div>
            </div>
            <div className="flex flex-wrap gap-1">
              {(selectedMeal.dietaryTags as string[]).map((tag) => (
                <span key={tag} className="text-xs px-2 py-1 bg-brand-50 text-brand-700 rounded-full">{tag}</span>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create Recipe">
        <form onSubmit={handleCreate} className="space-y-3">
          <Input label="Name" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} rows={2} className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Instructions</label>
            <textarea value={form.instructions} onChange={(e) => setForm((p) => ({ ...p, instructions: e.target.value }))} rows={4} className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" required />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Input label="Servings" type="number" min="1" value={form.servings} onChange={(e) => setForm((p) => ({ ...p, servings: Number(e.target.value) }))} required />
            <Input label="Prep (min)" type="number" min="0" value={form.prepTime} onChange={(e) => setForm((p) => ({ ...p, prepTime: Number(e.target.value) }))} required />
            <Input label="Cook (min)" type="number" min="0" value={form.cookTime} onChange={(e) => setForm((p) => ({ ...p, cookTime: Number(e.target.value) }))} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
            <select value={form.difficulty} onChange={(e) => setForm((p) => ({ ...p, difficulty: e.target.value as 'easy' | 'medium' | 'hard' }))} className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Dietary Tags</label>
            <div className="flex flex-wrap gap-2">
              {DIETARY_OPTIONS.map((tag) => (
                <button key={tag} type="button" onClick={() => toggleTag(tag)} className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${form.dietaryTags.includes(tag) ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'}`}>
                  {tag}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">Ingredients</label>
              <button type="button" onClick={addIngredient} className="text-xs text-brand-600 hover:text-brand-700 font-medium">+ Add</button>
            </div>
            <div className="space-y-2">
              {form.ingredients.map((ing, i) => (
                <div key={i} className="flex gap-2 items-end">
                  <Input label="" placeholder="Ingredient" value={ing.ingredientName} onChange={(e) => updateIngredient(i, 'ingredientName', e.target.value)} className="flex-1" />
                  <Input label="" type="number" step="0.1" min="0" value={ing.quantity} onChange={(e) => updateIngredient(i, 'quantity', Number(e.target.value))} className="w-20" />
                  <select value={ing.unit} onChange={(e) => updateIngredient(i, 'unit', e.target.value)} className="rounded-lg border border-gray-300 px-2 py-2 text-sm">
                    {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                  {form.ingredients.length > 1 && (
                    <button type="button" onClick={() => removeIngredient(i)} className="text-red-500 hover:text-red-700 pb-2">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <Button variant="secondary" type="button" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button type="submit">Create Recipe</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
