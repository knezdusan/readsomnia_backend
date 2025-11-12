const fetch = require("node-fetch");
const { includesCI, isEmptyString } = require("../../../utils/helpers");
require("dotenv").config();

// Async function that use Axios to analyze the youtube result page for the book Tilte and author and return the array [1, youtube video id] / or [0, errr msg]
const ytsrch = async (bTitle, bAuthor) => {
  // Extract first word from title
  let titleFirstWord = bTitle.split(" ")[0];

  let ytSearchQuery;
  if (isEmptyString(bAuthor)) {
    ytSearchQuery = encodeURIComponent(bTitle);
  } else {
    ytSearchQuery = encodeURIComponent(bTitle + "+" + bAuthor);
  }

  const url = `https://www.googleapis.com/youtube/v3/search?key=${process.env.YT_API_KEY}&type=video&part=snippet&relevanceLanguage=en&q=${ytSearchQuery}`;

  const response = await fetch(url);
  const data = await response.json();
  console.log("data:", data);

  // Loop through each youtube api search result and validate the video title (must include the book title first word and the author full name)
  for (let vidItem of data.items) {
    vidItemTitle = vidItem.snippet.title;

    if (isEmptyString(bAuthor)) {
      if (includesCI(titleFirstWord, vidItemTitle)) {
        return [1, vidItem.id.videoId];
      }
    } else {
      if (includesCI(titleFirstWord, vidItemTitle) && includesCI(bAuthor, vidItemTitle)) {
        return [1, vidItem.id.videoId];
      }
    }
  }

  return [0, "-"];
};

module.exports = ytsrch;
