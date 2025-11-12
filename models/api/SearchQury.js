const db = require("../../utils/db");
let sql = "";
const sqlData = "bid, isbn10, isbn13, title, category, genre, publisher, rating, pagesno, synopsis, toc";

class SearchQuery {
  static getBooksByQuery(query) {
    // sql = `SELECT DISTINCT books.bid, books.isbn10, books.title, books.category, books.publisher, authors.author,
    // MATCH (books.isbn10, books.title, books.category, books.publisher, books.synopsis) AGAINST ('${query}') as score1,
    // MATCH (authors.author) AGAINST ('${query}') as score2
    // FROM books LEFT JOIN books_authors ON books.bid = books_authors.bid LEFT JOIN authors ON books_authors.aid = authors.aid
    // WHERE
    // MATCH (books.isbn10, books.title, books.category, books.publisher, books.synopsis) AGAINST ('${query}')
    // OR MATCH (authors.author) AGAINST ('${query}')
    // GROUP BY (books.bid)
    // ORDER BY (score2 + score1) DESC LIMIT 20;`;

		sql = `SELECT DISTINCT books.bid, books.isbn10, books.title, books.category, books.publisher, authors.author
		FROM books LEFT JOIN books_authors ON books.bid = books_authors.bid LEFT JOIN authors ON books_authors.aid = authors.aid
		WHERE books.title LIKE '%${query}%' OR authors.author LIKE '%${query}%'
		GROUP BY books.title
		ORDER BY CASE WHEN books.title LIKE '%${query}%' THEN 0 ELSE 1 END, books.title;`;

    return db.query(sql); // Promise
  }

  static getBookAuthors(bid) {
    sql = `SELECT authors.amid, authors.author, authors.url, books_authors.aid, books_authors.bid FROM authors LEFT JOIN books_authors ON authors.aid = books_authors.aid WHERE books_authors.bid = ${bid};`;
    return db.query(sql); // Promise
  }
}

module.exports = SearchQuery;
