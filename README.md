# BorrowBuddy – Neighbourhood Item Lending

A beginner-friendly full stack MERN application where neighbours can list items they own and request to borrow items from each other.

## Folder Structure

```
borrowbuddy/
  backend/
    middleware/
      auth.js
    models/
      Item.js
      Request.js
      User.js
    routes/
      auth.js
      items.js
      requests.js
    .env.example
    package.json
    seed.js
    server.js
  frontend/
    src/
      components/
        Navbar.jsx
        ProtectedRoute.jsx
      pages/
        AddItem.jsx
        Home.jsx
        ItemDetails.jsx
        Login.jsx
        MyItems.jsx
        MyRequests.jsx
        Register.jsx
      api.js
      App.css
      App.jsx
      main.jsx
    index.html
    package.json
    vite.config.js
  README.md
```

## Prerequisites

- Node.js (v18 or newer)
- MongoDB running locally (or a free MongoDB Atlas connection string)

## 1. Backend Setup

Open a terminal in the `backend` folder:

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/` (you can copy `.env.example`) and add:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/borrowbuddy
JWT_SECRET=my_simple_secret_key
```

*(If you use MongoDB Atlas, replace `MONGO_URI` with your Atlas connection string.)*

### Seed Sample Items (Optional)

Run the seed script to add 2 sample users and 4 sample items:

```bash
npm run seed
```

Sample accounts created by the seed script:
- `alice@example.com` / `password123`
- `bob@example.com` / `password123`

### Start the Backend

```bash
npm run dev
```

Or without nodemon:

```bash
npm start
```

The backend will run on `http://localhost:5000`.

## 2. Frontend Setup

Open a second terminal in the `frontend` folder:

```bash
cd frontend
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`) in your browser.
