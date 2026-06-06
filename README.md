# 🌍 Travel Tracker

A full-stack web application that lets you track all the countries you've visited on an interactive world map. Built with Node.js, Express, EJS, and PostgreSQL.

---

## 📸 Preview

> An interactive SVG world map where visited countries are highlighted in teal.

---

## 🚀 Features

- Add countries you've visited by typing their name
- Visited countries are highlighted in teal on the world map
- Tracks total number of countries visited
- Handles duplicate entries with a friendly error message
- Handles invalid country names with a friendly error message
- Partial name matching (e.g. typing "bang" matches "Bangladesh")

---

## 🛠️ Tech Stack

| Layer     | Technology              |
|-----------|-------------------------|
| Backend   | Node.js, Express        |
| Templating| EJS                     |
| Database  | PostgreSQL               |
| Styling   | CSS                     |
| Other     | dotenv, body-parser     |

---

## 📁 Project Structure

```
travel-tracker/
├── public/
│   └── css/
│       └── main.css
├── views/
│   └── index.ejs
├── .env
├── .gitignore
├── package.json
├── index.js
└── world.sql
```

---

## ⚙️ Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/your-username/travel-tracker.git
cd travel-tracker
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up the database

Make sure PostgreSQL is running, then create the database and import the tables:

```bash
psql -U postgres -c "CREATE DATABASE world;"
psql -U postgres world < world.sql
```

### 4. Configure environment variables

Create a `.env` file in the root of the project:

```
DB_PASSWORD=your_postgres_password
```

### 5. Run the app

```bash
node index.js
```

Or with auto-restart on file changes:

```bash
nodemon index.js
```

### 6. Open in browser

```
http://localhost:3000
```

---

## 🗄️ Database Schema

### `countries` (reference table)
| Column         | Type    | Description                  |
|----------------|---------|------------------------------|
| id             | SERIAL  | Primary key                  |
| country_code   | CHAR(2) | ISO 2-letter country code    |
| country_name   | VARCHAR | Full country name            |

### `visited_countries`
| Column         | Type    | Description                        |
|----------------|---------|------------------------------------|
| id             | SERIAL  | Primary key                        |
| country_code   | CHAR(2) | FK — references countries table    |

---

## 🔒 Environment Variables

| Variable      | Description                  |
|---------------|------------------------------|
| `DB_PASSWORD` | Your PostgreSQL user password |

> Never commit your `.env` file. It is listed in `.gitignore`.

---

## 📦 Dependencies

```json
"dependencies": {
  "body-parser": "^1.20.x",
  "dotenv": "^16.x.x",
  "ejs": "^3.x.x",
  "express": "^4.x.x",
  "pg": "^8.x.x"
}
```

---

## 📝 License

This project is open source and available under the [MIT License](LICENSE).
