// Collets all books and authors data from the database for the particular list of isbn10s
// isbnList eg: 125889369X-0140441182-1476787778
const BlogpostBooks = require("../../models/api/BlogpostBooks");
const cleanHtml = require("../../utils/cleanhtml");

const getBlogpostBooksData = async (isbnList) => {
  let blogpostBooksData;
  let blogpostBookArray = [];

  try {
      [blogpostBookArray, _] = await BlogpostBooks.getBlogpostBooks(isbnList);
      blogpostBooksData = {booksData : await fixData(blogpostBookArray)};
  } catch (err) {
      console.log("ERROR while retrieving data for blogpost books from 'books and authors - by isbn list' table: " + err);
  }
  return blogpostBooksData;
};

// Synopsys - make it short
const synopsisShort = async (bookObj) => {
  const synopsisOld = bookObj.synopsis;
  const synopsysShort = cleanHtml(synopsisOld, ["f"]);

  let snpsShort = synopsysShort;
  const reSentence = /\s?[^.!?;]*[.!?;]/gm;
  const reSentenceMatch = synopsysShort.match(reSentence);

  if (reSentenceMatch && reSentenceMatch.length > 1) {
    const firstSentence = reSentenceMatch[0];
    if (firstSentence.length < 150) {
      const secondSentence = reSentenceMatch[1];
      if (secondSentence.length < 150) {
        const thirdSentence = reSentenceMatch[2];
        snpsShort = firstSentence + "<br>" + secondSentence + "<br>" + thirdSentence;
      } else {
        snpsShort = firstSentence + "<br>" + secondSentence;
      }
    } else {
      snpsShort = firstSentence;
    }
  }

  bookObj.synopsis = snpsShort;
  return bookObj;
};

// Add authors object array to the books array
const addBookAuthor = async (bookObj) => {
  let newBookObj = {};

  try {
    const [bookAuthors, _] = await BlogpostBooks.getBookAuthors(bookObj.bid);
    newBookObj = { ...bookObj, authors: bookAuthors };
  } catch (err) {
    console.log("ERROR while retriving data from 'authors' and 'books_authors' table: " + err);
    newBookObj = { ...bookObj, authors: [] };
  }

  return newBookObj;
};

// Group booksObjArray by Genres, also Shorten each book synopsis to just first (sec and third if short) sentence without html
const fixData = async (bookObjArray) => {
  let newBookObjArray = [];

  for (let bookObj of bookObjArray) {
    //Synopsis - make a shorten version
    try {
      bookObj = await synopsisShort(bookObj);
    } catch (error) {
      console.log("ERROR while trying to shorten book synopsis: " + error);
    }

    //Add the authors object to the book object
    try {
      bookObj = await addBookAuthor(bookObj);
    } catch (error) {
      console.log("ERROR while trying to add authors obj to book object: " + error);
    }

    newBookObjArray.push(bookObj);
  }

  return newBookObjArray;
};

module.exports = getBlogpostBooksData;
