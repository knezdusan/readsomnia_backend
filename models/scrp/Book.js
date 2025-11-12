const SqlString = require("sqlstring"); // Don't need to wrap up the sting in quotes, it does it automatically.
let sql = "";

class Book {
  constructor(
    isbn10,
    isbn13,
    title,
    category,
    genre,
    publisher,
    published,
    see_all,
    ranking,
    rating,
    lang,
    pagesno,
    synopsis,
    editorials,
    excerpt
  ) {
    this.isbn10 = isbn10;
    this.isbn13 = isbn13;
    this.title = SqlString.escape(title);
    this.category = category;
    this.genre = genre;
    this.publisher = publisher;
    this.published = published;
    this.see_all = see_all;
    this.ranking = ranking;
    this.rating = rating;
    this.lang = lang;
    this.pagesno = pagesno;
    this.synopsis = SqlString.escape(synopsis);
    this.editorials = SqlString.escape(editorials);
    this.excerpt = SqlString.escape(excerpt);
  }

  addNew(db) {
    sql = `INSERT INTO books (isbn10, isbn13, title, category, genre, publisher, published, see_all, ranking, rating, lang, pagesno, synopsis, editorials, excerpt) VALUES ("${this.isbn10}", "${this.isbn13}", ${this.title}, "${this.category}", "${this.genre}", "${this.publisher}", "${this.published}", "${this.see_all}", ${this.ranking}, ${this.rating}, "${this.lang}", ${this.pagesno}, ${this.synopsis}, ${this.editorials}, ${this.excerpt});`;
    // console.log("sql:", sql);

    return db.query(sql); // Promise
  }

  static getAll(db) {}

  static getById(id) {}
}

module.exports = Book;
