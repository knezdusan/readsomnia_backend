const cheerio = require("cheerio");
const getHTML = require("../../../modules/scrp/axiosproxyscrp");
const { isbn13to10 } = require("../../../utils/helpers");

// PW (Publishers Weekly) bestseller lists urls to be parsed by Axios and Cheerio:
const topMisc = "https://www.publishersweekly.com/pw/nielsen/top100.html";
const fiction = "https://www.publishersweekly.com/pw/nielsen/hardcoverfiction.html";
const massMarket = "https://www.publishersweekly.com/pw/nielsen/massmarket.html";
const tradePaper = "https://www.publishersweekly.com/pw/nielsen/tradepaper.html";
const nonFictionGeneral = "https://www.publishersweekly.com/pw/nielsen/HardcoverNonfiction.html";
const youngAdult = "https://www.publishersweekly.com/pw/nielsen/kidsfiction.html";
const children = "https://www.publishersweekly.com/pw/nielsen/kidspicture.html";
const comics = "https://www.publishersweekly.com/pw/nielsen/xgraphic.html";

const listUrlArray = [topMisc, fiction, massMarket, tradePaper, nonFictionGeneral, youngAdult, children, comics];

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

  // Collect all isbn10 from the class="nielsen-isbn" element
  let bookIsbnArray = [];
  $(".nielsen-isbn").each(function (i, e) {
    const $bkel = cheerio.load(e);

    // Extract isbn13 string
    const reIsbn13 = /(978-[\d-]+)/;

    const bkelstr = $bkel.text().trim();
    const isbn13Dash = bkelstr.match(reIsbn13)[1].trim(); // like '978-0-7352-2235-9' (string)
    const isbn13 = isbn13to10(isbn13Dash);

    bookIsbnArray.push(isbn13);
  });

  return [1, bookIsbnArray];
};

module.exports = { listUrlArray, listscrp };
