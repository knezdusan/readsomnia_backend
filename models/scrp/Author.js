const SqlString = require("sqlstring"); // Don't need to wrap up the sting in quotes, di it automatically.
let sql = "";

class Author {
  constructor(amid, author, url, bio) {
    this.amid = amid;
    this.author = author;
    this.url = url;
    this.bio = SqlString.escape(bio);
  }

  addNew(db) {
    sql = `INSERT INTO authors (amid, author, url, bio) VALUES ("${this.amid}", "${this.author}", "${this.url}", ${this.bio});`;
    // console.log("sql:", sql);

    return db.query(sql); // Promise
  }

  static getAll(db) {}

  static getById(db, amid) {
    sql = `SELECT * FROM authors WHERE amid = "${amid}";`;
    // console.log("sql:", sql);

    return db.query(sql); // Promise
  }
}

module.exports = Author;
