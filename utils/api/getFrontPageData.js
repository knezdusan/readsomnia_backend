// Collets all books and authors data from the database for the Front Page
const FrontPage = require("../../models/api/FrontPage");
const cleanHtml = require("../../utils/cleanhtml");

const getFrontPageData = async () => {
  let frontPageData = {};
  let listBookArray = [];
  let listData = [];

  // >>> Top of Charts - All Genres
  // try {
  //   [listBookArray, _] = await FrontPage.getFrontTopAllGenres();

  //   listBookArray = await shortSynopsis(listBookArray);
  //   listData = await addBookAuthor(listBookArray);
  //   frontPageData = { ...frontPageData, top_all: listData };
  // } catch (err) {
  //   console.log("ERROR while retriving data from 'top_general_view' table: " + err);
  //   frontPageData.push({ top_all: "no_data" });
  // }

  // >>> Top of Charts - Fiction
  try {
    [listBookArray, _] = await FrontPage.getFrontTopFiction();

    listBookArray = await shortSynopsis(listBookArray);
    listData = await addBookAuthor(listBookArray);

    frontPageData = { ...frontPageData, top_fiction: listData };
  } catch (err) {
    console.log("ERROR while retriving data from 'top_fiction_view' table: " + err);
    frontPageData.push = { top_fiction: "no_data" };
  }

  // >>> Top of Charts - Non-Fiction
  try {
    [listBookArray, _] = await FrontPage.getFrontTopNonFiction();

    listBookArray = await shortSynopsis(listBookArray);
    listData = await addBookAuthor(listBookArray);

    frontPageData = { ...frontPageData, top_nonfiction: listData };
  } catch (err) {
    console.log("ERROR while retriving data from 'top_nonfiction_view' table: " + err);
    frontPageData.push = { top_nonfiction: "no_data" };
  }

  // >>> Fiction Global Trendsetters
  try {
    [listBookArray, _] = await FrontPage.getFrontTrendingFiction();

    listBookArray = await shortSynopsis(listBookArray);
    listData = await addBookAuthor(listBookArray);

    frontPageData = { ...frontPageData, trending_fiction: listData };
  } catch (err) {
    console.log("ERROR while retriving data from 'trending_fiction_view' table: " + err);
    frontPageData.push = { trending_fiction: "no_data" };
  }

  // >>> Non-Fiction Global Trendsetters
  try {
    [listBookArray, _] = await FrontPage.getFrontTrendingNonFiction();

    listBookArray = await shortSynopsis(listBookArray);
    listData = await addBookAuthor(listBookArray);

    frontPageData = { ...frontPageData, trending_nonfiction: listData };
  } catch (err) {
    console.log("ERROR while retriving data from 'trending_nonfiction_view' table: " + err);
    frontPageData.push = { trending_nonfiction: "no_data" };
  }

  // >>> The New York Times Best Sellers
  try {
    [listBookArray, _] = await FrontPage.getBooksByList("nyt");

    listBookArray = await shortSynopsis(listBookArray);
    listData = await addBookAuthor(listBookArray);

    frontPageData = { ...frontPageData, list_nyt: listData };
  } catch (err) {
    console.log("ERROR while retriving data from 'list_nyt' query: " + err);
    frontPageData.push = { top_nyt: "no_data" };
  }

  // >>> Publishers Weekly Best Sellers
  try {
    [listBookArray, _] = await FrontPage.getBooksByList("pw");

    listBookArray = await shortSynopsis(listBookArray);
    listData = await addBookAuthor(listBookArray);

    frontPageData = { ...frontPageData, list_pw: listData };
  } catch (err) {
    console.log("ERROR while retriving data from 'list_pw' query: " + err);
    frontPageData.push = { top_publishers_weekly: "no_data" };
  }

  // >>> Barnes & Noble Best Sellers
  try {
    [listBookArray, _] = await FrontPage.getBooksByList("ban");

    listBookArray = await shortSynopsis(listBookArray);
    listData = await addBookAuthor(listBookArray);

    frontPageData = { ...frontPageData, list_ban: listData };
  } catch (err) {
    console.log("ERROR while retriving data from 'list_ban' query: " + err);
    frontPageData.push = { top_ban: "no_data" };
  }

  // >>> Amazon Best Sellers
  try {
    [listBookArray, _] = await FrontPage.getBooksByList("am");

    listBookArray = await shortSynopsis(listBookArray);
    listData = await addBookAuthor(listBookArray);

    frontPageData = { ...frontPageData, list_am: listData };
  } catch (err) {
    console.log("ERROR while retriving data from 'list_am' query: " + err);
    frontPageData.push = { top_amazon: "no_data" };
  }

  // >>> Teen & Young Adult
  try {
    [listBookArray, _] = await FrontPage.getYoungAdult();

    listBookArray = await shortSynopsis(listBookArray);
    listData = await addBookAuthor(listBookArray);

    frontPageData = { ...frontPageData, list_young_adult: listData };
  } catch (err) {
    console.log("ERROR while retriving data from 'list_young_adult' query: " + err);
    frontPageData.push = { top_young_adults: "no_data" };
  }

  // Critically Acclaimed Books
  try {
    [listBookArray, _] = await FrontPage.getBooksByList("fbc");

    listBookArray = await shortSynopsis(listBookArray);
    listData = await addBookAuthor(listBookArray);

    frontPageData = { ...frontPageData, list_fbc: listData };
  } catch (err) {
    console.log("ERROR while retriving data from 'list_fbc' query: " + err);
    frontPageData.push = { top_fbc: "no_data" };
  }

  // Good Reads Community Top Picks
  try {
    [listBookArray, _] = await FrontPage.getBooksByList("gr");

    listBookArray = await shortSynopsis(listBookArray);
    listData = await addBookAuthor(listBookArray);

    frontPageData = { ...frontPageData, list_gr: listData };
  } catch (err) {
    console.log("ERROR while retriving data from 'list_gr' query: " + err);
    frontPageData.push = { top_gr: "no_data" };
  }

  // >>> New and Popular Fiction Bestsellers
  try {
    [listBookArray, _] = await FrontPage.getFrontNewFiction();

    listBookArray = await shortSynopsis(listBookArray);
    listData = await addBookAuthor(listBookArray);

    frontPageData = { ...frontPageData, new_fiction: listData };
  } catch (err) {
    console.log("ERROR while retriving data from 'new_fiction_view' table: " + err);
    frontPageData.push = { top_new_fiction: "no_data" };
  }

  // >>> New and Popular Non-Fiction Bestsellers
  try {
    [listBookArray, _] = await FrontPage.getFrontNewNonFiction();

    listBookArray = await shortSynopsis(listBookArray);
    listData = await addBookAuthor(listBookArray);

    frontPageData = { ...frontPageData, new_nonfiction: listData };
  } catch (err) {
    console.log("ERROR while retriving data from 'new_nonfiction_view' table: " + err);
    frontPageData.push = { top_new_nonfiction: "no_data" };
  }

  // Penguin Random House - Global Publisher Blockbusters
  try {
    [listBookArray, _] = await FrontPage.getBooksByList("prh");

    listBookArray = await shortSynopsis(listBookArray);
    listData = await addBookAuthor(listBookArray);

    frontPageData = { ...frontPageData, list_prh: listData };
  } catch (err) {
    console.log("ERROR while retriving data from 'list_prh' query: " + err);
    frontPageData.push = { top_prh: "no_data" };
  }

  // HarperCollins - Global Publisher Blockbusters
  try {
    [listBookArray, _] = await FrontPage.getBooksByList("hcp");

    listBookArray = await shortSynopsis(listBookArray);
    listData = await addBookAuthor(listBookArray);

    frontPageData = { ...frontPageData, list_hcp: listData };
  } catch (err) {
    console.log("ERROR while retriving data from 'list_hcp' query: " + err);
    frontPageData.push = { top_hcp: "no_data" };
  }

  // Hachette Book Group - Global Publisher Blockbusters
  try {
    [listBookArray, _] = await FrontPage.getBooksByList("hbg");

    listBookArray = await shortSynopsis(listBookArray);
    listData = await addBookAuthor(listBookArray);

    frontPageData = { ...frontPageData, list_hbg: listData };
  } catch (err) {
    console.log("ERROR while retriving data from 'list_hbg' query: " + err);
    frontPageData.push = { top_hbg: "no_data" };
  }

  // Indi - Independant Publishers Blockbusters
  try {
    [listBookArray, _] = await FrontPage.getBooksByList("ib");

    listBookArray = await shortSynopsis(listBookArray);
    listData = await addBookAuthor(listBookArray);

    frontPageData = { ...frontPageData, list_ib: listData };
  } catch (err) {
    console.log("ERROR while retriving data from 'list_ib' query: " + err);
    frontPageData.push = { top_ib: "no_data" };
  }

  // >>> Children's Books
  try {
    [listBookArray, _] = await FrontPage.getChildren();

    listBookArray = await shortSynopsis(listBookArray);
    listData = await addBookAuthor(listBookArray);

    frontPageData = { ...frontPageData, list_children: listData };
  } catch (err) {
    console.log("ERROR while retriving data from 'list_children' query: " + err);
    frontPageData.push = { top_children: "no_data" };
  }

  // All-Time Greatest
  try {
    [listBookArray, _] = await FrontPage.getBooksByList("gb1");

    listBookArray = await shortSynopsis(listBookArray);
    listData = await addBookAuthor(listBookArray);

    frontPageData = { ...frontPageData, list_gb1: listData };
  } catch (err) {
    console.log("ERROR while retriving data from 'list_gb1' query: " + err);
    frontPageData.push = { top_gb1: "no_data" };
  }

  // New Millennium Selection
  try {
    [listBookArray, _] = await FrontPage.getBooksByList("gb2");

    listBookArray = await shortSynopsis(listBookArray);
    listData = await addBookAuthor(listBookArray);

    frontPageData = { ...frontPageData, list_gb2: listData };
  } catch (err) {
    console.log("ERROR while retriving data from 'list_gb2' query: " + err);
    frontPageData.push = { top_gb2: "no_data" };
  }

  return frontPageData;
};

// Shorten each book synopsis to just first (sec and third if short) sentence without html
const shortSynopsis = async (bookObjArray) => {
  let newBookObj = [];

  for (const bookObj of bookObjArray) {
    try {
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
    } catch (error) {
      console.log("ERROR while trying to shorten book synopsis: " + error);
    }

    newBookObj.push(bookObj);
  }

  return newBookObj;
};

// Add authors object array to the books array
const addBookAuthor = async (bookObjArray) => {
  let bookAuthorsArray = [];
  let newBookObj = {};

  for (const bookObj of bookObjArray) {
    try {
      const [bookAuthors, _] = await FrontPage.getBookAuthors(bookObj.bid);
      newBookObj = { ...bookObj, authors: bookAuthors };
    } catch (error) {
      console.log("ERROR while retriving data from 'authors' and 'books_authors' table: " + error);
      newBookObj = { ...bookObj, authors: [] };
    }

    bookAuthorsArray.push(newBookObj);
  }

  return bookAuthorsArray;
};

module.exports = getFrontPageData;
