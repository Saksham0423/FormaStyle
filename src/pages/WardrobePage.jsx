/**
 * WardrobePage — Digital wardrobe manager
 * 
 * Features:
 * - CRUD operations for clothing items via modal form
 * - Grid/list view toggle
 * - Filter by category, season, occasion
 * - Search by name and tags
 * - useRef for scroll-to-new-item after adding
 * - useMemo filtering via useWardrobeFilter hook
 */
import { useState, useRef, useCallback, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Grid3x3,
  List,
  Filter,
  X,
  ArrowLeft,
  Shirt,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { WardrobeContext } from '../context/WardrobeContext';
import useWardrobeFilter from '../hooks/useWardrobeFilter';
import useAuth from '../hooks/useAuth';
import WardrobeGrid from '../components/features/WardrobeGrid';
import WardrobeItemForm from '../components/features/WardrobeItemForm';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import EmptyState from '../components/ui/EmptyState';
import Badge from '../components/ui/Badge';
import { useToast } from '../components/ui/Toast';
import { CLOTHING_CATEGORIES, SEASONS, OCCASIONS } from '../utils/constants';

export default function WardrobePage() {
  const { addItem, editItem, removeItem, loading } = useContext(WardrobeContext);
  const { logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const {
    filteredItems,
    filters,
    setFilter,
    clearFilters,
    activeFilterCount,
    totalCount,
    filteredCount,
  } = useWardrobeFilter();

  // UI state
  const [viewMode, setViewMode] = useState('grid');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  // WHY useRef: After adding a new item, we scroll to the grid top
  // so the user can see their newly added item. useRef gives us direct
  // DOM access without triggering a re-render.
  const gridTopRef = useRef(null);

  // WHY useCallback: These handlers are passed to child components.
  // Stable references prevent unnecessary re-renders.
  const handleAddItem = useCallback(
    async (itemData) => {
      try {
        await addItem(itemData);
        setIsAddModalOpen(false);
        addToast({ type: 'success', message: `"${itemData.name}" added to your wardrobe!` });
        // Scroll to top of grid to show the new item
        gridTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch {
        addToast({ type: 'error', message: 'Failed to add item. Please try again.' });
      }
    },
    [addItem, addToast]
  );

  const handleEditItem = useCallback(
    async (itemData) => {
      if (!editingItem) return;
      try {
        await editItem(editingItem.id, itemData);
        setEditingItem(null);
        addToast({ type: 'success', message: `"${itemData.name}" updated!` });
      } catch {
        addToast({ type: 'error', message: 'Failed to update item.' });
      }
    },
    [editItem, editingItem, addToast]
  );

  const handleDeleteItem = useCallback(
    async (itemId) => {
      try {
        await removeItem(itemId);
        addToast({ type: 'success', message: 'Item removed from your wardrobe.' });
      } catch {
        addToast({ type: 'error', message: 'Failed to delete item.' });
      }
    },
    [removeItem, addToast]
  );

  const handleLogout = useCallback(async () => {
    await logout();
    navigate('/login');
  }, [logout, navigate]);

  return (
    <div className="min-h-screen bg-surface-950 bg-grid-pattern">
      {/* Top navigation bar */}
      <header className="sticky top-0 z-40 glass border-b border-surface-800">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="flex items-center gap-2 text-surface-400 hover:text-surface-200 transition-colors">
              <ArrowLeft className="w-4 h-4" />
              <Sparkles className="w-5 h-5 text-primary-400" />
              <span className="font-display font-semibold text-surface-100">FormaStyle</span>
            </Link>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout} icon={LogOut}>
            Sign Out
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold font-display text-surface-100 flex items-center gap-3">
              <Shirt className="w-7 h-7 text-primary-400" />
              My Wardrobe
            </h1>
            <p className="text-sm text-surface-400 mt-1">
              {totalCount} item{totalCount !== 1 ? 's' : ''} in your digital wardrobe
            </p>
          </div>

          <Button
            variant="primary"
            onClick={() => setIsAddModalOpen(true)}
            icon={Plus}
          >
            Add Item
          </Button>
        </div>

        {/* Filter & search bar */}
        <div className="glass rounded-xl p-4 mb-6" ref={gridTopRef}>
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="flex-1">
              <Input
                value={filters.search}
                onChange={(e) => setFilter('search', e.target.value)}
                placeholder="Search by name or tag..."
                icon={Search}
              />
            </div>

            {/* View toggle & filter toggle */}
            <div className="flex gap-2">
              <Button
                variant={showFilters ? 'primary' : 'secondary'}
                size="md"
                onClick={() => setShowFilters(!showFilters)}
                icon={Filter}
              >
                Filters
                {activeFilterCount > 0 && (
                  <Badge variant="accent" className="ml-1">{activeFilterCount}</Badge>
                )}
              </Button>

              <div className="flex rounded-xl border border-surface-700 overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2.5 transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-primary-600/20 text-primary-400'
                      : 'text-surface-400 hover:text-surface-200'
                  }`}
                  aria-label="Grid view"
                >
                  <Grid3x3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2.5 transition-colors ${
                    viewMode === 'list'
                      ? 'bg-primary-600/20 text-primary-400'
                      : 'text-surface-400 hover:text-surface-200'
                  }`}
                  aria-label="List view"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Expandable filter dropdowns */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-surface-700/50 grid grid-cols-1 sm:grid-cols-3 gap-3 animate-slide-down">
              <Select
                label="Category"
                options={[{ value: '', label: 'All Categories' }, ...CLOTHING_CATEGORIES]}
                value={filters.category}
                onChange={(e) => setFilter('category', e.target.value)}
                placeholder="All Categories"
              />
              <Select
                label="Season"
                options={[{ value: '', label: 'All Seasons' }, ...SEASONS]}
                value={filters.season}
                onChange={(e) => setFilter('season', e.target.value)}
                placeholder="All Seasons"
              />
              <Select
                label="Occasion"
                options={[{ value: '', label: 'All Occasions' }, ...OCCASIONS]}
                value={filters.occasion}
                onChange={(e) => setFilter('occasion', e.target.value)}
                placeholder="All Occasions"
              />
              {activeFilterCount > 0 && (
                <div className="sm:col-span-3 flex justify-end">
                  <Button variant="ghost" size="sm" onClick={clearFilters} icon={X}>
                    Clear filters ({activeFilterCount})
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Results count */}
        {activeFilterCount > 0 && (
          <p className="text-sm text-surface-400 mb-4">
            Showing {filteredCount} of {totalCount} items
          </p>
        )}

        {/* Wardrobe content */}
        {filteredItems.length === 0 ? (
          totalCount === 0 ? (
            <EmptyState
              icon={Shirt}
              title="Your wardrobe is empty"
              description="Start building your digital wardrobe by adding your clothing items. We'll use them to create personalized outfit recommendations."
              actionLabel="Add Your First Item"
              onAction={() => setIsAddModalOpen(true)}
            />
          ) : (
            <EmptyState
              icon={Search}
              title="No matching items"
              description="Try adjusting your filters or search query."
              actionLabel="Clear Filters"
              onAction={clearFilters}
            />
          )
        ) : (
          <WardrobeGrid
            items={filteredItems}
            viewMode={viewMode}
            onEdit={setEditingItem}
            onDelete={handleDeleteItem}
          />
        )}
      </main>

      {/* Add Item Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Item"
        size="md"
      >
        <WardrobeItemForm
          onSubmit={handleAddItem}
          onCancel={() => setIsAddModalOpen(false)}
          isLoading={loading}
        />
      </Modal>

      {/* Edit Item Modal */}
      <Modal
        isOpen={Boolean(editingItem)}
        onClose={() => setEditingItem(null)}
        title="Edit Item"
        size="md"
      >
        {editingItem && (
          <WardrobeItemForm
            initialData={editingItem}
            onSubmit={handleEditItem}
            onCancel={() => setEditingItem(null)}
            isLoading={loading}
          />
        )}
      </Modal>
    </div>
  );
}
