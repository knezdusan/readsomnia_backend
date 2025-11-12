const cheerio = require("cheerio");
const getHTML = require("../../../modules/scrp/axiosproxyscrp");
// const saveHtml = require("../../../utils/savehtml");

const d = new Date();
const currYear = d.getFullYear(); // like: 2021

// Penguin Random House bestseller lists urls to be parsed by Axios and Cheerio:
const frontPage = `https://www.amazon.com/gp/bestsellers/${currYear}/books/ref=zg_bsms_tab_t_bsar`;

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

  // Get all the links to the book pages, then extract the isbn-10 and creates the array
  const re = /(\d{9}[\d|x|X])/g;
  let bookLink;
  let bookIsbn;
  let bookIsbnArray = [];

  const elSelector = ".a-fixed-left-grid-inner #gridItemRoot .zg-grid-general-faceout > div:first-child";

  if ($(elSelector, pageHtml).length === 0) {
    return [0, `error: Can't get selector: ${elSelector} on page ${listUrl}`];
  }

	bookIsbnArray = [...$(elSelector)].map(e => $(e).attr("id"));

  // $(elSelector, pageHtml).each(function () {
  //   bookIsbn = $(this).attr("id");
  //   // bookIsbn = bookLink.match(re); // Return array like [ '0735211299' ] or null
  //   if (bookIsbn != null) {
  //     bookIsbnArray.push(bookIsbn[0]);
  //   }
  // });

  console.log("Amaon Isbn-10 successfully fetched: ", bookIsbnArray);

  return [1, bookIsbnArray];
};

module.exports = { listUrlArray, listscrp };
