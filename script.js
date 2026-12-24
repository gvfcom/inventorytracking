/** The page: renders the inventory and handles its dialogs. */

const FIELDS = ['thumbnail', 'product', 'description', 'price', 'stock'];

const inventory = new Inventory(localStorage);
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

const rows = document.getElementById('rows');
const itemDialog = document.getElementById('item-dialog');
const itemForm = document.getElementById('item-form');
const deleteDialog = document.getElementById('delete-dialog');
const deleteForm = document.getElementById('delete-form');

let selectedId = null;

/** Create an element. Text is set with textContent, so item values are never read as HTML. */
function element(tag, { text = '', ...properties } = {}, ...children) {
  const node = Object.assign(document.createElement(tag), properties);
  node.append(text, ...children);
  return node;
}

function actionButton(text, item, onclick) {
  const button = element('button', { type: 'button', text, onclick });
  button.setAttribute('aria-label', `${text} ${item.product}`);
  return button;
}

function renderRow(item) {
  const deleted = item.deletedReason !== null;
  const details = element('td', {}, element('strong', { text: item.product }), element('p', { text: item.description }));
  if (deleted) details.append(element('p', { className: 'reason', text: `Deleted: ${item.deletedReason}` }));

  const actions = deleted
    ? [actionButton('Restore', item, () => { inventory.restore(item.id); render(); })]
    : [
        actionButton('Edit', item, () => openItemDialog(item.id)),
        actionButton('Delete', item, () => openDeleteDialog(item.id)),
      ];

  return element(
    'tr',
    { className: deleted ? 'deleted' : '' },
    element('td', {}, item.thumbnail ? element('img', { src: item.thumbnail, alt: '' }) : ''),
    details,
    element('td', { className: 'number', text: currency.format(item.price) }),
    element('td', { className: 'number', text: String(item.stock) }),
    element('td', {}, element('div', { className: 'actions' }, ...actions)),
  );
}

function render() {
  const items = inventory.list();
  rows.replaceChildren(...items.map(renderRow));
  document.getElementById('table').hidden = items.length === 0;
  document.getElementById('empty').hidden = items.length > 0;
  document.getElementById('clear').hidden = items.length === 0;
}

function showErrors(errors) {
  for (const field of FIELDS) {
    const input = itemForm.elements[field];
    document.getElementById(`${field}-error`).textContent = errors[field] ?? '';
    input.setAttribute('aria-invalid', String(field in errors));
  }
  const firstInvalid = FIELDS.find((field) => field in errors);
  if (firstInvalid) itemForm.elements[firstInvalid].focus();
}

function openItemDialog(id = null) {
  selectedId = id;
  itemForm.reset();
  showErrors({});
  if (id !== null) {
    const item = inventory.get(id);
    for (const field of FIELDS) itemForm.elements[field].value = item[field];
  }
  document.getElementById('item-title').textContent = id === null ? 'New item' : 'Edit item';
  itemDialog.showModal();
}

function openDeleteDialog(id) {
  selectedId = id;
  deleteForm.reset();
  document.getElementById('delete-title').textContent = `Delete ${inventory.get(id).product}?`;
  deleteDialog.showModal();
}

itemForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(itemForm));
  const errors = validateItem(values);
  showErrors(errors);
  if (Object.keys(errors).length > 0) return;

  if (selectedId === null) inventory.add(values);
  else inventory.update(selectedId, values);
  itemDialog.close();
  render();
});

deleteForm.addEventListener('submit', (event) => {
  event.preventDefault();
  inventory.remove(selectedId, deleteForm.elements.reason.value);
  deleteDialog.close();
  render();
});

for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => button.closest('dialog').close());
}

document.getElementById('create').addEventListener('click', () => openItemDialog());

document.getElementById('clear').addEventListener('click', () => {
  if (confirm('Permanently delete every item? This cannot be undone.')) {
    inventory.clear();
    render();
  }
});

document.getElementById('sample').addEventListener('click', () => {
  const drawing = (emoji) =>
    `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><text x="32" y="46" font-size="42" text-anchor="middle">${emoji}</text></svg>`)}`;
  inventory.add({ thumbnail: drawing('🚲'), product: 'Bicycle', description: 'Steel frame, 21 gears', price: 149.9, stock: 1 });
  inventory.add({ thumbnail: drawing('⚽'), product: 'Soccer ball', description: 'Size 5, leather', price: 19.9, stock: 10 });
  const puck = inventory.add({ thumbnail: drawing('🏒'), product: 'Hockey set', description: 'Stick and puck', price: 39.9, stock: 4 });
  inventory.remove(puck, 'Discontinued by the supplier');
  render();
});

render();
