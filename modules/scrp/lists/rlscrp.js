const cheerio = require("cheerio");
const getHTML = require("../../../modules/scrp/axiosproxyscrp");
// const saveHtml = require("../../../utils/savehtml");

// Readin List (from ReadsOmnia blog) url to be One-Time parsed by Axios (with proxy) and Cheerio:
const readingList = "https://readsomnia.app/tst/123";

const listUrlArray = [readingList];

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

    // Collect all isbn10 from the class=".scrp-box span" element
    let bookIsbnArray = [];
    $(".scrp-box span").each(function (i, e) {
      const $bkel = cheerio.load(e);
      const isbn10 = $bkel.text().trim();

      bookIsbnArray.push(isbn10);
    });

    return [1, bookIsbnArray];
  };

module.exports = { listUrlArray, listscrp };
