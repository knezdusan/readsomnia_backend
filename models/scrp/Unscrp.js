const SqlString = require("sqlstring"); // Don't need to wrap up the sting in quotes, it does it automatically.
let sql = "";

class Unscrp {
  constructor(isbn10) {
    this.isbn10 = isbn10;
  }

  static insertUnscrpBook(db, list, isbn10, comment) {
    comment = SqlString.escape(comment);
    sql = `INSERT INTO unscrp (list, isbn10, comment) VALUES ("${list}", "${isbn10}", ${comment});`;
    // console.log("sql:", sql);

    return db.query(sql); // Promise
  }
}

module.exports = Unscrp;
