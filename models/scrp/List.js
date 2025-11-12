let sql = "";

class List {
  constructor(isbn10, list) {
    this.isbn10 = isbn10;
    this.list = list;
  }

  addNew(db) {
    sql = `INSERT INTO lists (isbn10, list) VALUES ("${this.isbn10}", "${this.list}");`;
    // console.log("sql:", sql);

    return db.query(sql); // Promise
  }

  static getListBook(db, isbn10) {
    sql = `SELECT * FROM lists WHERE isbn10 = "${isbn10}";`;
    // console.log("sql:", sql);

    return db.query(sql); // Promise
  }

  static getListBookList(db, isbn10, list) {
    sql = `SELECT * FROM lists WHERE isbn10 = "${isbn10}" AND list = "${list}";`;
    // console.log("sql:", sql);

    return db.query(sql); // Promise
  }

  static updateListBookTlc(db, list, isbn10) {
    let d = new Date();
    let yyyy = d.getFullYear();
    let mm = d.getMonth() + 1;
    let dd = d.getDate();

    let tlc = `${yyyy}-${mm}-${dd}`;

    sql = `UPDATE lists SET tlc = "${tlc}" WHERE list="${list}" AND isbn10 = "${isbn10}";`;
    // console.log("sql:", sql);

    return db.query(sql); // Promise
  }

  static insertListBook(db, list, isbn10) {
    sql = `INSERT INTO lists (isbn10, list) VALUES ("${isbn10}", "${list}");`;
    // console.log("sql:", sql);

    return db.query(sql); // Promise
  }
}

module.exports = List;
