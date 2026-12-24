/** Inventory data: validation, storage and changes. It knows nothing about the page. */

const STORAGE_KEY = 'inventory';

function isImageUrl(value) {
  if (value.startsWith('data:image/')) return true;
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

/** Return the errors by field name. The object is empty when the item is valid. */
function validateItem({ thumbnail, product, description, price, stock }) {
  const errors = {};
  if (thumbnail && !isImageUrl(thumbnail)) errors.thumbnail = 'Enter a web address that starts with https://';
  if (!product.trim()) errors.product = 'Enter a product name';
  if (!description.trim()) errors.description = 'Enter a description';
  if (!(Number(price) >= 0.01)) errors.price = 'Enter a price of at least 0.01';
  if (String(stock).trim() === '' || !Number.isInteger(Number(stock)) || Number(stock) < 0) {
    errors.stock = 'Enter a whole number, 0 or more';
  }
  return errors;
}

class Inventory {
  /** @param {Pick<Storage, 'getItem' | 'setItem'>} storage */
  constructor(storage) {
    this.storage = storage;
    this.items = JSON.parse(storage.getItem(STORAGE_KEY) ?? '[]');
  }

  /** Active items first, then deleted ones. */
  list() {
    return [...this.items].sort((a, b) => Number(a.deletedReason !== null) - Number(b.deletedReason !== null));
  }

  get(id) {
    return this.items.find((item) => item.id === id);
  }

  add(values) {
    const id = Math.max(0, ...this.items.map((item) => item.id)) + 1;
    this.items.push({ id, ...this.#clean(values), deletedReason: null });
    this.#save();
    return id;
  }

  update(id, values) {
    Object.assign(this.get(id), this.#clean(values));
    this.#save();
  }

  /** Mark as deleted. The item stays in the list with its reason until it is restored. */
  remove(id, reason) {
    this.get(id).deletedReason = reason.trim();
    this.#save();
  }

  restore(id) {
    this.get(id).deletedReason = null;
    this.#save();
  }

  clear() {
    this.items = [];
    this.#save();
  }

  #clean(values) {
    if (Object.keys(validateItem(values)).length > 0) throw new Error('Invalid item');
    return {
      thumbnail: values.thumbnail,
      product: values.product.trim(),
      description: values.description.trim(),
      price: Math.round(Number(values.price) * 100) / 100,
      stock: Number(values.stock),
    };
  }

  #save() {
    this.storage.setItem(STORAGE_KEY, JSON.stringify(this.items));
  }
}

// The page loads this file with a script tag, and the tests load it with require().
if (typeof module !== 'undefined') module.exports = { Inventory, validateItem };
