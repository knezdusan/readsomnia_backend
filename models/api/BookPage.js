const SqlString = require("sqlstring");
const db = require("../../utils/db");
let sql = "";

class BookPage {
  static getBookData(bid) {
    sql = `SELECT * FROM books WHERE bid = ${bid};`;
    return db.query(sql); // Promise
  }

  static getBookAuthors(bid) {
    sql = `SELECT authors.amid, authors.author, authors.url, books_authors.aid, books_authors.bid FROM authors LEFT JOIN books_authors ON authors.aid = books_authors.aid WHERE books_authors.bid = ${bid};`;
    return db.query(sql); // Promise
  }

  static getBookReviews(bid) {
    sql = `SELECT * FROM reviews WHERE bid = ${bid} ORDER BY rid DESC LIMIT 5;`;
    return db.query(sql); // Promise
  }

  static getBookRelated(category) {
    const categoryEscaped = SqlString.escape(category);
    sql = `SELECT bid, title, isbn10 FROM books WHERE category = ${categoryEscaped} ORDER BY RAND() LIMIT 9;`;
    return db.query(sql); // Promise
  }
}

module.exports = BookPage;
