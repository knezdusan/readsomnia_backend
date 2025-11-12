const express = require("express");
const scrpRoutes = require("./routes/scrp");
const apiRoutes = require("./routes/api");
const utilRoutes = require("./routes/util");
const tstRoutes = require("./routes/tst");
const dbOrb = require("./utils/db_orb");

const app = express();

//Let Express determin IP address of the client connected through the front-facing proxy (Nginx): req.ips and req.ip
app.set("trust proxy", true);

require("dotenv").config();

app.get("/", (req, res) => {
  console.log("runner");
  res.status(202).send("<h3>!RO!</h3>");
});

// app.get("/orb", (req, res) => {
//   console.log(">>>>>>>>>>>>> runner <<<<<<<<<<<<<<<<<");
//   dbOrb("select * from books where bid='54';");
//   res.status(202).send("<h3>ORB>></h3>");
// });

// Middlewares **********************

// Resolve the CORS policies
const cors = require("cors");
app.use(cors());

app.use(express.json()); // A built express middleware that convert request body to JSON. (used for POST and PUT request, not GET and DELETE)
app.set("json spaces", 2); // Prettify the JSON response

// List and API scraping endpoints router
app.use("/scrp", scrpRoutes);
app.use("/api", apiRoutes);
app.use("/util", utilRoutes);
app.use("/tst", tstRoutes);

// Collets all unhendled routs
app.get("*", (req, res) => {
  res.status(404).send("<h3>404 | Page not found.</h3>");
});

// Start server on port PORT  **********************

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("Server started at port " + PORT);
});
