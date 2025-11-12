require("dotenv").config();

const getAllLists = async (req, res) => {
  const clientIP = req.ip; //like 77.243.27.204

  // console.log("ip: " + clientIP);
  // if (clientIP !== "159.65.188.196") {
  //   return res.status(404).send("<h3>HTTP 404 Not Found</h3>");
  // }

  // if (!req.headers.authorization || req.headers.authorization !== process.env.RO_API_KEY) {
  //   return res.status(404).send("<h3>404 | Resource not found *</h3>");
  // }


	// First we look for api pattern like: /api/book/bid or /api/search/query, as we need this for RapidAPI format
	const bid = req.params.bid;

	if (bid !== undefined) {
		let bookId = bid;

    if (!isNaN(bookId)) {
      bookId = parseInt(bookId);
      const getBookPageData = require("../utils/api/getBookPageData");

      const bookPageData = await getBookPageData(bookId);
      return res.status(200).json(bookPageData);
    }
		else{
			return res.status(404).json({"error":"Resource not found"});
		}
	}


	const query = req.params.query;

	if (query !== undefined) {
		let searchQuery = query;

    if (searchQuery != "") {
      const getSearchQueryData = require("../utils/api/getSearchQueryData");

      const searchQueryData = await getSearchQueryData(searchQuery);
      return res.status(200).json(searchQueryData);
    }
		else{
			return res.status(404).json({"error":"Empty search query"});
		}
	}


  // Get the endpoint -> like 'front', 'the-maid-a-novel_1498' etc.

  const endpoint = req.params.endpoint;

	// console.log(clientIP, endpoint);
	// return;

  // ***** Frontpage
  if (endpoint === "front") {
    //
    const getFrontPageData = require("../utils/api/getFrontPageData");
    const frontPageData = await getFrontPageData();
    return res.status(200).json(frontPageData);
    //
  } else if (endpoint.startsWith("list_")) {
    //
    const endpointArray = endpoint.split("_");
    let listSlug = endpointArray[1];

    if (listSlug != "") {
      const getListPageData = require("../utils/api/getListPageData");

      const listPageData = await getListPageData(listSlug);
      return res.status(200).json(listPageData);
    }
		else{
			return res.status(404).json({"error":"Empty list name"});
		}
    //
  } else if (endpoint.startsWith("genre_")) {
    //
    const endpointArray = endpoint.split("_");
    let genreSlug = endpointArray[1];

    if (genreSlug != "") {
      const getGenrePageData = require("../utils/api/getGenrePageData");

      const genrePageData = await getGenrePageData(genreSlug);
      return res.status(200).json(genrePageData);
    }
		else{
			return res.status(404).json({"error":"Empty genre string"});
		}
    //
  } else if (endpoint.startsWith("search_")) {
    //
    const endpointArray = endpoint.split("_");
    let searchQuery = endpointArray[1];

    if (searchQuery != "") {
      const getSearchQueryData = require("../utils/api/getSearchQueryData");

      const searchQueryData = await getSearchQueryData(searchQuery);
      return res.status(200).json(searchQueryData);
    }
		else{
			return res.status(404).json({"error":"Empty search query"});
		}
    //
  } else if (endpoint === "bids") {
    //
    const getBookIdsData = require("../utils/api/getBookIdsData");
    const bookIdsData = await getBookIdsData();
    return res.status(200).json(bookIdsData);
    //
  } else if (endpoint.startsWith("book_")) {
    //
    const endpointArray = endpoint.split("_");
    let bookId = endpointArray[1];

    if (!isNaN(bookId)) {
      bookId = parseInt(bookId);
      const getBookPageData = require("../utils/api/getBookPageData");

      const bookPageData = await getBookPageData(bookId);
      return res.status(200).json(bookPageData);
    }
		else{
			return res.status(404).json({"error":"Resource not found"});
		}
    //
  } else if (endpoint.startsWith("bpbooks_")) { // Get books data for blogposts book blocks
    //
    const endpointArray = endpoint.split("_");
    let isbnList = endpointArray[1];            // Like: '0'060530626-014118499X-0061233846-0385738722'

    if (isbnList != "") {
      const getBlogpostBooksData = require("../utils/api/getBlogpostBooksData");

      const blogpostBooksData = await getBlogpostBooksData(isbnList);
      return res.status(200).json(blogpostBooksData);
    }
    //
  }

  return res.status(404).send("<h3>404 | Resource not found</h3>");
};

module.exports = getAllLists;
