const db = require("../../utils/db");
let sql = "";
const sqlData = "bid, isbn10, isbn13, title, category, genre, publisher, rating, pagesno, synopsis, toc";

class GenrePage {
  static getBooksByGenre(category) {
    sql = `SELECT ${sqlData} FROM books WHERE category = "${category}" ORDER BY tlc DESC LIMIT 200;`;
    return db.query(sql); // Promise
  }

  static getGenres() {
    sql = `SELECT category, COUNT(category) AS Count FROM books GROUP BY category HAVING COUNT(category) > 10 ORDER BY COUNT(category) DESC;`;
    return db.query(sql); // Promise
  }

  static getBookAuthors(bid) {
    sql = `SELECT authors.amid, authors.author, authors.url, books_authors.aid, books_authors.bid FROM authors LEFT JOIN books_authors ON authors.aid = books_authors.aid WHERE books_authors.bid = ${bid};`;
    return db.query(sql); // Promise
  }
}

module.exports = GenrePage;
