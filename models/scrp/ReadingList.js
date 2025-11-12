let sql = "";

class ReadingList {
  constructor(isbn10, person) {
    this.isbn10 = isbn10;
    this.person = person;
  }

  addNew(db) {
    sql = `INSERT INTO reading_lists (isbn10, person) VALUES ("${this.isbn10}", "${this.person}");`;
    // console.log("sql:", sql);

    return db.query(sql); // Promise
  }

  static getListBook(db, isbn10) {
    sql = `SELECT * FROM reading_lists WHERE isbn10 = "${isbn10}";`;
    // console.log("sql:", sql);

    return db.query(sql); // Promise
  }

  static getListBookList(db, isbn10, person) {
    sql = `SELECT * FROM reading_lists WHERE isbn10 = "${isbn10}" AND person = "${person}";`;
    // console.log("sql:", sql);

    return db.query(sql); // Promise
  }

  static updateListBookTlc(db, person, isbn10) {
    let d = new Date();
    let yyyy = d.getFullYear();
    let mm = d.getMonth() + 1;
    let dd = d.getDate();

    let tlc = `${yyyy}-${mm}-${dd}`;

    sql = `UPDATE reading_lists SET tlc = "${tlc}" WHERE person="${person}" AND isbn10 = "${isbn10}";`;
    // console.log("sql:", sql);

    return db.query(sql); // Promise
  }

  static insertListBook(db, person, isbn10) {
    sql = `INSERT INTO reading_lists (isbn10, person) VALUES ("${isbn10}", "${person}");`;
    return db.query(sql); // Promise
  }
}

module.exports = ReadingList;
