import { useState } from 'react';
import { ImagePlus, Trash2, Upload, X } from 'lucide-react';
import { STUDIO_MEDIA_LIBRARY } from '../../data/seedData';
import { uploadProductImage } from '../../lib/storeService';
import type { Collection, Product } from '../../types/store';
import { slugify } from '../../utils/storeLogic';
import { StoreImage } from '../StoreImage';

interface ProductEditorModalProps {
  product: Product | null;
  collections: Collection[];
  onClose: () => void;
  onSave: (
    data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => Promise<void>;
}

export function ProductEditorModal({
  product,
  collections,
  onClose,
  onSave,
}: ProductEditorModalProps) {
  const [name, setName] = useState(product?.name || '');
  const [slug, setSlug] = useState(product?.slug || '');
  const [description, setDescription] = useState(product?.description || '');
  const [price, setPrice] = useState(product ? String(product.price) : '49');
  const [salePrice, setSalePrice] = useState(
    product?.salePrice ? String(product.salePrice) : ''
  );
  const [category, setCategory] = useState(product?.category || 'Crossbody Slings');
  const [collection, setCollection] = useState(
    product?.collection || collections[0]?.name || 'Everyday Carry'
  );
  const [stock, setStock] = useState(product ? String(product.stock) : '15');
  const [colorsText, setColorsText] = useState(
    product?.colors.join(', ') || 'Black, Navy'
  );
  const [sizesText, setSizesText] = useState(
    product?.sizes.join(', ') || 'One Size'
  );
  const [images, setImages] = useState<string[]>(
    product?.images?.length ? product.images : [STUDIO_MEDIA_LIBRARY[0].url]
  );
  const [featured, setFeatured] = useState(product?.featured ?? true);
  const [isNew, setIsNew] = useState(product?.isNew ?? true);
  const [active, setActive] = useState(product?.active ?? true);

  const [customUrl, setCustomUrl] = useState('');
  const [showLibrary, setShowLibrary] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    setError('');
    try {
      const urls: string[] = [];
      for (const file of files.slice(0, 5)) {
        const url = await uploadProductImage(file);
        urls.push(url);
      }
      setImages((prev) => [...prev, ...urls].slice(0, 10));
    } catch {
      setError(
        'Could not upload to Firebase Storage. You can select from the Studio Media Library or paste an image URL below.'
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddUrl = () => {
    const trimmed = customUrl.trim();
    if (!trimmed) return;
    if (images.length >= 10) {
      setError('Maximum 10 images per product.');
      return;
    }
    setImages((prev) => [...prev, trimmed]);
    setCustomUrl('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError('Product name must be at least 2 characters.');
      return;
    }
    if (description.trim().length < 5) {
      setError('Please enter a short product description.');
      return;
    }
    const parsedPrice = Number(price);
    const parsedSale = salePrice.trim() ? Number(salePrice) : null;
    const parsedStock = Number(stock);

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError('Please enter a valid price.');
      return;
    }
    if (parsedSale !== null && (!Number.isFinite(parsedSale) || parsedSale < 0)) {
      setError('Please enter a valid sale price or leave it blank.');
      return;
    }
    if (!Number.isFinite(parsedStock) || parsedStock < 0) {
      setError('Please enter a valid stock quantity.');
      return;
    }
    if (images.length === 0) {
      setError('Please add at least one product image.');
      return;
    }

    const colors = colorsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10);
    const sizes = sizesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10);

    setSaving(true);
    setError('');
    try {
      await onSave(
        {
          name: name.trim(),
          slug: slugify(slug || name),
          description: description.trim(),
          price: parsedPrice,
          salePrice: parsedSale,
          category: category.trim() || 'Bags',
          collection: collection.trim() || 'Everyday Carry',
          images,
          colors,
          sizes,
          stock: Math.floor(parsedStock),
          featured,
          isNew,
          active,
        },
        product?.id
      );
      onClose();
    } catch {
      setError('Failed to save product. Confirm your admin session and try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#080808]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={product ? 'Edit product' : 'Add new product'}
    >
      <div className="bg-white w-full max-w-2xl max-h-[92vh] flex flex-col border border-[#E5E9F0] shadow-2xl">
        <div className="px-5 h-14 border-b border-[#E5E9F0] flex items-center justify-between shrink-0">
          <h2 className="font-display text-base font-bold text-[#080808]">
            {product ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product editor"
            className="p-2 text-[#4B5563] hover:text-[#080808] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#080808] mb-1">
                Product Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!product) setSlug(slugify(e.target.value));
                }}
                className="w-full px-3 py-2 border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#173B63]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#080808] mb-1">
                URL Slug
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                className="w-full px-3 py-2 border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#173B63]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#080808] mb-1">
              Description *
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#173B63]"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#080808] mb-1">
                Price *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:border-[#173B63]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#080808] mb-1">
                Sale Price
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
                placeholder="Optional"
                className="w-full px-3 py-2 border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:border-[#173B63]"
              />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-semibold text-[#080808] mb-1">
                Stock *
              </label>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:border-[#173B63]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#080808] mb-1">
                Category
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#173B63]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#080808] mb-1">
                Collection
              </label>
              <input
                type="text"
                list="arzo-collections-datalist"
                value={collection}
                onChange={(e) => setCollection(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#173B63]"
              />
              <datalist id="arzo-collections-datalist">
                {collections.map((c) => (
                  <option key={c.id} value={c.name} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#080808] mb-1">
                Colors (comma-separated)
              </label>
              <input
                type="text"
                value={colorsText}
                onChange={(e) => setColorsText(e.target.value)}
                placeholder="Desert Camo, Black"
                className="w-full px-3 py-2 border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#173B63]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#080808] mb-1">
                Sizes (comma-separated)
              </label>
              <input
                type="text"
                value={sizesText}
                onChange={(e) => setSizesText(e.target.value)}
                placeholder="One Size, Compact"
                className="w-full px-3 py-2 border border-[#CBD5E1] text-sm focus:outline-none focus:border-[#173B63]"
              />
            </div>
          </div>

          {/* Product Images */}
          <div className="pt-2 border-t border-[#E5E9F0]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <p className="text-xs font-semibold text-[#080808]">
                Product Images ({images.length}/10)
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#173B63] text-[#173B63] text-xs font-semibold hover:bg-[#F5F7FA] cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploading ? 'Uploading...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={uploading}
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setShowLibrary((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#CBD5E1] text-[#080808] text-xs font-semibold hover:bg-[#F5F7FA] cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>Studio Library</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 mb-3">
              {images.map((img, idx) => (
                <div key={`${img}-${idx}`} className="relative w-20 h-20 border border-[#E5E9F0] bg-[#F5F7FA]">
                  <StoreImage src={img} alt={`Product ${idx + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="Remove image"
                    className="absolute -top-2 -right-2 w-6 h-6 bg-[#080808] text-white flex items-center justify-center rounded-full cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>

            {showLibrary && (
              <div className="grid grid-cols-4 gap-2 p-3 bg-[#F5F7FA] border border-[#E5E9F0] mb-3">
                {STUDIO_MEDIA_LIBRARY.map((item) => (
                  <button
                    key={item.url}
                    type="button"
                    onClick={() => {
                      if (!images.includes(item.url) && images.length < 10) {
                        setImages((prev) => [...prev, item.url]);
                      }
                    }}
                    title={item.label}
                    className="aspect-square overflow-hidden border border-transparent hover:border-[#173B63] cursor-pointer"
                  >
                    <StoreImage src={item.url} alt={item.label} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="url"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder="Or paste image URL (https://...)"
                className="flex-1 min-w-0 px-3 py-2 border border-[#CBD5E1] text-xs focus:outline-none focus:border-[#173B63]"
              />
              <button
                type="button"
                onClick={handleAddUrl}
                className="px-3 py-2 bg-[#F5F7FA] border border-[#CBD5E1] text-xs font-semibold hover:bg-[#E5E9F0] cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap gap-6 pt-2 text-xs font-medium text-[#080808]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
              />
              <span>Visible in Storefront</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
              />
              <span>Featured Carousel</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isNew}
                onChange={(e) => setIsNew(e.target.checked)}
              />
              <span>New Arrival</span>
            </label>
          </div>

          {error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-2.5">{error}</p>
          )}

          <div className="pt-4 border-t border-[#E5E9F0] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 border border-[#CBD5E1] text-xs font-semibold text-[#080808] hover:bg-[#F5F7FA] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-[#173B63] text-white text-xs font-semibold hover:bg-[#285681] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : product ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
