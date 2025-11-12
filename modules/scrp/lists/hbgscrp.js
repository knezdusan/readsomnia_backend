const cheerio = require("cheerio");
const getHTML = require("../../../modules/scrp/axiosproxyscrp");
const { isEmptyString, isbn13to10 } = require("../../../utils/helpers");
// const saveHtml = require("../../../utils/savehtml");

// HarperCollins Publishers bestseller lists url(s) to be parsed by Axios and Cheerio:
const frontPage = "https://www.hachettebookgroup.com/";

const listUrlArray = [frontPage];
let elSelector;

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
  let bookLinkArray = [];

  elSelector = `#content div[data-title="Bestsellers"] .carousel__slide-content a`;

  if ($(elSelector, pageHtml).length === 0) {
    console.log(`error: Can't get selector: ${elSelector} on page ${listUrl}`);
    return [0, `error: Can't get selector: ${elSelector} on page ${listUrl}`];
  }

  $(elSelector, pageHtml).each(function () {
    bookLink = $(this).attr("href");
    if (typeof bookLink !== "undefined" && bookLink.includes("hachettebookgroup.com")) {
      bookLinkArray.push(bookLink);
    }
  });

  bookLinkArray = bookLinkArray.slice(0, 60);
  console.log("Hachette Book Group books page links: ", bookLinkArray);

  // return [0, `Work in progress`];

  // Visit all pages and get the isbn-13 then convert to isbn10 from this selector:
  const re = /(97\d{10}[\d|x|X])/g;
  let bookIsbn13;
  let bookIsbn10;
  let bookIsbnArray = [];

  for (let bookLink of bookLinkArray) {
    const { status, pageHtml } = await getHTML(bookLink, proxy);

    // Save page for further inspection
    // try {
    //   await saveHtml(pageHtml, "axiosPage1.html");
    // } catch (error) {
    //   console.log(error);
    // }

    if (!status) {
      console.log("error: Axios could not fetch page: " + bookLink);
      continue;
    }

    const $ = cheerio.load(pageHtml);
    elSelector = ".modal-hardcover";
    let metaData;

    metaData = $(elSelector).length ? $(elSelector).attr("href") : ""; // like: https://www.hachettebookgroup.com/titles/dana-perino/everything-will-be-okay/9781538737088/

    if (isEmptyString(metaData)) {
      elSelector = ".modal-trade-paperback";
      metaData = $(elSelector).length ? $(elSelector).attr("href") : "";

      if (isEmptyString(metaData)) {
        elSelector = ".title-header__social-container .share-facebook a";
        metaData = $(elSelector).length ? $(elSelector).attr("href") : "";

        if (isEmptyString(metaData)) {
          console.log(`Could not get selector ${elSelector} on book page: ${bookLink}`);
          continue;
        }
      }
    }

    bookIsbn13 = metaData.match(re); // Return array like [ '9780593300916' ] or null

    if (bookIsbn13 != null) {
      bookIsbn13 = bookIsbn13[0];
      bookIsbn10 = isbn13to10(bookIsbn13);
      bookIsbnArray.push(bookIsbn10);
    }
  }

  console.log("--------> ISBN10 array: ", bookIsbnArray);

  return [1, bookIsbnArray];
};

module.exports = { listUrlArray, listscrp };
