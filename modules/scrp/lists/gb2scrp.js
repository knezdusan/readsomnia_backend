const cheerio = require("cheerio");
const getHTML = require("../../../modules/scrp/axiosproxyscrp");
// const saveHtml = require("../../../utils/savehtml");

// Barnes & Noble bestseller lists urls to be parsed by Axios (with proxy) and Cheerio:
const front = "https://thegreatestbooks.org/the-greatest-fiction-since/2010";

const listUrlArray = [front];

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
  // return [0, "test"];

  console.log("Axios page scraper status: " + status);
  if (!status) {
    return [0, "error: Axios could not fetch page: " + listUrl];
  }

  // Initiate cheerio with the pageHtml to manipulate the DOM with the jQuery syntax
  const $ = cheerio.load(pageHtml);

  // Get all the links to the book pages, then extract the isbn-13 - converts it ot isbn-10 and creates the array
  const re = /(?:dp\/)(\d{9}[\d|x|X])/;
  let bookLink;
  let bookIsbn10;
  let bookIsbnArray = [];

  const elSelector = ".list-body .pb-3 .pull-left div a";

  if ($(elSelector, pageHtml).length === 0) {
    return [0, `error: Can't get selector: ${elSelector} on page ${listUrl}`];
  }

  $(elSelector, pageHtml).each(function () {
    bookLink = $(this).attr("href"); // like: https://www.amazon.com/Swanns-Way-Search-Penguin-Classics/dp/0142437964?SubscriptionId=AKIAIOI3S2F7L5XAVOBA&tag=shanesherman-20&linkCode=xm2&camp=2025&creative=165953&creativeASIN=0142437964

    const bookIsbn10Match = bookLink.match(re); // Return array like [ '0142437964' ] or null

    if (bookIsbn10Match !== null) {
      bookIsbn10 = bookIsbn10Match[1];
      bookIsbnArray.push(bookIsbn10);
    }
  });

  console.log("TheGreatestBooks.org Isbn-10 successfully fetched: ", bookIsbnArray);
  // return [0, `work in progress`];
  return [1, bookIsbnArray];
};

module.exports = { listUrlArray, listscrp };
