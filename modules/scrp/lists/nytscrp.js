const cheerio = require("cheerio");
const getHTML = require("../../../modules/scrp/axiosproxyscrp");

// NYT bestseller lists urls to be parsed by Axios and Cheerio:
const fiction = "https://www.nytimes.com/books/best-sellers/hardcover-fiction/";
const massMarket = "https://www.nytimes.com/books/best-sellers/mass-market-monthly/";
const nonFictionGeneral = "https://www.nytimes.com/books/best-sellers/hardcover-nonfiction/";
const nonFictionMisc = "https://www.nytimes.com/books/best-sellers/advice-how-to-and-miscellaneous/";
const youngAdult = "https://www.nytimes.com/books/best-sellers/young-adult-hardcover/";
const children = "https://www.nytimes.com/books/best-sellers/childrens-middle-grade-hardcover/";
const comics = "https://www.nytimes.com/books/best-sellers/graphic-books-and-manga/";

const listUrlArray = [fiction, massMarket, nonFictionGeneral, nonFictionMisc, youngAdult, children, comics];

// Async function that use Axios to return the array [1, bookIsbnArray] / or [0, errr msg] with all page books ISBN10s
const listscrp = async (listUrl, proxy) => {
  // Get the html or error from the Axios fetching page {status: true/false, pageHtml: html/errmsg}
  const { status, pageHtml } = await getHTML(listUrl, proxy);
  console.log("Axios page scraper status: " + status);
  if (!status) {
    return [0, "error: Axios could not fetch page: " + listUrl];
  }

  // Initiate cheerio with the pageHtml to manipulate the DOM with the jQuery syntax
  const $ = cheerio.load(pageHtml);

  // Get all the links to the book pages on Am, then extract the isbn-10 and creates the array
  const re = /(\d{9}[\d|x|X])/g;
  let bookLink;
  let bookIsbn;
  let bookIsbnArray = [];

  // const elSelector = ".css-6mwynb li:first-child a";   // obsolete
  const elSelector = "ol li ul li:first-child a";

  if ($(elSelector, pageHtml).length === 0) {
    return [0, `error: Can't get selector: ${elSelector} on page ${listUrl}`];
  }

  $(elSelector, pageHtml).each(function () {
    bookLink = $(this).attr("href");
    bookIsbn = bookLink.match(re); // Return array like [ '0593239199' ] or null
    if (bookIsbn != null) {
      bookIsbnArray.push(bookIsbn[0]);
    }
  });

  return [1, bookIsbnArray];
};

module.exports = { listUrlArray, listscrp };
