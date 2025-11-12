const db = require("../../utils/db");
let sql = "";
const sqlData = "bid, isbn10, isbn13, title, category, genre, publisher, rating, pagesno, synopsis, toc";

class BlogpostBooks {
  static getBlogpostBooks(isbnList) {
    // isbnList like: const isbnSql = isbn.split("-").map((isbn) => `'${isbn}'`).join(",");
    // Convert to SQL string "'0060530626','014118499X','0061233846','0385738722'"

    const isbnSql = isbnList.split("-").map((isbn) => `'${isbn}'`).join(",");

    sql = `SELECT bid, isbn10, title, category, genre, rating, synopsis FROM books WHERE isbn10 IN (${isbnSql});`;
    return db.query(sql); // Promise
  }

  static getBookAuthors(bid) {
    sql = `SELECT authors.amid, authors.author, authors.url, books_authors.aid, books_authors.bid FROM authors LEFT JOIN books_authors ON authors.aid = books_authors.aid WHERE books_authors.bid = ${bid};`;
    return db.query(sql); // Promise
  }
}

module.exports = BlogpostBooks;
