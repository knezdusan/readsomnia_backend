const axios = require("axios");
const randomUseragent = require("random-useragent");
const { isEmptyString, urlQueryParse, getQueryParams } = require("../../utils/helpers.js");

let htmlObj = {};

//Randomize User agent or Set a valid one
const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_14_1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/73.0.3683.75 Safari/537.36";
const userAgent = randomUseragent.getRandom();
const UA = userAgent || USER_AGENT;

// Function that uses Axios to return the html from the url and creates the object {status: true/false , pageHtml: html/errmsg}
const getHTML = async (urlStr) => {
  // parse url for base and querystring
  const urlArray = urlQueryParse(urlStr);
  const url = urlArray[0];
  const urlQuery = urlArray[1];

  const params = isEmptyString(urlQuery) ? {} : getQueryParams(urlQuery);

  try {
    const { data: html } = await axios.get(url, {
      headers: {
        "User-Agent": UA,
      },
      params: params,
    });

    htmlObj = { status: true, pageHtml: html };
  } catch (err) {
    htmlObj = { status: false, pageHtml: err };
    console.log("Axios page fetching error: ", err.message);
  }

  return htmlObj;
};

module.exports = getHTML;
