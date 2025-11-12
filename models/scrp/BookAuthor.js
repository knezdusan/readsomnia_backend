const SqlString = require("sqlstring"); // Don't need to wrap up the sting in quotes, it does it automatically.
let sql = "";

class BookAuthor {
  constructor(bid, aid) {
    this.bid = bid;
    this.aid = aid;
  }

  addNew(db) {
    sql = `INSERT INTO books_authors (bid, aid) VALUES (${this.bid}, ${this.aid});`;
    // console.log("sql:", sql);

    return db.query(sql); // Promise
  }

  static getAuthorTitle(db, author, title) {
    const authorEscaped = SqlString.escape(author);
    const titleEscaped = SqlString.escape(title);

    sql = `SELECT authors.aid, authors.author, books.bid, isbn10, title FROM books JOIN books_authors ON books.bid = books_authors.bid left JOIN authors ON books_authors.aid = authors.aid WHERE authors.author = "${authorEscaped}" AND books.title = "${titleEscaped}"`;
    // console.log("sql:", sql);

    return db.query(sql); // Promise
  }

  static insertNew(db, bid, aid) {
    sql = `INSERT INTO books_authors (bid, aid) VALUES ("${bid}", "${aid}");`;
    // console.log("sql:", sql);

    return db.query(sql); // Promise
  }
}

module.exports = BookAuthor;
