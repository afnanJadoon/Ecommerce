# Northstar React frontend

React 18 + Vite frontend for the NestJS/PostgreSQL e-commerce API in the project root.

## Run

Terminal 1 (project root):

```bash
cp .env.example .env
npm install
npm run start:dev
```

Terminal 2 (`frontend/`):

```bash
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173. The API defaults to http://localhost:3000. Set `VITE_API_URL` in `frontend/.env` if the API runs elsewhere.

## Components

- `Navbar.jsx` – navigation and cart count.
- `ProductGrid.jsx` – product search and product collection.
- `ProductCard.jsx` – reusable product display and add-to-cart action.
- `CartPanel.jsx` – cart contents, subtotal, and checkout.
- `OrdersPanel.jsx` – order history.
- `ReviewsPanel.jsx` – review form and review list.
- `AdminPanel.jsx` – create, edit, and delete products.

## State management

`App.jsx` owns shared state for products, cart, orders, reviews, active tab, loading, errors, and notifications. It passes values and event callbacks to child components through props. React hooks used include `useState`, `useEffect`, `useCallback`, and `useMemo`. Forms keep their own temporary input state inside the relevant component.

The API uses the lab's demo Bearer token and `x-user-role` header. Admin mode is for demonstration only and is not real authentication.
