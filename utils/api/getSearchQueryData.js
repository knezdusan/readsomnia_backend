// Collets all books and authors data from the database for the particular Search Query
const SearchQuery = require("../../models/api/SearchQury");
const cleanHtml = require("../../utils/cleanhtml");

const getSearchQueryData = async (searchQuery) => {
  let searchQueryData = {};
  let searchBookArray = [];

  // Query validation

  try {
    [searchBookArray, _] = await SearchQuery.getBooksByQuery(searchQuery);
    searchQueryData = await fixResults(searchBookArray);
  } catch (err) {
    console.log("ERROR while retrieving data from 'books - by search query' table: " + err);
  }

  return searchQueryData;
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
    const [bookAuthors, _] = await SearchQuery.getBookAuthors(bookObj.bid);
    newBookObj = { ...bookObj, authors: bookAuthors };
  } catch (err) {
    console.log("ERROR while retriving data from 'authors' and 'books_authors' table: " + err);
    newBookObj = { ...bookObj, authors: [] };
  }

  return newBookObj;
};

// Add author(s) object
const fixResults = async (bookObjArray) => {
  let newBookObjArray = [];

  for (let bookObj of bookObjArray) {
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

module.exports = getSearchQueryData;
