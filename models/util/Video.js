const db = require("../../utils/db");
const SqlString = require("sqlstring"); // Don't need to wrap up the sting in quotes, it does it automatically.
let sql = "";

class Video {
  static getBooksWithoutExcerpt() {
    sql =
      "SELECT authors.aid, authors.author, books.bid, title, video, excerpt, isbn10, books.toc AS btoc FROM books LEFT JOIN books_authors ON books.bid = books_authors.bid LEFT JOIN authors ON books_authors.aid = authors.aid WHERE excerpt IS NULL OR excerpt = '' ORDER BY books.bid DESC LIMIT 50;";
    return db.query(sql); // Promise
  }

  static updateVideo(ytId, bid) {
    ytId = SqlString.escape(ytId);

    let d = new Date();
    let yyyy = d.getFullYear();
    let mm = d.getMonth() + 1;
    let dd = d.getDate();

    let tlc = `${yyyy}-${mm}-${dd}`;

    sql = `UPDATE books SET video = ${ytId}, comment = "Video updated", tlc = "${tlc}" WHERE bid = ${bid};`;
    // console.log("sql:", sql);

    return db.query(sql); // Promise
  }
}

module.exports = Video;
