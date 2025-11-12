const cheerio = require("cheerio");
const getHTML = require("../../../modules/scrp/axiosproxyscrp");
const { arrayShuffle, isbn13to10 } = require("../../../utils/helpers");
const saveHtml = require("../../../utils/savehtml");

// HarperCollins Publishers bestseller lists url(s) to be parsed by Axios and Cheerio:
const familyties = "https://www.harperlibrarybookclub.com/familyties/";
const historicalfiction = "https://www.harperlibrarybookclub.com/historicalfiction/";
const literarygrabbag = "https://www.harperlibrarybookclub.com/literarygrabbag/";
const offthebeatenpath = "https://www.harperlibrarybookclub.com/offthebeatenpath/";
const whodunit = "https://www.harperlibrarybookclub.com/whodunit/";
const notablenonfiction = "https://www.harperlibrarybookclub.com/notablenonfiction/";
const toyourhealth = "https://www.harperlibrarybookclub.com/to-your-health/";

const listUrlArrayInit = [familyties, historicalfiction, literarygrabbag, offthebeatenpath, whodunit, notablenonfiction, toyourhealth];

const listUrlArray = arrayShuffle(listUrlArrayInit);
listUrlArray.length = 3;

console.log("bla ------------------------------------- >>>>>>>>>>>>>>> ");
console.log(listUrlArray);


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

  // Get all book page links first
	const re = /(\d{12}[\d|x|X])/g;
  let bookLink;
  let bookIsbn13;
  let bookIsbn10;
	let bookIsbnArray = [];

  const elSelector = ".fl-widget .book-wrapper img";

  if ($(elSelector, pageHtml).length === 0) {
    return [0, `error: Can't get selector: ${elSelector} on page ${listUrl}`];
  }

  $(elSelector, pageHtml).each(function () {
    bookLink = $(this).attr("src");
    bookIsbn13 = bookLink.match(re); // Return array like [ '9780063095830' ] or null
    if (bookIsbn13 != null) {
      bookIsbn13 = bookIsbn13[0].substring(0, bookIsbn13[0].length - 1);
    }

    bookIsbn10 = isbn13to10(bookIsbn13);
    bookIsbnArray.push(bookIsbn10);
  });

  console.log("HarperCollins Publishers Isbn-13 successfully fetched: ", bookIsbnArray);

  return [1, bookIsbnArray];
};

module.exports = { listUrlArray, listscrp };
