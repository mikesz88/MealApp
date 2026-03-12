import { useEffect, useState } from 'react';
import { dietaryApi } from '../services/api';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import type { DietaryRestriction } from '../types';

const RESTRICTION_TYPES = ['vegetarian', 'vegan', 'gluten-free', 'nut-allergy', 'dairy-free', 'egg-free', 'shellfish-allergy', 'soy-free'];

export const Settings = () => {
  const [restrictions, setRestrictions] = useState<DietaryRestriction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newType, setNewType] = useState('');
  const [severity, setSeverity] = useState('strict');

  const fetchRestrictions = async () => {
    try {
      const response = await dietaryApi.getRestrictions();
      setRestrictions(response.data.restrictions);
    } catch {
      console.error('Failed to load restrictions');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRestrictions();
  }, []);

  const handleAdd = async () => {
    if (!newType) return;
    try {
      await dietaryApi.addRestriction(newType, severity);
      setNewType('');
      fetchRestrictions();
    } catch {
      console.error('Failed to add restriction');
    }
  };

  const handleRemove = async (id: string) => {
    try {
      await dietaryApi.removeRestriction(id);
      setRestrictions((prev) => prev.filter((r) => r.id !== id));
    } catch {
      console.error('Failed to remove restriction');
    }
  };

  const availableTypes = RESTRICTION_TYPES.filter(
    (t) => !restrictions.some((r) => r.type === t),
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>

      <div className="bg-white rounded-xl border border-gray-200 p-6 max-w-2xl">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Dietary Restrictions</h2>

        {isLoading ? (
          <LoadingSpinner size="sm" />
        ) : (
          <>
            {restrictions.length === 0 ? (
              <p className="text-sm text-gray-500 mb-4">No dietary restrictions set.</p>
            ) : (
              <div className="flex flex-wrap gap-2 mb-4">
                {restrictions.map((r) => (
                  <span key={r.id} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-brand-50 text-brand-700 rounded-full text-sm">
                    {r.type}
                    <span className="text-xs text-brand-500">({r.severity})</span>
                    <button
                      onClick={() => handleRemove(r.id)}
                      className="ml-1 text-brand-400 hover:text-brand-600"
                    >
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </span>
                ))}
              </div>
            )}

            {availableTypes.length > 0 && (
              <div className="flex items-end gap-3">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Add Restriction</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                    className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  >
                    <option value="">Select type...</option>
                    {availableTypes.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Severity</label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                    className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  >
                    <option value="strict">Strict</option>
                    <option value="preference">Preference</option>
                  </select>
                </div>
                <Button onClick={handleAdd} disabled={!newType}>Add</Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
