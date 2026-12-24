# Inventory Tracking

[![CI](https://github.com/gvfcom/inventorytracking/actions/workflows/ci.yml/badge.svg)](https://github.com/gvfcom/inventorytracking/actions/workflows/ci.yml)

A web app to track products, prices and stock. It is plain HTML, CSS and JavaScript, with no dependencies, no build step and no server.

![Inventory with two active items and one deleted item](cover.png)

## Run it

Download the repository and open `index.html` in a browser. Select **Load sample items** to try it with data.

## Features

- **Create and edit items**, with a clear message next to any field that needs fixing.
- **Delete with a reason.** A deleted item stays at the end of the list, showing why it was removed, and can be restored.
- **Your data stays in your browser**, and is still there after you close the page.
- **Works on phones, by keyboard and in dark mode.**

## How it works

| File | Role |
|---|---|
| [`inventory.js`](inventory.js) | The data: validation, storage and changes. It knows nothing about the page |
| [`script.js`](script.js) | The page: renders the list and handles the dialogs |
| [`inventory.test.js`](inventory.test.js) | Tests for the data |

- **Storage is passed in** to the `Inventory` class. The page gives it `localStorage`, and the tests give it a simple in-memory version.
- **Item values are never read as HTML.** The page is built from DOM elements, so a product name with HTML in it is shown as plain text and cannot run a script.
- **The forms use the native `<dialog>` element**, which handles focus and the Escape key.

## Tests

With Node.js 20 or later:

```bash
node --test
```

GitHub Actions runs them on every pull request.
