// ─── STEP 1: IMPORT DEPENDENCIES ─────────────────────────────────────────────
import express from "express";        // Web framework to create routes and handle HTTP requests/responses
import bodyParser from "body-parser"; // Parses form data so req.body is accessible in POST routes
import pg from "pg";                  // PostgreSQL client — lets Node.js send SQL queries to the database
import "dotenv/config";               // Loads .env variables into process.env automatically


// ─── STEP 2: INITIALIZE APP & PORT ───────────────────────────────────────────
const app = express(); // Create the Express app instance — all routes and middleware attach to this
const port = 3000;     // App will be accessible at http://localhost:3000

// ─── STEP 3: CONNECT TO POSTGRESQL DATABASE ───────────────────────────────────
const db = new pg.Client({
  user: "postgres",  // Default PostgreSQL superuser
  host: "localhost", // Database is running on the same machine as this app
  database: "world", // The database containing "countries" and "visited_countries" tables
  password:process.env.DB_PASSWORD,
  port: 5432,        // PostgreSQL's default port
});
db.connect(); // Open the connection — must run before any db.query() calls

// ─── STEP 4: REGISTER MIDDLEWARE ─────────────────────────────────────────────
app.use(bodyParser.urlencoded({ extended: true })); // Enables reading form input via req.body in POST routes
app.use(express.static("public"));                  // Serves CSS/images from the "public" folder to the browser

// ─── STEP 5: HELPER — FETCH VISITED COUNTRIES ────────────────────────────────
/*
  checkVisisted() queries the visited_countries table and returns a flat array of country codes.
  
  Why a flat array?
  - db.query() returns rows as objects: [{ country_code: "US" }, { country_code: "BD" }]
  - The EJS template needs a flat array:  ["US", "BD"]
  - So we loop through and extract just the code string from each row object
  
  Called every time the page loads or an error occurs, so the map always reflects the latest DB state.


When the user enters a country that does not exist, show the message "Country does not exist, try again"
When the user enters a country that has been added previously, show the message
"Country has already been added, try again".
You can accomplish this with some try-catch blocks and passing an error to the index.ejs.

*/


async function checkVisisted() {
  const result = await db.query("SELECT country_code FROM visited_countries");
  // result.rows → [{ country_code: "US" }, { country_code: "BD" }, ...]

  let countries = [];
  result.rows.forEach((country) => {
    countries.push(country.country_code); // Pull out just the string value from each row object
  });

  return countries; // e.g. ["US", "BD", "FR"]
}

// ─── STEP 6: HELPER — RENDER PAGE WITH ERROR MESSAGE ─────────────────────────
/*
  renderWithError() avoids repeating the same two lines in every catch block:
    1. const countries = await checkVisisted();
    2. res.render("index.ejs", { ... error ... });

  Instead of duplicating that pattern, both catch blocks call this single function.
  The `error` string is passed into EJS and displayed to the user on the page.
*/
async function renderWithError(res, error) {
  const countries = await checkVisisted();                                   // Get latest visited codes from DB
  res.render("index.ejs", { countries, total: countries.length, error });   // Re-render the page with the error message
}

// ─── STEP 7: GET "/" — RENDER HOME PAGE ──────────────────────────────────────
/*
  Flow:
  1. Browser requests http://localhost:3000/
  2. We fetch all visited country codes from the DB
  3. Pass them to index.ejs:
     - countries → EJS uses this to highlight visited countries on the map
     - total     → EJS displays this as the count e.g. "15 countries visited"
*/
app.get("/", async (req, res) => {
  const countries = await checkVisisted();
  res.render("index.ejs", { countries, total: countries.length });
});

// ─── STEP 8: POST "/add" — ADD A NEW VISITED COUNTRY ─────────────────────────
/*
  Flow:
  1. User types a country name in the form and clicks Add
  2. Form POSTs to /add with the typed name in req.body["country"]
  3. We look up the country_code for that name in the "countries" reference table
  4. If found, we insert the code into visited_countries and redirect to home
  5. If not found or already added, we re-render the page with an error message
*/
app.post("/add", async (req, res) => {
  const input = req.body["country"]; // The country name typed by the user e.g. "Bangladesh"

  // ── OUTER TRY: Look up the country name in the reference table ──
  try {
    // $1 is a parameterized placeholder — pg safely injects `input` here, preventing SQL injection
    // If found:     result.rows = [{ country_code: "BD" }]
    // If not found: result.rows = [] → .rows[0] will be undefined → throws an error → caught below
    const result = await db.query(
      "SELECT country_code FROM countries WHERE LOWER(country_name) LIKE '%' || $1 || '%';",
      [input.toLowerCase()]
    );
    const countryCode = result.rows[0].country_code; // e.g. "BD"

    // ── INNER TRY: Insert the country code into visited_countries ──
    try {
      // If countryCode already exists in visited_countries, the DB will throw a unique constraint error
      // That error is caught in the inner catch block below
      await db.query(
        "INSERT INTO visited_countries (country_code) VALUES ($1)",
        [countryCode]
      );
      res.redirect("/"); // Success — go back to home page, map now shows the new country highlighted

    } catch (err) {
      // INNER CATCH: country_code already exists in visited_countries (duplicate entry)
      console.log(err);
      await renderWithError(res, "Country has already been added, try again.");
    }

  } catch (err) {
    // OUTER CATCH: country name wasn't found in the reference table (typo or unrecognized name)
    console.log(err);
    await renderWithError(res, "Country name does not exist, try again.");
  }
});

// ─── STEP 9: START THE SERVER ─────────────────────────────────────────────────
// Binds the app to port 3000 and starts listening for incoming HTTP requests
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});












/*
import express from "express";
import bodyParser from "body-parser";
import pg from "pg";

const app = express();
const port = 3000;

const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "world",
  password: "123456",
  port: 5432,
});
db.connect();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

async function checkVisisted() {
  const result = await db.query("SELECT country_code FROM visited_countries");

  let countries = [];
  result.rows.forEach((country) => {
    countries.push(country.country_code);
  });
  return countries;
}

// GET home page
app.get("/", async (req, res) => {
  const countries = await checkVisisted();
  res.render("index.ejs", { countries: countries, total: countries.length });
});

//INSERT new country
app.post("/add", async (req, res) => {
  const input = req.body["country"];

  try {
    const result = await db.query(
      "SELECT country_code FROM countries WHERE country_name = $1",
      [input]
    );

    const data = result.rows[0];
    const countryCode = data.country_code;
    try {
      await db.query(
        "INSERT INTO visited_countries (country_code) VALUES ($1)",
        [countryCode]
      );
      res.redirect("/");
    } catch (err) {
      console.log(err);
      const countries = await checkVisisted();
      res.render("index.ejs", {
        countries: countries,
        total: countries.length,
        error: "Country has already been added, try again.",
      });
    }
  } catch (err) {
    console.log(err);
    const countries = await checkVisisted();
    res.render("index.ejs", {
      countries: countries,
      total: countries.length,
      error: "Country name does not exist, try again.",
    });
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});

*/
