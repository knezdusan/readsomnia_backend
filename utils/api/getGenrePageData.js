// Collets all books and authors data from the database for the particular Genre Page
const GenrePage = require("../../models/api/GenrePage");
const cleanHtml = require("../../utils/cleanhtml");

// All posible category slugs in url request string

const categorySlug = {
  "literature-fiction": "Literature & Fiction",
  children: "Children's Books",
  "mystery-thriller-suspense": "Mystery, Thriller & Suspense",
  "teen-young-adult": "Teen & Young Adult",
  "politics-social-science": "Politics & Social Sciences",
  "biographies-memoirs": "Biographies & Memoirs",
  "christian-bibles": "Christian Books & Bibles",
  "comics-graphic-novels": "Comics & Graphic Novels",
  "science-fiction-fantasy": "Science Fiction & Fantasy",
  "cookbooks-food-wine": "Cookbooks, Food & Wine",
  history: "History",
  "humor-entertainment": "Humor & Entertainment",
  "business-money": "Business & Money",
  "arts-photography": "Arts & Photography",
  "self-help": "Self-Help",
  lgbtq: "LGBTQ+ Books",
  "health-fitness-dieting": "Health, Fitness & Dieting",
  romance: "Romance",
};

const getGenrePageData = async (genreSlug) => {
  let genrePageData = {};
  let genreBookArray = [];

  if (genreSlug in categorySlug) {
    try {
      [genreBookArray, _] = await GenrePage.getBooksByGenre(categorySlug[genreSlug]);
      genrePageData = await fixGenres(genreBookArray);
    } catch (err) {
      console.log("ERROR while retrieving data from 'books - by category' table: " + err);
    }
  }

  return genrePageData;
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
    const [bookAuthors, _] = await GenrePage.getBookAuthors(bookObj.bid);
    newBookObj = { ...bookObj, authors: bookAuthors };
  } catch (err) {
    console.log("ERROR while retriving data from 'authors' and 'books_authors' table: " + err);
    newBookObj = { ...bookObj, authors: [] };
  }

  return newBookObj;
};

// Group booksObjeArray by Genres, also Shorten each book synopsis to just first (sec and third if short) sentence without html
const fixGenres = async (bookObjArray) => {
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

module.exports = getGenrePageData;
