let sql = "";

class UnscrpView {
  constructor(isbn10) {
    this.isbn10 = isbn10;
  }

  static getAll() {}

  static getUnscrpBook(db, isbn10) {
    sql = `SELECT * FROM unscrp_view WHERE isbn10 = "${isbn10}";`;
    // console.log("sql:", sql);

    return db.query(sql); // Promise
  }
}

module.exports = UnscrpView;
