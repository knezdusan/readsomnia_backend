const mysql = require("mysql2");
require("dotenv").config();

// db_orb is a lightweight helper used for ad-hoc queries/debugging.
// It's disabled by default to avoid accidental usage and to prevent
// embedding credentials in source. Enable by setting DB_ORB_ENABLED=true
// and provide credentials via environment variables.

const DB_ORB_ENABLED = process.env.DB_ORB_ENABLED === "true";

const getConnectionOptions = () => ({
  host: process.env.DB_ORB_HOST || process.env.DB_HOST || "localhost",
  user: process.env.DB_ORB_USER || process.env.DB_USER || "",
  database: process.env.DB_ORB_NAME || process.env.DB_NAME || "",
  password: process.env.DB_ORB_PASSWORD || process.env.DB_PASSWORD || "",
});

const dbOrb = async (sql) => {
  if (!DB_ORB_ENABLED) {
    console.warn("dbOrb is disabled. Set DB_ORB_ENABLED=true to enable it.");
    return "dbOrb disabled";
  }

  const con = mysql.createConnection(getConnectionOptions());

  return new Promise((resolve, reject) => {
    con.connect((err) => {
      if (err) {
        con.end();
        console.error("dbOrb connection error:", err.message || err);
        return reject(err);
      }

      con.query(sql, (err, result) => {
        con.end();
        if (err) {
          console.error("dbOrb query error:", err.message || err);
          return reject(err);
        }

        console.log("dbOrb sql:", sql);
        console.log("dbOrb result:", JSON.stringify(result, null, 2));
        resolve(result);
      });
    });
  });
};

module.exports = dbOrb;
