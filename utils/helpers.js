//  Helper functions

// Allowed Lists Object
const listsObj = {
  NYT: "The New York Times",
  PW: "Publishers Weekly",
  GR: "Goodreads",
  BAN: "Barnes & Noble",
  PRH: "Penguin Random House",
  HCP: "HarperCollins Publishers",
  HBG: "Hachette Book Group",
  IB: "IndieBound",
  AM: "Amazon",
  FBC: "Five Book Critics",
  GB1: "TheGreatestBooks.org - All Time",
  GB2: "TheGreatestBooks.org - Millennium",
  RL: "VIP Reading LIsts",
};

// Allowed Util Object
const utilsObj = {
  synopsis: "Update books table synopsis colum where initially was not scraped from respective am page",
  video: "Update books table video colum where the excerpt column is empty",
};

const isEmptyString = (string) => {
  return !string || !string.length;
};

const isEmptyOject = (obj) => {
  for (var x in obj) {
    return false;
  }
  return true;
};

const isDate = (date) => {
  return new Date(date) !== "Invalid Date" && !isNaN(new Date(date));
};

const objPretty = (obj) => {
  return JSON.stringify(obj, undefined, 2);
};

const slugify = (str) => {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

// Getting a random integer between two values (no min or max included, for inclusive instead of floor use ceil)
const getRandomInt = (min, max) => {
  min = Math.floor(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min) + min);
};

// Get a random item from an array
const randomArrayItem = (array) => array[Math.floor(Math.random() * array.length)];


// Shuffles array in place using Fisher–Yates shuffle algorithm:
const arrayShuffle = (a) => {
	for (let i = a.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[a[i], a[j]] = [a[j], a[i]];
	}
	return a;
}


// If localhost or online - by passing the http request and extracting the req.headers.referer
const isLocalhost = (req) => {
  const host = req.headers.host; // like: localhost:3000
  if (host.startsWith("localhost:3000")) {
    return true;
  }

  return false;
};

// Standard setTimeout function turned in promise (ms)
const sleep = (ms) => {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
};

// Converts ISBN-13 to ISBN-10 (eg: '978-0-385-54602-7' -> '0385546025')
const isbn13to10 = (isbn13) => {
  let s;
  let c;
  let checkDigit = 0;
  let result = "";

  s = isbn13.replace(/-/g, "");

  s = s.substring(3, s.length);
  for (i = 10; i > 1; i--) {
    c = s.charAt(10 - i);
    checkDigit += (c - 0) * i;
    result += c;
  }
  checkDigit = (11 - (checkDigit % 11)) % 11;
  result += checkDigit == 10 ? "X" : checkDigit + "";

  return result;
};

// Converts ISBN-10 to ISBN-13 (eg: '0385546025' -> '9780385546027')
const isbn10to13 = (isbn10) => {
  let s;
  let c;
  let checkDigit = 0;
  let result = "";

  s = isbn10.replace(/-/g, "");

  c = "9";
  result += c;
  checkDigit += (c - 0) * 1;

  c = "7";
  result += c;
  checkDigit += (c - 0) * 3;

  c = "8";
  result += c;
  checkDigit += (c - 0) * 1;

  for (i = 0; i < 9; i++) {
    // >
    c = s.charAt(i);
    if (i % 2 == 0) checkDigit += (c - 0) * 3;
    else checkDigit += (c - 0) * 1;
    result += c;
  }
  checkDigit = (10 - (checkDigit % 10)) % 10;
  result += checkDigit + "";

  return result;
};

// Parse url to base and qurey string
const urlQueryParse = (urlStr) => {
  // eg: http://example.com?example=something&data=24
  let urlQueryArray = [];
  const urlArray = urlStr.split("?");
  const urlBase = urlArray[0]; // like: http://example.com
  const urlQuery = urlArray.length === 1 ? "" : urlArray[1]; // like: example=something&data=24
  return (urlQueryArray = [urlBase, urlQuery]); // like [http://example.com, example=something&data=24] or if now qurey string [http://example.com, ""]
};

const getQueryParams = (urlQuery) => {
  // eg: example=something&data=24
  let qParams = {};

  if (urlQuery !== "") {
    let paramsArray = urlQuery.split("&");
    for (let i = 0; i < paramsArray.length; i++) {
      let pairArray = paramsArray[i].split("=");
      qParams[pairArray[0]] = decodeURIComponent(pairArray[1]);
    }
  }
  return qParams;
};

// Replace last ocurance of the substrng in a string
const replaceLast = (find, replace, string) => {
  var lastIndex = string.lastIndexOf(find);

  if (lastIndex === -1) {
    return string;
  }

  var beginString = string.substring(0, lastIndex);
  var endString = string.substring(lastIndex + find.length);

  return beginString + replace + endString;
};

// includes() case insensitive (if string contains substring) -> returns true or false
function includesCI(search, subject) {
  return subject.toLowerCase().indexOf(search.toLowerCase()) !== -1;
}

module.exports = {
  listsObj,
  utilsObj,
  isEmptyString,
  isEmptyOject,
  isDate,
  objPretty,
  slugify,
  getRandomInt,
  isLocalhost,
  sleep,
  randomArrayItem,
	arrayShuffle,
  isbn13to10,
  isbn10to13,
  urlQueryParse,
  getQueryParams,
  replaceLast,
  includesCI,
};
