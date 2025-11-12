const cheerio = require("cheerio");
const slugify = require("slugify");
const getHTML = require("./axiosproxyscrp");
// const getHTML = require("./wsapiscrp");
const cleanHtml = require("../../utils/cleanhtml");
const { isEmptyString, isDate, getRandomInt, sleep, isbn10to13, replaceLast } = require("../../utils/helpers");

const amazonscrp = async (isbn10, proxy) => {
  // const isbn10 = "0670785938";
  const amUrl = "https://www.amazon.com/dp/" + isbn10;
  // amUrl = "http://127.0.0.1:5500/public/html/am3.html";

  const sleepTime = getRandomInt(5000, 10000); // 5s to 10s
  console.log(`set to sleep for ${sleepTime / 1000}s`);
  await sleep(sleepTime);
  console.log("processing amz pg: " + amUrl);

  // Get the html or error from the Axios using WebScrapingApi service fetching page {status: true/false, pageHtml: html/errmsg}
  // const { status, pageHtml } = await getHTML(amUrl, true);

  // Get the html or error from the Axios using random proxy fetching page {status: true/false, pageHtml: html/errmsg}
  const { status, pageHtml } = await getHTML(amUrl, proxy);

  if (!status) {
    return [0, "Amz scrp err: Axios could not fetch page with random Proxy: " + amUrl];
  }

  if (pageHtml.length < 100000) {
    return [0, "Amz scrp err: Axios getHtml function returned no HTML page for " + amUrl];
  }

  //Save page for further inspection
  // const saveHtml = require("../../utils/savehtml");
  // try {
  //   await saveHtml(pageHtml, "amPageTest3.html");
  //   console.log("...page saved...");
  // } catch (error) {
  //   console.log("ERROR saving page: " + error);
  // }

  // return [0, "Page saved: " + amUrl];

  // Initiate cheerio with the pageHtml to manipulate the DOM with the jQuery syntax
  const $ = cheerio.load(pageHtml);

  // Check if all mandatory selectors exist in the DOM, if not exit the script and lists those that are missing
  const mandatorySelectorsCheck = ifExistAll(amUrl, selectorObject, $);
  if (mandatorySelectorsCheck !== false) {
    return [-1, "Amz scrp err: " + mandatorySelectorsCheck];
  }

  // Collecting all data from the page via cheerio
  let elSelector = "";
  const reNewline = /(\r\n|\n|\r)/gm; // removes newlines

  // First parse Book Info #detailBullets_feature_div section for ASIN, ISBN-10, ISBN-13, Publsher, Language, PagesNumber

  // ASIN  :  1421582694  ******-> Optional <-***********
  // Publisher  :  VIZ Media LLC; Illustrated edition (August 4, 2015)
  // Language  :  English
  // Paperback  :  192 pages
  // ISBN-10  :  9781421582696
  // ISBN-13  :  978-1421582696
  // Reading age  :  14 - 17 years
  // Grade level  :  7 - 9
  // Item Weight  :  6.5 ounces
  // Dimensions  :  5 x 0.7 x 7.5 inches

  let firstIndex = 0;
  let eIndex;

  // Check if we have optional 'ASIN' or 'Publisher' a first field and set 'firstIndex' to 0 or 1 respectively
  elSelector = "#detailBullets_feature_div > ul li:nth-child(1) span span:nth-child(1)";
  let firstData = $(elSelector).length ? $(elSelector).text().trim() : "";

  if (isEmptyString(firstData)) {
    console.log(`Book info block messed up: can't get first field,  Page: ${amUrl}`);
    return [-1, `Book info block messed up: can't get first filed,  Page: ${amUrl}`];
  }

  firstData = firstData.toLowerCase();

  if (firstData.includes("asin")) {
    elSelector = "#detailBullets_feature_div > ul li:nth-child(1) span span:nth-child(2)";
    const asin = $(elSelector).length ? $(elSelector).text().trim() : "";

    if (isEmptyString(asin)) {
      console.log(`Book info block messed up: can't get ASIN,  Page: ${amUrl}`);
      return [-1, `Book info block messed up: can't get ASIN,  Page: ${amUrl}`];
    }

    firstIndex = 1; // Change the index base to 0 as we have ASIN as a first field instead of Publisher
  }

  // isbn13
  const isbn13 = isbn10to13(isbn10);

  // Publisher & published - get from the string like 'Farrar, Straus and Giroux (October 5, 2021)'
  eIndex = firstIndex + 1;
  let publisher, published, publishedMysql;

  elSelector = `#detailBullets_feature_div > ul li:nth-child(${eIndex}) span span:nth-child(2)`;
  const publ = $(elSelector).length ? $(elSelector).text().trim() : "";

  if (isEmptyString(publ)) {
    publisher = published = "";
  } else {
    // Extract publisher & puglished date with parenthases:
    const rePubl = /(.*)(\(.*\))/;
    const rePublMatch = publ.match(rePubl);
    if (rePublMatch === null || typeof rePublMatch === "undefined") {
      publisher = published = "";
    } else {
      publisher = rePublMatch[1]; // like Farrar, Straus and Giroux
      published = rePublMatch[2]; // like (October 5, 2021)

      publisher = publisher.trim();
      published = published.substring(1, published.length - 1); // get rid of parentheses

      // Convert published date to mysql format YYYY-MM-DD - if date as we can't scrape it always (shouldn't be ne mandatory)
      if (isDate(published)) {
        const d = new Date(published);
        publishedMysql = [d.getFullYear(), ("0" + (d.getMonth() + 1)).slice(-2), ("0" + d.getDate()).slice(-2)].join(
          "-"
        );
      } else {
        publishedMysql = "";
      }
    }
  }

  // language - using shorten 'lang' as the language is reserved word in Mysql
  eIndex = firstIndex + 2;
  elSelector = `#detailBullets_feature_div > ul li:nth-child(${eIndex}) span span:nth-child(2)`;
  const lang = $(elSelector).length ? $(elSelector).text().replace(reNewline, "").trim() : "";

  // pages number (eg: 404 pages)
  eIndex = firstIndex + 3;
  elSelector = `#detailBullets_feature_div > ul li:nth-child(${eIndex}) span span:nth-child(2)`;
  const pagesData = $(elSelector).length ? $(elSelector).text().replace(reNewline, "").trim() : "";
  let pagesno = 0;
  if (!isEmptyString(pagesData)) {
    const rePages = /(\d+)(?: pages)/;
    const pagesMatch = pagesData.match(rePages);
    if (pagesMatch) {
      const pagesString = pagesMatch[1].trim(); // like '4.5' (string)
      pagesno = parseInt(pagesString) > 65500 ? 65500 : parseInt(pagesString);
    }
  }

  // Other mandatory fields: *******************************************************************************************************
  const title = $(selectorObject["title"]).text().replace(reNewline, "").trim();
  const category = $(selectorObject["category"]).text().replace(reNewline, "").trim();
  const genre = $(selectorObject["genre"]).text().replace(reNewline, "").trim();
  const synopsisData = $(selectorObject["synopsis"]).html().trim();

  // Synopsis - remove the last occurrence of 'Read more and Read less' from the string end if larger then 5000 chars trim it.
  let synopsis = synopsisData;
  if (synopsis.length > 50) {
    synopsis = replaceLast("Read more", "", synopsis);
    synopsis = replaceLast("Read less", "", synopsis);
    if (synopsis.length > 5000) {
      synopsis = synopsis.substring(0, 5000) + "...";
    }
  } else {
    synopsis = "-";
  }

  // Ranking like: Best Sellers Rank:#13,302 in Books (See Top 100 in Books) #117 in Teen & Yo...
  elSelector = "#detailBulletsWrapper_feature_div > ul li span";

  let ranking = 999999;

  if ($(elSelector).length) {
    const rankingData = $(elSelector).length ? $(elSelector).text().replace(reNewline, "").trim() : "";

    // console.log("Ranking Data: --------> " + rankingData);

    // Extract ranking as number (eg 13555) - using insted of 'rank' as it is reserved keyword in MySql
    const reRanking = /(?:.*)(?:#)([0-9,]+)(?:.*)(?:in Books)/;

    const rankingString = rankingData.match(reRanking);
    if (rankingString) {
      ranking = parseInt(rankingString[1].replace(/,/g, ""));
    } else {
      console.log("* Ranking data is null...");
    }
  }

  // Rating like: ratingStr: 4.7 out of 5 stars
  elSelector = "#detailBullets_averageCustomerReviews i:nth-child(1) span";

  let rating = 0;
  if ($(elSelector).length) {
    const ratingData = $(elSelector).length ? $(elSelector).text().replace(reNewline, "").trim() : "";

    // Extract rating as number (eg 4)
    const reRating = /([\d. ]+)(?: out)/;
    const ratingString = ratingData.match(reRating);

    if (ratingString) {
      rating = parseFloat(ratingString[1].trim());
    } else {
      console.log("* Rating is null...");
    }
  }

  // Cover Image src
  elSelector = "#imgBlkFront";
  const cover = $(elSelector).length ? $(elSelector).attr("src").trim() : "";

  // Authors - take the name and isbn from first two if exists, and see all link if there are multiple authors
  const reAuthor = /(?:.*)(?:\/e\/)(?<authorID>.*)(?:[\?|\/]ref)/i;

  // Author Name, Link and ID:
  let authorsArray = [];
  let authorName = "";
  let authorID;
  let authorUrl;
  let seeAll = 0;

  $('#followTheAuthor_feature_div ._follow-the-author-card_style_authorNameColumn__1YFry a')
    .each(function (i, e) {
      authorName = $(e).text().trim(); // like: Tiffany D Jackson

      if(!isEmptyString(authorName)){
        const authorUrlLong = $(e).attr("href"); // like: /Amor-Towles/e/B004MW8MG6?ref=dbs_a_def_rwt_sims_vu00_r1_c1
        const authorIDMatch = authorUrlLong.match(reAuthor);

        if (authorIDMatch) {
          authorID = authorIDMatch[1];
        } else {
          console.log("* Author string is null ... ");
        }

        // removing query string and author id from authors page url - we are going to construct the author page url from scratch
        const authorUrlArray = authorUrlLong.split(authorID);
        authorUrl = authorUrlArray[0]; // like /Amor-Towles/e/

        authorsArray.push({ authorID: authorID, authorName: authorName, authorUrl: authorUrl });
      }
    });

  if (authorsArray.length === 0) {

    $('#authorFollow_feature_div > div:nth-child(3) > div.a-column.a-span4.authorNameColumn > a')
    .each(function (i, e) {
      authorName = $(e).text().trim(); // like: Tiffany D Jackson

      if(!isEmptyString(authorName)){
        const authorUrlLong = $(e).attr("href"); // like: /Amor-Towles/e/B004MW8MG6?ref=dbs_a_def_rwt_sims_vu00_r1_c1
        const authorIDMatch = authorUrlLong.match(reAuthor);

        if (authorIDMatch) {
          authorID = authorIDMatch[1];
        } else {
          console.log("* Author string is null ... ");
        }

        // removing query string and author id from authors page url - we are going to construct the author page url from scratch
        const authorUrlArray = authorUrlLong.split(authorID);
        authorUrl = authorUrlArray[0]; // like /Amor-Towles/e/

        authorsArray.push({ authorID: authorID, authorName: authorName, authorUrl: authorUrl });
      }
    });

  }

  if (authorsArray.length === 0) {
    let authorLink = "";
    // If 'Follow the Author' section missing get the first author/whatever name from the #bylineInfo_feature_div section
    elSelector = "#bylineInfo > span > span.a-declarative > a.a-link-normal.contributorNameID";
    authorLink = $(elSelector).length ? $(elSelector) : "";

    if (isEmptyString(authorLink)) {

      elSelector = "#bylineInfo > span:nth-child(2) > span.a-declarative > a.a-link-normal.contributorNameID";
      authorLink = $(elSelector).length ? $(elSelector) : "";

      if (isEmptyString(authorLink)) {
        console.log(`Amz scrp err: No Author(s) data could be extracted: Page: ${amUrl}`);
        return [-1, `Amz scrp err: No Author(s) data could be extracted: Page: ${amUrl}`];
      }
    } else {
      authorName = $(authorLink).text().trim(); // like: Tiffany D Jackson
      authorUrl = ""; // it goes to all books instead of the authors page so we omit it in this case
      const authorSulug = slugify(authorName, { replacement: "_", lower: true, strict: true });
      authorID = "a_" + authorSulug; // like a_tiffany_d_jackson

      authorsArray.push({ authorID: authorID, authorName: authorName, authorUrl: authorUrl });
    }

    // Save page for further inspection
    // const saveHtml = require("../../utils/savehtml");
    // try {
    //   await saveHtml(pageHtml, "amPage1.html");
    // } catch (error) {
    //   console.log(error);
    // }
  }

  // Add author images
  if(authorsArray.length > 0){
    // Author images
    $('div[id="leftCol"]')
      .find(".a-column.a-span3 > div > a > img")
      .each(function (i, e) {
        const authorImgSrc = $(e).attr("src");
        authorsArray[i] = { ...authorsArray[i], authorImgSrc: authorImgSrc };
      });

    // if more then 1 author, check for "See all link"
    if (authorsArray.length > 1) {
      elSelector = "#seeAllAuthorsLink";
      seeAll = $(elSelector).length ? 1 : 0;
    }
  }

  // Editorial Reviews - Excerpt - About authors section Hml extraction and  parsing ********************************************************************
  let limit = 4900;

  // Get full section html
  elSelector = "#editorialReviews_feature_div";
  const extendedHtml = $(elSelector).length ? $(elSelector).html().trim() : "";

  // Get the array of present sections like ["Review","About the Author","Excerpt. © Reprinted by permission. All rights reserved."]
  elSelector = "#editorialReviews_feature_div h3";
  let extendedArray = [];
  $(elSelector).each(function (i, e) {
    extendedArray[i] = $(this).text();
  });

  // We don't fetch Author's bio if there is more then one author - we are going to setup a separate Cron job for all authors without a bio that will fetch it from the Authors Amazon pages.
  let authorBioHtml = "";
  if (authorsArray.length === 1) {
    if (extendedArray.includes("About the Author")) {
      const reAuthor = /(?:[\S\s]+)(?:<h3>(?:[\S\s]*?)About the Author(?:[\S\s]*?)<\/h3>)([\S\s]+?)(?:<\/div>)/;
      // console.log("Extended HTML:", extendedHtml);
      const authorBioHtmlMatch = extendedHtml.match(reAuthor);

      if (authorBioHtmlMatch) {
        authorBioHtml = authorBioHtmlMatch[1].trim();
      } else {
        console.log("* Author Bio regex match string is null ... ");
      }
    }

    // Trancate authors html to max limit chars
    limit = 2900;
    if (authorBioHtml.length > limit) authorBioHtml = authorBioHtml.substring(0, limit) + "...";

    authorBioHtml = cleanHtml(authorBioHtml);
    authorBioHtml = `<div class="extra_book_author">${authorBioHtml}</div>`;

    // Author Photo -  : ********************************************
  }

  // If (Editorial) 'Review' present extract it from the whole html
  let editorialsHtml = "";
  if (extendedArray.includes("Review")) {
    const reEditorials = /(?:[\S\s]+)(?:<h3>(?:[\S\s]*?)Review(?:[\S\s]*?)<\/h3>)([\S\s]+?)(?:<\/div>)/;
    const editorialsHtmlMatch = extendedHtml.match(reEditorials);

    if (editorialsHtmlMatch) {
      editorialsHtml = editorialsHtmlMatch[1].trim();
    } else {
      console.log("* Review regex match string is null ... ");
    }
  }

  // Trancate editorials html to max limit chars
  limit = 2900;
  if (editorialsHtml.length > limit) editorialsHtml = editorialsHtml.substring(0, limit) + "...";

  editorialsHtml = cleanHtml(editorialsHtml);
  editorialsHtml = `<div class="extra_book_reviews">${editorialsHtml}</div>`;

  // If 'Excerpt. © Reprinted by permission. All rights reserved.' present extract it from the whole html
  let excerptHtml = "";
  if (extendedArray.includes("Excerpt. © Reprinted by permission. All rights reserved.")) {
    const reExcerpt =
      /(?:[\S\s]+)(?:<h3>(?:[\S\s]*?)Excerpt. © Reprinted by permission. All rights reserved.(?:[\S\s]*?)<\/h3>)([\S\s]+?)(?:<\/div>)/;
    const excerptHtmlMatch = extendedHtml.match(reExcerpt);

    if (excerptHtmlMatch) {
      excerptHtml = excerptHtmlMatch[1].trim();
    } else {
      console.log("* Excerpt regex match string is null ... ");
    }
  }

  if (excerptHtml.length > 0) {
    limit = 4900;
    // Trancate excerpt html to max limit chars
    if (excerptHtml.length > limit) excerptHtml = excerptHtml.substring(0, limit) + "...";

    excerptHtml = cleanHtml(excerptHtml);
    excerptHtml = `<div class="extra_book_excerpt">${excerptHtml}</div>`;
  }

  // Reviews section - (up to 5 reveiws) collecting rating, and if larger then 4 -> user, review title, the review **********************************
  const reviewNameLimit = 140;
  const reviewTitleLimit = 190;

  let reviewsArray = [];
  let revCounter = 0;
  const reviewSel = "#reviewsMedley .review .celwidget ";

  $(reviewSel).each(function (i, e) {
    const $rev = cheerio.load(e);

    // review rating
    const reviewRatingTxt = $rev(".review-rating span").text().trim().substring(0, 3); // like: 3.5;
    const reviewRating = parseFloat(reviewRatingTxt);

    // If review larger then 4, proceed with data collection
    if (reviewRating >= 4) {
      elSelector = ".a-profile-name";
      let reviewName = $(elSelector).length ? $(elSelector).text().trim() : ""; // like: Malcolm;
      if (reviewName.length > reviewNameLimit) reviewName = reviewName.substring(0, reviewNameLimit) + "...";

      elSelector = ".review-title span";
      let reviewTitle = $(elSelector).length ? $(elSelector).text().trim() : ""; // like: Transformative;
      if (reviewTitle.length > reviewTitleLimit) reviewTitle = reviewTitle.substring(0, reviewTitleLimit) + "...";

      elSelector = ".review-data .reviewText span";
      let reviewText = $(elSelector).length ? $(elSelector).html() : "";
      // Trancate review text html to max limit chars
      limit = 2900;
      if (reviewText.length > limit) reviewText = reviewText.substring(0, limit) + "...";

      if (revCounter < 5) {
        reviewsArray.push({
          reviewRating: reviewRating,
          reviewName: reviewName,
          reviewTitle: reviewTitle,
          reviewText: reviewText,
        });

        revCounter++;
      }
    }
  });

  // reviewsArray = { reviewsArray: reviewsArray };

  const bookObject = {
    bookData: {
      isbn10: isbn10,
      isbn13: isbn13,
      title: title,
      category: category,
      genre: genre,
      publisher: publisher,
      published: publishedMysql,
      see_all: seeAll,
      ranking: ranking,
      rating: rating,
      lang: lang,
      pagesno: pagesno,
      synopsis: synopsis,
      editorials: editorialsHtml,
      excerpt: excerptHtml,
      cover: cover,
    },
    bookAuthors: authorsArray,
    authorBio: authorBioHtml,
    reviews: reviewsArray,
  };

  return [1, bookObject];
};

module.exports = amazonscrp;

const selectorObject = {
  title: "h1 #productTitle",
  category: "#wayfinding-breadcrumbs_feature_div ul li:nth-child(3) span a",
  genre: "#wayfinding-breadcrumbs_feature_div ul li:nth-child(5) span a",
  synopsis: "#bookDescription_feature_div",
};

function ifExistAll(amUrl, selectorObject, $) {
  let nonSelectors = "";
  for (const selectorKey in selectorObject) {
    const selectorVal = selectorObject[selectorKey];
    if (!$(selectorVal).length) {
      nonSelectors += `Missing selector -> ${selectorKey}: ${selectorObject[selectorKey]}
       Page: ${amUrl}`;
    }
  }

  if (nonSelectors.length === 0) {
    nonSelectors = false;
  }

  return nonSelectors;
}
