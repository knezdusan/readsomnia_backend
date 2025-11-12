const db = require("../../utils/db");
let sql = "";
const sqlDataView = "bid, isbn10, isbn13, title, category, genre, publisher, rating, pagesno, synopsis, toc";

const sqlData =
  "books.bid, books.isbn10, books.isbn13, books.title, books.category, books.genre, books.publisher, books.rating, books.pagesno, books.synopsis, books.toc";

class ListPage {
  static getListTopAllGenres() {
    sql = `SELECT ${sqlDataView} FROM top_general_view ORDER BY category LIMIT 200;`;
    return db.query(sql); // Promise
  }

  static getListTopFiction() {
    sql = `SELECT ${sqlDataView} FROM top_fiction_view ORDER BY category DESC LIMIT 200;`;
    return db.query(sql); // Promise
  }

  static getListTrendingGeneral() {
    sql = `SELECT ${sqlDataView} FROM trending_general_view ORDER BY category LIMIT 200;`;
    return db.query(sql); // Promise
  }

  static getListTrendingFiction() {
    sql = `SELECT ${sqlDataView} FROM trending_fiction_view ORDER BY category LIMIT 200;`;
    return db.query(sql); // Promise
  }

  static getListNewFiction() {
    sql = `SELECT ${sqlDataView} FROM new_fiction_view ORDER BY category LIMIT 200;`;
    return db.query(sql); // Promise
  }

  static getListTopNonFiction() {
    sql = `SELECT ${sqlDataView} FROM top_nonfiction_view ORDER BY category LIMIT 200;`;
    return db.query(sql); // Promise
  }

  static getListTrendingNonFiction() {
    sql = `SELECT ${sqlDataView} FROM trending_nonfiction_view ORDER BY category LIMIT 200;`;
    return db.query(sql); // Promise
  }

  static getListNewNonFiction() {
    sql = `SELECT ${sqlDataView} FROM new_nonfiction_view ORDER BY category LIMIT 200;`;
    return db.query(sql); // Promise
  }

  static getYoungAdult() {
    sql = `SELECT ${sqlDataView} FROM books WHERE category = 'Teen & Young Adult' ORDER BY tlc DESC LIMIT 200;`;
    return db.query(sql); // Promise
  }

  static getChildren() {
    sql = `SELECT ${sqlDataView} FROM books WHERE category = "Children's Books" ORDER BY tlc DESC LIMIT 200;`;
    return db.query(sql); // Promise
  }

  static getBooksByList(list) {
    sql = `SELECT ${sqlData} FROM lists LEFT JOIN books ON lists.isbn10 = books.isbn10 WHERE lists.list = "${list}" ORDER BY lists.tlc DESC LIMIT 200;`;
    return db.query(sql); // Promise
  }

  static getBookAuthors(bid) {
    sql = `SELECT authors.amid, authors.author, authors.url, books_authors.aid, books_authors.bid FROM authors LEFT JOIN books_authors ON authors.aid = books_authors.aid WHERE books_authors.bid = ${bid};`;
    return db.query(sql); // Promise
  }
}

module.exports = ListPage;
