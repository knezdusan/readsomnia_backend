// Collets all books and authors data from the database for the particular List Page
const ListPage = require("../../models/api/ListPage");
const cleanHtml = require("../../utils/cleanhtml");

// All posible list slugs in url request string
// const listsArray = [
//   * 'top-charts-bestsellers',
//   * 'top-trending-bestsellers',
//   * 'top-charts-fiction',
//   * 'top-charts-non-fiction',
//   * 'trending-fiction',
//   * 'trending-non-fiction',
//   * 'new-fiction-bestsellers',
//   * 'new-non-fiction-bestsellers',
//   * 'critically-acclaimed-bestsellers',
//   * 'community-acclaimed-bestsellers',
//   * 'indie-bestsellers',
//   * 'all-time-bestsellers',
//   * 'millennium-bestsellers',
//   * 'top-young-adult-books',
//   * 'top-children-books',
//   * 'new-york-times-bestsellers',
//   * 'publishers-weekly-bestsellers',
//   * 'burns-noble-book-bestsellers',
//   * 'amazon-book-bestsellers',
//   * 'random-house-bestsellers',
//   * 'harper-collins-bestsellers',
//   * 'hachette-bestsellers',
// ]

const getListPageData = async (listSlug) => {
  let listPageData = {};
  let listBookArray = [];
  let listData = [];

  if (listSlug === "top-charts-bestsellers" || listSlug === "top-charts-fiction") {
    try {
      [listBookArray, _] = await ListPage.getListTopFiction();
      listPageData = await groupGenres(listBookArray);
    } catch (err) {
      console.log("ERROR while retrieving data from 'top_general_view' table: " + err);
      listPageData = { top_charts_bestsellers: "no_data" };
    }
  }

  if (listSlug === "top-trending-bestsellers" || listSlug === "trending-fiction") {
    try {
      [listBookArray, _] = await ListPage.getListTrendingFiction();
      listPageData = await groupGenres(listBookArray);
    } catch (err) {
      console.log("ERROR while retrieving data from 'trending_fiction_view' table: " + err);
      listPageData = { top_trending_bestsellers: "no_data" };
    }
  }

  if (listSlug === "top-charts-non-fiction") {
    try {
      [listBookArray, _] = await ListPage.getListTopNonFiction();
      listPageData = await groupGenres(listBookArray);
    } catch (err) {
      console.log("ERROR while retrieving data from 'top_nonfiction_view' table: " + err);
      listPageData = { top_charts_bestsellers: "no_data" };
    }
  }

  if (listSlug === "trending-non-fiction") {
    try {
      [listBookArray, _] = await ListPage.getListTrendingNonFiction();
      listPageData = await groupGenres(listBookArray);
    } catch (err) {
      console.log("ERROR while retrieving data from 'trending_nonfiction_view' table: " + err);
      listPageData = { top_charts_bestsellers: "no_data" };
    }
  }

  if (listSlug === "new-fiction-bestsellers") {
    try {
      [listBookArray, _] = await ListPage.getListNewFiction();
      listPageData = await groupGenres(listBookArray);
    } catch (err) {
      console.log("ERROR while retrieving data from 'new_fiction_view' table: " + err);
      listPageData = { top_charts_bestsellers: "no_data" };
    }
  }

  if (listSlug === "new-non-fiction-bestsellers") {
    try {
      [listBookArray, _] = await ListPage.getListNewNonFiction();
      listPageData = await groupGenres(listBookArray);
    } catch (err) {
      console.log("ERROR while retrieving data from 'new_nonfiction_view' table: " + err);
      listPageData = { top_charts_bestsellers: "no_data" };
    }
  }

  if (listSlug === "critically-acclaimed-bestsellers") {
    try {
      [listBookArray, _] = await ListPage.getBooksByList("fbc");
      listPageData = await groupGenres(listBookArray);
    } catch (err) {
      console.log("ERROR while retrieving data from 'lists - fbc' table: " + err);
      listPageData = { top_charts_bestsellers: "no_data" };
    }
  }

  if (listSlug === "community-acclaimed-bestsellers") {
    try {
      [listBookArray, _] = await ListPage.getBooksByList("gr");
      listPageData = await groupGenres(listBookArray);
    } catch (err) {
      console.log("ERROR while retrieving data from 'lists - gr' table: " + err);
      listPageData = { top_charts_bestsellers: "no_data" };
    }
  }

  if (listSlug === "indie-bestsellers") {
    try {
      [listBookArray, _] = await ListPage.getBooksByList("ib");
      listPageData = await groupGenres(listBookArray);
    } catch (err) {
      console.log("ERROR while retrieving data from 'lists - ib' table: " + err);
      listPageData = { top_charts_bestsellers: "no_data" };
    }
  }

  if (listSlug === "all-time-bestsellers") {
    try {
      [listBookArray, _] = await ListPage.getBooksByList("gb1");
      listPageData = await groupGenres(listBookArray);
    } catch (err) {
      console.log("ERROR while retrieving data from 'lists - gb1' table: " + err);
      listPageData = { top_charts_bestsellers: "no_data" };
    }
  }

  if (listSlug === "millennium-bestsellers") {
    try {
      [listBookArray, _] = await ListPage.getBooksByList("gb2");
      listPageData = await groupGenres(listBookArray);
    } catch (err) {
      console.log("ERROR while retrieving data from 'lists - gb2' table: " + err);
      listPageData = { top_charts_bestsellers: "no_data" };
    }
  }

  if (listSlug === "top-young-adult-books") {
    try {
      [listBookArray, _] = await ListPage.getYoungAdult();
      listPageData = await groupGenres(listBookArray);
    } catch (err) {
      console.log("ERROR while retrieving data from 'books - young and adults' table: " + err);
      listPageData = { top_charts_bestsellers: "no_data" };
    }
  }

  if (listSlug === "top-children-books") {
    try {
      [listBookArray, _] = await ListPage.getChildren();
      listPageData = await groupGenres(listBookArray);
    } catch (err) {
      console.log("ERROR while retrieving data from 'books - children' table: " + err);
      listPageData = { top_charts_bestsellers: "no_data" };
    }
  }

  if (listSlug === "new-york-times-bestsellers") {
    try {
      [listBookArray, _] = await ListPage.getBooksByList("nyt");
      listPageData = await groupGenres(listBookArray);
    } catch (err) {
      console.log("ERROR while retrieving data from 'lists - nyt' table: " + err);
      listPageData = { top_charts_bestsellers: "no_data" };
    }
  }

  if (listSlug === "publishers-weekly-bestsellers") {
    try {
      [listBookArray, _] = await ListPage.getBooksByList("pw");
      listPageData = await groupGenres(listBookArray);
    } catch (err) {
      console.log("ERROR while retrieving data from 'lists - pw' table: " + err);
      listPageData = { top_charts_bestsellers: "no_data" };
    }
  }

  if (listSlug === "burns-noble-book-bestsellers") {
    try {
      [listBookArray, _] = await ListPage.getBooksByList("ban");
      listPageData = await groupGenres(listBookArray);
    } catch (err) {
      console.log("ERROR while retrieving data from 'lists - ban' table: " + err);
      listPageData = { top_charts_bestsellers: "no_data" };
    }
  }

  if (listSlug === "amazon-book-bestsellers") {
    try {
      [listBookArray, _] = await ListPage.getBooksByList("am");
      listPageData = await groupGenres(listBookArray);
    } catch (err) {
      console.log("ERROR while retrieving data from 'lists - am' table: " + err);
      listPageData = { top_charts_bestsellers: "no_data" };
    }
  }

  if (listSlug === "random-house-bestsellers") {
    try {
      [listBookArray, _] = await ListPage.getBooksByList("prh");
      listPageData = await groupGenres(listBookArray);
    } catch (err) {
      console.log("ERROR while retrieving data from 'lists - prh' table: " + err);
      listPageData = { top_charts_bestsellers: "no_data" };
    }
  }

  if (listSlug === "harper-collins-bestsellers") {
    try {
      [listBookArray, _] = await ListPage.getBooksByList("hcp");
      listPageData = await groupGenres(listBookArray);
    } catch (err) {
      console.log("ERROR while retrieving data from 'lists - hcp' table: " + err);
      listPageData = { top_charts_bestsellers: "no_data" };
    }
  }

  if (listSlug === "hachette-bestsellers") {
    try {
      [listBookArray, _] = await ListPage.getBooksByList("hbg");
      listPageData = await groupGenres(listBookArray);
    } catch (err) {
      console.log("ERROR while retrieving data from 'lists - hbg' table: " + err);
      listPageData = { top_charts_bestsellers: "no_data" };
    }
  }

  return listPageData;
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
    const [bookAuthors, _] = await ListPage.getBookAuthors(bookObj.bid);
    newBookObj = { ...bookObj, authors: bookAuthors };
  } catch (err) {
    console.log("ERROR while retriving data from 'authors' and 'books_authors' table: " + err);
    newBookObj = { ...bookObj, authors: [] };
  }

  return newBookObj;
};

// Group booksObjeArray by Genres, also Shorten each book synopsis to just first (sec and third if short) sentence without html
const groupGenres = async (bookObjArray) => {
  let newBookObj = {};
  let curGenre = "";

  for (let bookObj of bookObjArray) {
    // Synopsis - make a shorten version
    try {
      bookObj = await synopsisShort(bookObj);
    } catch (error) {
      console.log("ERROR while trying to shorten book synopsis: " + error);
    }

    // Add the authors object to the book object
    try {
      bookObj = await addBookAuthor(bookObj);
    } catch (error) {
      console.log("ERROR while trying to add authors obj to book object: " + error);
    }

    // From one array of book objects, make an array of genres with each holding the arry of book objects
    try {
      // If new genre, setup a new bookSubArray
      const bookGenre = bookObj.category;
      if (bookGenre != curGenre) {
        newBookObj = { ...newBookObj, [bookGenre]: [bookObj] };
        curGenre = bookGenre;
      } else {
        newBookObj[bookGenre].push(bookObj);
      }
    } catch (error) {
      console.log("ERROR while trying to create sorted by genre new array of book objects: " + error);
    }
  }

  return newBookObj;
};

module.exports = getListPageData;
