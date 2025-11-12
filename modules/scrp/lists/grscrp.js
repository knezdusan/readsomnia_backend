const cheerio = require("cheerio");
const getHTML = require("../../../modules/scrp/axiosproxyscrp");
const { isEmptyString, isbn13to10 } = require("../../../utils/helpers");
const url = require('url');
// const saveHtml = require("../../../utils/savehtml");

const baseUrl = "https://www.goodreads.com";

// Get the current mont and year for GR urls
const d = new Date();
const currYear = d.getFullYear(); // like: 2021
const m = d.getMonth() + 1;
const curMonth = m < 10 ? "0" + m : m; // like: 09

// GR (Goodreads) bestseller lists urls to be parsed by Axios and Cheerio:
const mostReadWeek = "https://www.goodreads.com/book/most_read?category=all&country=all&duration=w";
const mostPopularMonth = `https://www.goodreads.com/book/popular_by_date/${currYear}/${curMonth}`;
// const newReleasesMonth = `https://www.goodreads.com/new_releases`;

const listUrlArray = [mostReadWeek, mostPopularMonth];
const bookIsbnArray = [];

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

	let elSelector = "";

	// bAuthorTitleArray -> Parse GoodReads page to for BookAuhtor and BookTitle and put it in array
	bAuthorTitleArray = [];

	if (listUrl === mostReadWeek) {
		elSelector = "td:nth-child(3)";

		$(elSelector).each(function (i, e) {
			let bTitle = $(e).find(".bookTitle span").text();
			let bAuthor = $(e).find(".authorName span").text();

			bAuthorTitleArray.push(bAuthor + " | " + bTitle);
		});

	} else if (listUrl === mostPopularMonth) {
		elSelector = ".BookListItem__body";

		$(elSelector).each(function (i, e) {
			let bTitle = $(e).find(".BookListItem__title h3 a").text();
			let bAuthor = $(e).find(".BookListItem__authors .ContributorLink span:first-child").text();

			bAuthorTitleArray.push(bAuthor + " | " + bTitle);
		});

	} else {
		console.log("Could not get sellector", elSelector, " for the page ", listUrl);
		return [0, "Could not get selector: " + elSelector];
	}

	// For each book author & title parse BurnsNoble search page to get the isbn13
	// https://www.barnesandnoble.com/s/V.E.%20Schwab%20%7C%20The%20Invisible%20Life%20of%20Addie%20LaRue/_/N-8q8

	for(let bAuthorTitle of bAuthorTitleArray){

		const bnUrl = "https://www.barnesandnoble.com/s/" + encodeURI(bAuthorTitle) + "/_/N-8q8";

		console.log(bnUrl);

		// Get the html or error from the Axios fetching page {status: true/false, pageHtml: html/errmsg}
		const { status, pageHtml } = await getHTML(bnUrl, proxy);

		console.log("B&N page loading status: " + status);

		if (!status) {
			console.log("B&N page loading status: " + bnUrl);
			continue;
		}

		// Initiate cheerio with the pageHtml to manipulate the DOM with the jQuery syntax
		const $bn = cheerio.load(pageHtml);

		let elSelector = "";
		let isbn13 = null;

		// Scenario 1 -> result page with more then 1 book returned
		elSelector = ".product-shelf-tile:first-child .product-shelf-image a";


		if($bn(elSelector).length){
			const bnLink = $bn(elSelector).attr('href');
			const parsedUrl = url.parse(bnLink, true);
			const queryParams = parsedUrl.query;
			isbn13 = queryParams.ean;
		}
		else{
			// Scenario 2 -> directly serving the books page - extract from the book #ProductDetailsTab table html
			elSelector = "div>#ProductDetailsTab table";
			if($bn(elSelector).length){
				const parsedUrl = $bn(elSelector).html();
				// Extract isbn13 from the table url section
				const re = /(\d{12}[\d|x|X])/g;
				isbn13 = parsedUrl.match(re)[0];
			}
			else{
				// Scenario 3 -> we do not have a books page
				elSelector = "no selector on page";
				console.log("No Burns & Noble page for this book: ", bAuthorTitle, " - ", bnUrl);
			}
		}

		if (!isEmptyString(isbn13)) {
      const isbn10 = isbn13to10(isbn13);
      console.log(isbn10);
      bookIsbnArray.push(isbn10);
    }

	}// END for(let bAuthorTitle of bookIsbnArray){


  console.log("Google Reads Isbn Array: ", bookIsbnArray);
  // return [0, "Work in progress: " + bookUrlArray];
  return [1, bookIsbnArray];
};

module.exports = { listUrlArray, listscrp };
