const express = require("express");
const path = require("path");
const hbs = require("hbs");
const projectRoutes = require("./routes/projects");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Set view engine
app.set("view engine", "hbs");
app.set("views", path.join(__dirname, "views"));

// Register Handlebars helpers
hbs.registerHelper("formatDate", function (date) {
  if (!date) return "-";
  const options = {
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  return new Date(date).toLocaleDateString("id-ID", options);
});

hbs.registerHelper("addOne", function (index) {
  return index + 1;
});

hbs.registerHelper("ifEquals", function (arg1, arg2, options) {
  return arg1 == arg2 ? options.fn(this) : options.inverse(this);
});

// Routes
app.use("/", projectRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
