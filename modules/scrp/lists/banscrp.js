const cheerio = require("cheerio");
const getHTML = require("../../../modules/scrp/axiosproxyscrp");
const { isbn13to10 } = require("../../../utils/helpers");
// const saveHtml = require("../../../utils/savehtml");

// Barnes & Noble bestseller lists urls to be parsed by Axios (with proxy) and Cheerio:
const frontPage = "https://www.barnesandnoble.com/";

const listUrlArray = [frontPage];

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

  const elSelector = ".product-shelf-image a";

  if ($(elSelector, pageHtml).length === 0) {
    return [0, `error: Can't get selector: ${elSelector} on page ${listUrl}`];
  }

  $(elSelector, pageHtml).each(function () {
    const aIneerTxt = $(this).text();
    if (!aIneerTxt.includes("B&N Exclusive Edition")) {
      bookLink = $(this).attr("href");
      bookIsbn13 = bookLink.match(re); // Return array like [ '0593239199' ] or null
      if (bookIsbn13 != null) {
        bookIsbn13 = bookIsbn13[0];
        bookIsbn10 = isbn13to10(bookIsbn13);
        bookIsbnArray.push(bookIsbn10);
      }
    }
  });

  console.log("Barnes & Noble books Isbn-10 successfully fetched: ", bookIsbnArray);
  // return [0, `work in progress`];
  return [1, bookIsbnArray];
};

module.exports = { listUrlArray, listscrp };
