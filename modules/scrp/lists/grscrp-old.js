const cheerio = require("cheerio");
const getHTML = require("../../../modules/scrp/axiosproxyscrp");
const { isEmptyString, isbn13to10 } = require("../../../utils/helpers");
// const saveHtml = require("../../../utils/savehtml");

const baseUrl = "https://www.goodreads.com";

// Get the current mont and year for GR urls
const d = new Date();
const currYear = d.getFullYear(); // like: 2021
const m = d.getMonth() + 1;
const curMonth = m < 10 ? "0" + m : m; // like: 09

// GR (Goodreads) bestseller lists urls to be parsed by Axios and Cheerio:
const mostReadWeek = "https://www.goodreads.com/book/most_read?category=all&country=all&duration=w";
const mostPoularMonth = `https://www.goodreads.com/book/popular_by_date/${currYear}/${curMonth}`;
// const newReleasesMonth = `https://www.goodreads.com/new_releases`;

const listUrlArray = [mostReadWeek, mostPoularMonth];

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

  // return [0, "Work in progress: " + listUrl];

  console.log("Axios page scraper status: " + status);
  if (!status) {
    return [0, "error: Axios could not fetch page: " + listUrl];
  }

  // Initiate cheerio with the pageHtml to manipulate the DOM with the jQuery syntax
  const $ = cheerio.load(pageHtml);

  let elSelector;
  elSelector = "table tbody tr td:nth-child(2) a";

  if (listUrl === mostReadWeek) {
    elSelector = "td:nth-child(2) > a";
  } else if (listUrl === mostPoularMonth) {
    elSelector = ".BookListItem__cover > a";
  } else {
    return [0, "Could not get selector: " + elSelector];
  }

  // Collect all book page urls from each list page by the distinct reoccurring selector element
  let bookUrlArray = [];
  let bookIsbnArray = [];

  $(elSelector).each(function (i, e) {
    let bookPageUrl = e.attribs.href;
    console.log("bookPageUrl:", bookPageUrl);
    if (!bookPageUrl.includes("https://")) {
      bookPageUrl = baseUrl + bookPageUrl;
    }

    bookUrlArray.push(bookPageUrl);
  });

  console.log("bookUrlArray: ", bookUrlArray);

  // for each bookUrlArray get the page html and search for selector span[itemprop="isbn"] that holds isbn-13
  for (let bookUrl of bookUrlArray) {
    const { status, pageHtml } = await getHTML(bookUrl, proxy);
    console.log("Axios book scraper status: " + status);
    if (!status) {
      return [0, "error: Axios could not fetch book page: " + bookUrl];
    }

    // Save page for further inspection
    // try {
    //   await saveHtml(pageHtml, "axiosPage1.html");
    // } catch (error) {
    //   console.log(error);
    // }

    const $ = cheerio.load(pageHtml);

    // Book ISBN-13
    let isbn13;
    elSelector = "span[itemprop='isbn']";
    if (!$(elSelector).length) {
      continue;
    } else {
      isbn13 = $(elSelector).length ? $(elSelector).text().trim() : "";
    }

    if (!isEmptyString(isbn13)) {
      const isbn10 = isbn13to10(isbn13);
      console.log(isbn10);
      bookIsbnArray.push(isbn10);
    }
  }

  console.log("Google Reads Isbn Array: ", bookIsbnArray);
  // return [0, "Work in progress: " + bookUrlArray];
  return [1, bookIsbnArray];
};

module.exports = { listUrlArray, listscrp };
