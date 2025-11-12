const SqlString = require("sqlstring"); // Don't need to wrap up the sting in quotes, di it automatically.
let sql = "";

class Review {
  constructor(bid, rating, reviewer, title, review) {
    this.bid = bid;
    this.rating = rating;
    this.reviewer = SqlString.escape(reviewer);
    this.title = SqlString.escape(title);
    this.review = SqlString.escape(review);
  }

  addNew(db) {
    sql = `INSERT INTO reviews (bid, rating, reviewer, title, review) VALUES (${this.bid}, ${this.rating}, ${this.reviewer}, ${this.title}, ${this.review});`;
    // console.log("sql:", sql);

    return db.query(sql); // Promise
  }
}

module.exports = Review;
