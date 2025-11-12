// Collets all book data with author(s) data
const BookPage = require("../../models/api/BookPage");

const getBookPageData = async (bid) => {
  let bookPageData = {};
  let bookDataArray = [];

  // >>> Book data
  try {
    [bookDataArray, _] = await BookPage.getBookData(bid);
    bookPageData = { book_data: bookDataArray };
  } catch (err) {
    console.log("ERROR while retriving data from 'books' table: " + err);
    bookPageData.push({ book_data: "no_data" });
  }

  // >>> Authors data
  try {
    const [bookAuthors, _] = await BookPage.getBookAuthors(bid);
    bookPageData = { ...bookPageData, authors: bookAuthors };
  } catch (err) {
    console.log("ERROR while retriving data from 'authors' and 'books_authors' table: " + err);
    bookPageData = { ...bookPageData, authors: "no_data" };
  }

  // >>> Reviews data
  try {
    const [bookReviews, _] = await BookPage.getBookReviews(bid);
    bookPageData = { ...bookPageData, reviews: bookReviews };
  } catch (err) {
    console.log("ERROR while retriving data from 'reveiws' table: " + err);
    bookPageData = { ...bookPageData, reviews: "no_data" };
  }

  // >>> Related books data
  const bookCategory = bookDataArray[0]["category"];

  try {
    const [bookRelated, _] = await BookPage.getBookRelated(bookCategory);
    bookPageData = { ...bookPageData, related: bookRelated };
  } catch (err) {
    console.log("ERROR while retriving data for related category book ids from 'books' table: " + err);
    bookPageData = { ...bookPageData, related: "no_data" };
  }

  return bookPageData;
};

module.exports = getBookPageData;
