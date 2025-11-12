const proxyscrp = require("../modules/scrp/proxyscrp");
const getHTML = require("../modules/scrp/axiosproxyscrp");
const saveHtml = require("./savehtml");
const { randomArrayItem } = require("./helpers");


// Define page URL to save HTML for ************************************
// const pageUrl = "https://bookingraedy.com";


const pageToHtml = async (pageUrl) => {
	// Acquire Elite Proxies ***********************************************
	let proxyRes = await proxyscrp();

	if (proxyRes[0] === 0) {
		console.log(proxyRes[1]);
		scrpReportArray.push(proxyRes[1]);

		console.log("Can't get proxies page");
		return res.status(404).send("<h3>404 | Can't get proxies</h3>");
	}


	let proxyArray = proxyRes[1];
	console.log("Elite Proxies successfully acquired: " + proxyArray.length);

	if (proxyArray.length > 30) {
		proxyArray = proxyArray.slice(0, 30);
	}

	randomProxy = randomArrayItem(proxyArray);
	console.log("randomProxy:", randomProxy);


  // Get the html or error from the Axios fetching page {status: true/false, pageHtml: html/errmsg}
  const { status, pageHtml } = await getHTML(pageUrl, proxy);

  // Save page for further inspection
  try {
    await saveHtml(pageHtml, "axiosPage1.html");
  } catch (error) {
    console.log(error);
  }

  console.log("Axios page scraper status: " + status);
  if (status) {
		console.log("Page saved: ", status);
    return [1, "Page saved: " + pageUrl];
  }
	else{
		console.log("Page saved: ", status);
    return [0, "error: Axios could not fetch page: " + pageUrl];
	}

};

module.exports = { pageToHtml };
