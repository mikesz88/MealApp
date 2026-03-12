import { useEffect, useState, type FormEvent } from 'react';
import { useInventory } from '../context/InventoryContext';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';
import { Modal } from '../components/common/Modal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import type { CreateInventoryItemDto, InventoryItem } from '../types';

const CATEGORIES = ['produce', 'dairy', 'meat', 'grains', 'canned', 'frozen', 'condiments', 'spices', 'beverages', 'other'];
const UNITS = ['pieces', 'cups', 'tbsp', 'tsp', 'g', 'kg', 'oz', 'lb', 'liters', 'ml'];

const emptyForm: CreateInventoryItemDto = {
  name: '',
  quantity: 1,
  unit: 'pieces',
  category: 'produce',
  expirationDate: '',
  cost: undefined,
  notes: '',
};

export const Inventory = () => {
  const { items, isLoading, pagination, expiringSoon, fetchItems, addItem, updateItem, deleteItem, fetchExpiringSoon } = useInventory();
  const [showAdd, setShowAdd] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [form, setForm] = useState<CreateInventoryItemDto>(emptyForm);
  const [filterCategory, setFilterCategory] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');

  useEffect(() => {
    fetchItems({ category: filterCategory || undefined, sortBy, sortOrder: 'desc' });
    fetchExpiringSoon();
  }, [fetchItems, fetchExpiringSoon, filterCategory, sortBy]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    await addItem(form);
    setForm(emptyForm);
    setShowAdd(false);
    fetchItems({ category: filterCategory || undefined, sortBy });
  };

  const handleEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    await updateItem(editingItem.id, form);
    setEditingItem(null);
    setForm(emptyForm);
    fetchItems({ category: filterCategory || undefined, sortBy });
  };

  const handleDelete = async (id: string) => {
    await deleteItem(id);
  };

  const openEdit = (item: InventoryItem) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      quantity: item.quantity,
      unit: item.unit,
      category: item.category,
      expirationDate: item.expirationDate ? item.expirationDate.slice(0, 10) : '',
      cost: item.cost ?? undefined,
      notes: item.notes ?? '',
    });
  };

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const value = field === 'quantity' || field === 'cost' ? Number(e.target.value) : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const formFields = (
    <>
      <Input label="Name" value={form.name} onChange={handleChange('name')} required />
      <div className="grid grid-cols-2 gap-3">
        <Input label="Quantity" type="number" step="0.1" min="0" value={form.quantity} onChange={handleChange('quantity')} required />
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
          <select value={form.unit} onChange={handleChange('unit')} className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
            {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
        <select value={form.category} onChange={handleChange('category')} className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <Input label="Expiration Date" type="date" value={form.expirationDate ?? ''} onChange={handleChange('expirationDate')} />
      <Input label="Cost" type="number" step="0.01" min="0" value={form.cost ?? ''} onChange={handleChange('cost')} />
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
        <textarea value={form.notes ?? ''} onChange={handleChange('notes')} rows={2} className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
      </div>
    </>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
        <Button onClick={() => { setForm(emptyForm); setShowAdd(true); }}>Add Item</Button>
      </div>

      {expiringSoon.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
          <p className="text-sm font-medium text-amber-800">
            {expiringSoon.length} item{expiringSoon.length > 1 ? 's' : ''} expiring soon:{' '}
            {expiringSoon.slice(0, 3).map((i) => i.name).join(', ')}
            {expiringSoon.length > 3 ? ` and ${expiringSoon.length - 3} more` : ''}
          </p>
        </div>
      )}

      <div className="flex items-center gap-3 mb-4">
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="createdAt">Newest</option>
          <option value="name">Name</option>
          <option value="expirationDate">Expiration</option>
          <option value="category">Category</option>
        </select>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : items.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <p className="text-gray-500">No inventory items yet. Add your first item!</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden sm:table-cell">Category</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase hidden md:table-cell">Expires</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((item) => {
                const daysLeft = item.expirationDate
                  ? Math.ceil((new Date(item.expirationDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                  : null;
                const isExpiring = daysLeft !== null && daysLeft <= 3;
                return (
                  <tr key={item.id} className={isExpiring ? 'bg-red-50' : ''}>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{item.quantity} {item.unit}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 hidden sm:table-cell">
                      <span className="px-2 py-0.5 bg-gray-100 rounded-full text-xs">{item.category}</span>
                    </td>
                    <td className="px-4 py-3 text-sm hidden md:table-cell">
                      {item.expirationDate ? (
                        <span className={`text-xs font-medium ${isExpiring ? 'text-red-600' : 'text-gray-600'}`}>
                          {new Date(item.expirationDate).toLocaleDateString()}
                          {daysLeft !== null && ` (${daysLeft <= 0 ? 'expired' : `${daysLeft}d`})`}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right space-x-1">
                      <button onClick={() => openEdit(item)} className="text-xs text-brand-600 hover:text-brand-700 font-medium">Edit</button>
                      <button onClick={() => handleDelete(item.id)} className="text-xs text-red-600 hover:text-red-700 font-medium">Delete</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
              <p className="text-sm text-gray-500">{pagination.total} items</p>
              <div className="flex gap-2">
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => fetchItems({ page: p, category: filterCategory || undefined, sortBy })}
                    className={`px-3 py-1 text-sm rounded ${p === pagination.page ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add Inventory Item">
        <form onSubmit={handleAdd} className="space-y-3">
          {formFields}
          <div className="flex justify-end gap-2 pt-3">
            <Button variant="secondary" type="button" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button type="submit">Add Item</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!editingItem} onClose={() => setEditingItem(null)} title="Edit Inventory Item">
        <form onSubmit={handleEdit} className="space-y-3">
          {formFields}
          <div className="flex justify-end gap-2 pt-3">
            <Button variant="secondary" type="button" onClick={() => setEditingItem(null)}>Cancel</Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
