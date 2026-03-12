import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useInventory } from '../context/InventoryContext';
import { useMeals } from '../context/MealContext';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

export const Dashboard = () => {
  const { summary, expiringSoon, fetchSummary, fetchExpiringSoon } = useInventory();
  const { suggestions, suggestionsLoading, fetchSuggestions } = useMeals();

  useEffect(() => {
    fetchSummary();
    fetchExpiringSoon();
    fetchSuggestions();
  }, [fetchSummary, fetchExpiringSoon, fetchSuggestions]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">Total Inventory Items</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{summary?.totalItems ?? '...'}</p>
          <Link to="/inventory" className="text-sm text-brand-600 hover:text-brand-700 mt-2 inline-block">
            View inventory
          </Link>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">Expiring Soon</p>
          <p className={`text-3xl font-bold mt-1 ${(summary?.expiringSoonCount ?? 0) > 0 ? 'text-amber-600' : 'text-gray-900'}`}>
            {summary?.expiringSoonCount ?? '...'}
          </p>
          <Link to="/inventory" className="text-sm text-brand-600 hover:text-brand-700 mt-2 inline-block">
            Check items
          </Link>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <p className="text-sm text-gray-500">Meal Suggestions</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{suggestionsLoading ? '...' : suggestions.length}</p>
          <Link to="/meals" className="text-sm text-brand-600 hover:text-brand-700 mt-2 inline-block">
            View suggestions
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Expiring Soon</h2>
          {expiringSoon.length === 0 ? (
            <p className="text-sm text-gray-500">No items expiring in the next 7 days.</p>
          ) : (
            <ul className="space-y-2">
              {expiringSoon.slice(0, 5).map((item) => {
                const daysLeft = item.expirationDate
                  ? Math.ceil((new Date(item.expirationDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                  : null;
                return (
                  <li key={item.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <div>
                      <span className="text-sm font-medium text-gray-900">{item.name}</span>
                      <span className="text-xs text-gray-500 ml-2">{item.quantity} {item.unit}</span>
                    </div>
                    {daysLeft !== null && (
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                        daysLeft <= 2 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {daysLeft <= 0 ? 'Expired' : `${daysLeft}d left`}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Top Meal Suggestions</h2>
          {suggestionsLoading ? (
            <LoadingSpinner size="sm" />
          ) : suggestions.length === 0 ? (
            <p className="text-sm text-gray-500">Add inventory items to get meal suggestions.</p>
          ) : (
            <ul className="space-y-3">
              {suggestions.slice(0, 3).map((s) => (
                <li key={s.meal.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <span className="text-sm font-medium text-gray-900">{s.meal.name}</span>
                    <span className="text-xs text-gray-500 ml-2">{s.meal.prepTime + s.meal.cookTime} min</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-16 bg-gray-200 rounded-full h-2">
                      <div className="bg-brand-500 h-2 rounded-full" style={{ width: `${s.availabilityScore}%` }} />
                    </div>
                    <span className="text-xs text-gray-600 w-8">{s.availabilityScore}%</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
