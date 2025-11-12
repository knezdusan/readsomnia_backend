const cheerio = require("cheerio");
const axios = require('axios');
// const getHTML = require("../../../modules/scrp/axiosproxyscrp");
const { isEmptyString, isbn13to10 } = require("../../../utils/helpers");
// const saveHtml = require("../../../utils/savehtml");



/* **********************

1. AuthorTitleArray -> Take the array of all authors and titles [Author Name  | Book Name] from  week and month GoodReads pages
2. Scrapte the Burns&Noble serch page for each author & title, adn get ISBN13 from the first result
3. Convert to Isbn10 and return the array

*********************** */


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
let bAuthorTitleArray = [];

async function scrapeData(listUrl) {
  try {
    const response = await axios.get(listUrl);
    const $ = cheerio.load(response.data);


		// Extracting the all [author, titile] entries to an array
		let elSelector = "";

		if (listUrl === mostReadWeek) {
			elSelector = "td:nth-child(3)";

			$(elSelector).each(function (i, e) {
				let bTitle = $(e).find(".bookTitle span").text();
				let bAuthor = $(e).find(".authorName span").text();

				bAuthorTitleArray.push(bAuthor + " | " + bTitle);
			});

		} else if (listUrl === mostPoularMonth) {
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



    console.log("--------------------> ", bAuthorTitleArray);
  } catch (error) {
    console.log("error ******************** ", error);
  }

	return bAuthorTitleArray;
}

scrapeData(mostReadWeek);
console.log("bla: " + bAuthorTitleArray);
return 123;


// Async function that use Axios to return the bAuthorTitleArray for GoodReads pages
async function cheerioScrp(listUrl, proxy) {
  // Get the html or error from the Axios fetching page {status: true/false, pageHtml: html/errmsg}
	const { status, pageHtml } = await getHTML(listUrl, proxy);

	try{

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
		const $ = await cheerio.load(pageHtml);

		try{
			// Extracting the all [author, titile] entries to an array
			let elSelector = "";

			if (listUrl === mostReadWeek) {
				elSelector = "td:nth-child(3)";

				$(elSelector).each(function (i, e) {
					let bTitle = $(e).find(".bookTitle span").text();
					let bAuthor = $(e).find(".authorName span").text();

					return (status + " | " + bAuthor + " | " + bTitle);
				});

			} else if (listUrl === mostPoularMonth) {
				elSelector = ".BookListItem__body";

				$(elSelector).each(function (i, e) {
					let bTitle = $(e).find(".BookListItem__title h3 a").text();
					let bAuthor = $(e).find(".BookListItem__authors .ContributorLink span:first-child").text();

					return (status + " | " + bAuthor + " | " + bTitle);
				});

			} else {
				console.log("Could not get sellector", elSelector, " for the page ", listUrl);
				return [0, "Could not get selector: " + elSelector];
			}

			console.log("Authors & Titles array: ", bAuthorTitleArray);

		}
		catch(err){
			console.log(err);
		}

	}
	catch(err){
		console.log(err);
	}
};

cheerioscrp(mostReadWeek, proxy);


console.log("Authors & Titles array: ", bAuthorTitleArray);
let listscrp = [];

module.exports = { listUrlArray, listscrp };
