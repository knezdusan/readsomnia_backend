const axios = require("axios");
const randomUseragent = require("random-useragent");
const { randomArrayItem } = require("../../utils/helpers.js");

let htmlObj = {};

//Randomize User agent or Set a valid one
const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_14_1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/73.0.3683.75 Safari/537.36";
const userAgent = randomUseragent.getRandom();
const UA = userAgent || USER_AGENT;

const headers = [
  {
    Accept:
      "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.9",
    "Accept-Encoding": "gzip, deflate, br",
    "Accept-Language": "en-US,en;q=0.9",
    "Sec-Ch-Ua": '"Chromium";v="92", " Not A;Brand";v="99", "Google Chrome";v="92"',
    "Sec-Ch-Ua-Mobile": "?0",
    "Sec-Fetch-Dest": "document",
    "Sec-Fetch-Mode": "navigate",
    "Sec-Fetch-Site": "none",
    "Sec-Fetch-User": "?1",
    "Upgrade-Insecure-Requests": "1",
    "User-Agent": UA,
  },
  {
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
    "Accept-Encoding": "gzip, deflate, br",
    "Accept-Language": "en-US,en;q=0.5",
    "Sec-Fetch-Dest": "document",
    "Sec-Fetch-Mode": "navigate",
    "Sec-Fetch-Site": "none",
    "Sec-Fetch-User": "?1",
    "Upgrade-Insecure-Requests": "1",
    "User-Agent": UA,
  },
];

const headerItem = randomArrayItem(headers);

// Function that uses Axios to return the html from the url and creates the object {status: true/false , pageHtml: html/errmsg}
const getHTML = async (url, proxy) => {
  // Sample proxyArray item:
  // {
  //   ip: '175.106.17.62',
  //   port: '57406',
  //   conuntryCode: 'ID',
  //   country: 'Indonesia',
  //   anonimity: 'elite proxy',
  //   google: '',
  //   protocol: 'http[s]',
  //   tlc: '2 secs ago'
  // }

  const proxyConf = {
    protocol: proxy.protocol,
    host: proxy.ip,
    port: proxy.port,
  };

  try {
    const { data: html } = await axios.get(url, {
      headers: { headerItem },
      proxyConf,
    });

    htmlObj = { status: true, pageHtml: html };
  } catch (err) {
    htmlObj = { status: false, pageHtml: err };
    console.log("Axios page fetching error: ", err.message);
  }

  return htmlObj;
};

module.exports = getHTML;
