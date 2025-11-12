const cheerio = require("cheerio");
const getHTML = require("../../../modules/scrp/axiosproxyscrp");
const { isbn13to10 } = require("../../../utils/helpers");
// const saveHtml = require("../../../utils/savehtml");

// Barnes & Noble bestseller lists urls to be parsed by Axios (with proxy) and Cheerio:
const indie1 = "https://www.indiebound.org/indie-next-list";
const indie2 = "https://www.indiebound.org/reading-group-indie-next-list";

const listUrlArray = [indie1, indie2];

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
  const re = /(97\d{10}[\d|x|X])/g;
  let bookLink;
  let bookIsbn13;
  let bookIsbn10;
  let bookIsbnArray = [];

  const elSelector = "#list .carousel-cell img";

  if ($(elSelector, pageHtml).length === 0) {
    return [0, `error: Can't get selector: ${elSelector} on page ${listUrl}`];
  }

  $(elSelector, pageHtml).each(function () {
    bookLink = $(this).attr("src"); // like: https://images.booksense.com/images/393/793/9781250793393.jpg
    bookIsbn13 = bookLink.match(re); // Return array like [ '9781250793393' ] or null
    if (bookIsbn13 != null) {
      bookIsbn13 = bookIsbn13[0];
      bookIsbn10 = isbn13to10(bookIsbn13);
      bookIsbnArray.push(bookIsbn10);
    }
  });

  console.log("IndieBound Isbn-10 successfully fetched: ", bookIsbnArray);
  // return [0, `work in progress`];
  return [1, bookIsbnArray];
};

module.exports = { listUrlArray, listscrp };
