const cheerio = require("cheerio");
const getHTML = require("../../../modules/scrp/axiosproxyscrp");
// const saveHtml = require("../../../utils/savehtml");

// Barnes & Noble bestseller lists urls to be parsed by Axios (with proxy) and Cheerio:
const five_books_fiction = "https://fivebooks.com/category/fiction/";
const five_books_nonfiction = "https://fivebooks.com/category/nonfiction-books/";

const listUrlArray = [five_books_fiction, five_books_nonfiction];

// Async function that use Axios to return the array [1, bookIsbnArray] / or [0, errr msg] with all page books ISBN10s
const listscrp = async (listUrl, proxy) => {
  // Get the html or error from the Axios fetching page {status: true/false, pageHtml: html/errmsg}
  const { status, pageHtml } = await getHTML(listUrl, proxy);

  // Save page for further inspection
  // try {
  //   await saveHtml(pageHtml, "axiosPage1.html");
  // } catch (error) {
  //   console.log(error);
  // }

  console.log("Axios page scraper status: " + status);
  if (!status) {
    return [0, "error: Axios could not fetch page: " + listUrl];
  }

  // Initiate cheerio with the pageHtml to manipulate the DOM with the jQuery syntax
  const $ = cheerio.load(pageHtml);

  // Get all the links to the book pages, then extract the isbn-13 - converts it ot isbn-10 and creates the array
  const re = /(\d{9}[\d|x|X])/g;
  let bookLink;
  let bookIsbn10;
  let bookIsbnArray = [];

  const elSelector = ".main-content .cover";

  if ($(elSelector, pageHtml).length === 0) {
    return [0, `error: Can't get selector: ${elSelector} on page ${listUrl}`];
  }

  let counter = 0;
  $(elSelector, pageHtml).each(function () {
    if (counter < 50) {
      bookLink = $(this).attr("src"); // like: https://fivebooks.com/app/uploads/books/4/66/BC_0300151306-182x300.jpg
      bookIsbn10 = bookLink.match(re); // Return array like [ '9781250793393' ] or null
      if (bookIsbn10 != null) {
        bookIsbn10 = bookIsbn10[0];
        bookIsbnArray.push(bookIsbn10);
      }
    }
    counter++;
  });

  console.log("IndieBound Isbn-10 successfully fetched: ", bookIsbnArray);

  return [1, bookIsbnArray];
};

module.exports = { listUrlArray, listscrp };
