// Load the Express library from node_modules
const express = require("express");

// Calling express() creates the app.
// "app" is your whole server.
const app = express();

// The port the server listens on
const PORT = 3001;

// ===== Step 2: Middleware - a logger that sees every request =====
// req  = what the browser asked for
// res  = what we will send back
// next = hands the request to the next handler
function logger(req, res, next) {
  // e.g. prints "GET /api/notices"
  console.log(`${req.method} ${req.url}`);

  // Pass the request on. Without next(),
  // the browser keeps loading forever.
  next();
}

// app.use() runs it for ALL requests
app.use(logger);

// ===== Step 3: Serve the Week 1 page with express.static =====
// Send files from the "public" folder:
//   /index.html  ->  public/index.html
//   /styles.css  ->  public/styles.css
// Static is ABOVE the "/" route below, so for GET /
// static finds public/index.html and answers first.
app.use(express.static("public"));

// ===== Step 4: First routes - res.send() and res.json() =====
// GET /  ->  plain text (only runs if public/index.html does not exist)
app.get("/", (req, res) => {
  // send your page instead of the plain text
  res.sendFile("week5.html", { root: __dirname + "/public" });
});

// A health check: is the server alive?
app.get("/api/health", (req, res) => {
  // res.json() converts the object to JSON
  // and sets Content-Type: application/json
  res.json({ status: "ok" });
});

// ===== Step 5: Send data - the notices list =====
// Sample data, kept in memory (no database yet).
// It resets every time the server restarts.
const notices = [
  { id: 1, title: "Library hours extended" },
  { id: 2, title: "Enrollment reminder" },
  { id: 3, title: "Programming contest" },
];

// GET /api/notices  ->  the whole array
app.get("/api/notices", (req, res) => {
  res.json(notices);
});

// ===== Step 6: Route parameters - one notice by its id =====
app.get("/api/notices/:id", (req, res) => {
  // URL values are always strings: turn "2" into 2
  const id = Number(req.params.id);

  // find() gives the first match, or undefined
  const notice = notices.find((n) => n.id === id);

  if (!notice) {
    // 404 = Not Found. "return" stops the function
    // so we never send a second response.
    return res.status(404).json({ error: "Notice not found" });
  }

  // Found it: 200 is the default status
  res.json(notice);
});

// ===== Step 7: Query strings - search the notices =====
// /api/search?term=lib  ->  req.query.term = "lib"
app.get("/api/search", (req, res) => {
  // No term in the address? Use "" instead.
  // Every title contains "", so all notices match.
  // toLowerCase() makes "LIB" and "lib" the same.
  const term = (req.query.term || "").toLowerCase();

  // Keep only the titles that contain the term
  const found = notices.filter((n) =>
    n.title.toLowerCase().includes(term));

  res.json(found);
});

// ===== Step 8: Catch what is left - 404 and error handlers =====
// These go after ALL routes.

// A route that fails on purpose, for testing
app.get("/api/boom", () => {
  throw new Error("test error");
});

// 404: no route matched the address
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Error handler: FOUR parameters, err first.
// The four tell Express this one is for errors.
app.use((err, req, res, next) => {
  console.error(err);  // full details for you
  res.status(500)      // short message for users
    .json({ error: "Something went wrong" });
});

// ===== Step 1: Start listening (always the last line) =====
// The arrow function runs once, when the server is ready.
app.listen(PORT, () =>
  console.log(`Running at http://localhost:${PORT}`));