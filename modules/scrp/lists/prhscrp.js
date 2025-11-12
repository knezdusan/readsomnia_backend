const cheerio = require("cheerio");
const getHTML = require("../../../modules/scrp/axiosproxyscrp");
const { isEmptyString, isbn13to10 } = require("../../../utils/helpers");
// const saveHtml = require("../../../utils/savehtml");

// NYT bestseller lists urls to be parsed by Axios and Cheerio:
const penguinNew = "https://www.randomhousebooks.com/new-releases";
const penguinBest = "http://www.randomhousebooks.com/bestsellers";

const listUrlArray = [penguinNew, penguinBest];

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

  // return [0, "Work in progress"];

  console.log("Axios page scraper status: " + status);
  if (!status) {
    return [0, "error: Axios could not fetch page: " + listUrl];
  }

  // Initiate cheerio with the pageHtml to manipulate the DOM with the jQuery syntax
  const $ = cheerio.load(pageHtml);

  // Get all the links to the book pages on Am, then extract the isbn-10 and creates the array
  const re = /(97\d{10}[\d|x|X])/g;
  let bookLink;
  let bookIsbn13;
  let bookIsbn10;
  let bookIsbnArray = [];
  let elSelector;

  elSelector = ".onecarousel .onebook img";

  if ($(elSelector, pageHtml).length === 0) {
    return [0, `error: Can't get selector: ${elSelector} on page ${listUrl}`];
  }

  $(elSelector, pageHtml).each(function () {
    bookLink = $(this).attr("src");
    bookIsbn13 = bookLink.match(re); // Return array like [ '9780525435761?' ] or null

    if (bookIsbn13 != null) {
      bookIsbn13 = bookIsbn13[0].substring(0, bookIsbn13[0].length - 1);
    }

    bookIsbn10 = isbn13to10(bookIsbn13);
    bookIsbnArray.push(bookIsbn10);
  });

  console.log(bookIsbnArray);

  return [1, bookIsbnArray];
};

module.exports = { listUrlArray, listscrp };
