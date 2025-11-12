const cheerio = require("cheerio");
const getHTML = require("../../../modules/scrp/axiosproxyscrp");
const cleanHtml = require("../../../utils/cleanhtml");
const { getRandomInt, sleep, replaceLast } = require("../../../utils/helpers");

const amazonelementscrp = async (isbn10, proxy, element) => {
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

  //Save page for further inspection
  // const saveHtml = require("../../utils/savehtml");
  // try {
  //   await saveHtml(pageHtml, "amPage1.html");
  // } catch (error) {
  //   console.log(error);
  // }

  if (!status) {
    return [0, "Amz scrp err: Axios could not fetch page with random Proxy: " + amUrl];
  }

  // Initiate cheerio with the pageHtml to manipulate the DOM with the jQuery syntax
  const $ = cheerio.load(pageHtml);

  // Save page for further inspection
  // const saveHtml = require("../../utils/savehtml");
  // try {
  //   await saveHtml(pageHtml, "amPage1.html");
  // } catch (error) {
  //   console.log(error);
  // }

  // Collecting all data from the page via cheerio
  const reNewline = /(\r\n|\n|\r)/gm; // removes newlines
  let elSelector = "";

  if (element === "synopsis") {
    elSelector = "#bookDescription_feature_div";
    const synopsisData = $(elSelector).length ? $(elSelector).html().replace(reNewline, "").trim() : "";

    // Synopsis - remove last occurance of 'Read more and Read less' from the string end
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

    return synopsis;
  }

  return -1;
};

module.exports = amazonelementscrp;
