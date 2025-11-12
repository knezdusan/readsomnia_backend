const proxyscrp = require("../modules/scrp/proxyscrp");
const { utilsObj, objPretty } = require("../utils/helpers");
const updateSynopsis = require("../utils/utils/updateSynopsis");
const updateVideo = require("../utils/utils/updateVideo");

let randomProxy;
const booksLimit = 50; // Limit the number of items scrp from each list url

const processUtil = async (req, res, next) => {
  const clientIP = req.ip; //like 77.243.27.204
  console.log("ip: " + clientIP);

  // if (clientIP !== "159.65.188.196") {
  //   return res.status(404).send("<h3>HTTP 404 Not Found</h3>");
  // }

  // Acquire Elite Proxies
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

  // Get the util operation to be performed from url (like: synopsis)
  const util = req.params.util;

  // Check if the util is in utilsObj (got from helpers)
  if (!utilsObj.hasOwnProperty(util.toLowerCase())) {
    return res.status(404).send("<h3>404 | Page not found.</h3>");
  }

  if (util === "synopsis") {
    const updateSynopsisRes = await updateSynopsis(proxyArray);

    if (updateSynopsisRes[0] === 0) {
      return res.status(404).send("Error | " + updateSynopsisRes[1]);
    } else {
      const booksProcessed = updateSynopsisRes[1];
      const bookNoSynopsis = updateSynopsisRes[2];
      const bookSynopsisUpdated = updateSynopsisRes[3];

      return res
        .status(200)
        .send(
          `Books processed: ${booksProcessed} | Books without synopsis: ${bookNoSynopsis} | Books Synopsis Updated: ${bookSynopsisUpdated}`
        );
    }
  }

  if (util === "video") {
    const updateVideoRes = await updateVideo();

    if (updateVideoRes[0] === 0) {
      return res.status(404).send("Error | " + updateVideoRes[1]);
    } else {
      const booksProcessed = updateVideoRes[1];
      const bookNoVideo = updateVideoRes[2];
      const bookVideoUpdated = updateVideoRes[3];

      return res
        .status(200)
        .send(
          `Books vidout excerpt processed: ${booksProcessed} | Books without video: ${bookNoVideo} | Books Videos Updated: ${bookVideoUpdated}`
        );
    }
  }

  return res.status(404).send("<h3>404 | Page not found.</h3>");
};

module.exports = processUtil;
