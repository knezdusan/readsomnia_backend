const db = require("../../utils/db");
let sql = "";

class BookIds {
  static getBookIds() {
    sql = `SELECT bid, title FROM top_general_view;`;
    return db.query(sql); // Promise
  }
}

module.exports = BookIds;
