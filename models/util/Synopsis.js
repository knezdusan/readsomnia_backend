const db = require("../../utils/db");
const SqlString = require("sqlstring"); // Don't need to wrap up the sting in quotes, it does it automatically.
let sql = "";

class Synopsis {
  static getBooksWithoutSynopsis() {
    sql =
      "SELECT bid, isbn10 FROM books WHERE (synopsis IS NULL OR length(synopsis) < 30) AND NOT synopsis = '-' ORDER BY bid DESC LIMIT 50;";
    return db.query(sql); // Promise
  }

  static updateSynopsis(synopsis, bid) {
    synopsis = SqlString.escape(synopsis);

    let d = new Date();
    let yyyy = d.getFullYear();
    let mm = d.getMonth() + 1;
    let dd = d.getDate();

    let tlc = `${yyyy}-${mm}-${dd}`;

    sql = `UPDATE books SET synopsis = ${synopsis}, comment = "Synopsis updated", tlc = "${tlc}" WHERE bid = ${bid};`;
    // console.log("sql:", sql);

    return db.query(sql); // Promise
  }
}

module.exports = Synopsis;
