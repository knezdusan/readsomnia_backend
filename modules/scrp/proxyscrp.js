const getHTML = require("./axioscrp");
// const { isEmptyString, isDate, getRandomInt, sleep } = require("../../utils/helpers");

// Try with several free proxy sites
const proxyUrl1 = "https://raw.githubusercontent.com/scidam/proxy-list/master/proxy.json";
const proxyUrl2 = "https://raw.githubusercontent.com/jetkai/proxy-list/main/online-proxies/json/proxies.json";

let ip, port, countryCode, country, anonymity, google, https, tlc;

const proxyscrp = async () => {
  // proxyUrl1
  let proxyDataArray = [];

  // Get the html or error from the Axios using WebScrapingApi service fetching page {status: true/false, pageHtml: html/errmsg}
  let { status, pageHtml } = await getHTML(proxyUrl1);

  if (!status) {
    console.log(`Proxy page could not be loaded with Axios: ${proxyUrl1}`);

    // tries with proxyUrl2
    let { status, pageHtml } = await getHTML(proxyUrl2);

    if (!status) {
      console.log(`Proxy page could not be loaded with Axios: ${proxyUrl2}`);
      return [0, "Proxy scrp err: Axios could not fetch proxy pages with neither free proxyURl: "];
    }

    const proxyDataObj = pageHtml.https;

    // Array of https proxies:
    // [
    //  '1.1.189.58:8080',      '1.1.220.100:8080',     '1.2.252.65:8080',
    //  '1.10.141.220:54620',   '1.117.100.196:7788',   '1.174.162.154:8080',
    //  '1.179.183.73:50178',   '3.20.236.208:49205',   '3.83.236.112:49205',
    //  '3.94.93.17:49205',     '3.235.197.149:49205',  '4.53.28.242:80',
    //  '5.16.0.97:1256',       '5.20.91.12:60792',     '5.56.134.237:55963',
    //  '5.58.58.209:8080',     '5.130.90.3:8080',      '5.131.243.11:8080',
    //  '5.133.27.61:3129',     '5.133.30.222:8080',    '5.141.82.95:81',
    //  '5.149.219.201:8080',   '5.183.234.1:8080',     '5.228.203.129:8000',
    //  '8.208.91.118:8081',    '8.208.91.118:8800',    '8.208.91.118:8080',
    //  '8.208.91.118:8888',    '8.208.91.118:8000',    '8.208.91.118:81',
    //  '8.208.91.118:3128',    '8.210.51.73:3128',     '8.243.120.54:999',
    //  '12.90.37.182:8181',    '12.218.209.130:53281', '12.220.14.50:8181',
    //  '14.38.206.236:9000',   '14.102.13.193:8080',   '14.115.107.197:9797',
    // ]

    for (let proxyDataItem of proxyDataObj) {
      const proxyArray = proxyDataItem.split(":");
      const ip = proxyArray[0];
      const port = proxyArray[1];
      proxyDataArray.push({
        ip,
        port,
      });
    }

    console.log("Proxy list successfully acquired from: " + proxyUrl2);
    return [1, proxyDataArray];
  }

  const proxyDataObj = pageHtml.proxies;

  // Array of objects like:
  // [
  //   {
  //       "google_error": "no",
  //       "google_status": 200,
  //       "google_total_time": 3110,
  //       "ip": "79.143.87.140",
  //       "port": "9090",
  //       "yahoo_error": "no",
  //       "yahoo_status": 200,
  //       "yahoo_total_time": 21480,
  //       "yandex_error": "no",
  //       "yandex_status": 200,
  //       "yandex_total_time": 12020
  //   },
  //   {
  //       "google_error": "no",
  //       "google_status": 404,
  //       "google_total_time": 1400,
  //       "ip": "119.29.130.165",
  //       "port": "8888",
  //       "yahoo_error": "no",
  //       "yahoo_status": 404,
  //       "yahoo_total_time": 550,
  //       "yandex_error": "no",
  //       "yandex_status": 404,
  //       "yandex_total_time": 310
  //   },...
  // ]

  for (let proxyDataItem of proxyDataObj) {
    ip = proxyDataItem.ip;
    port = proxyDataItem.port;
    proxyDataArray.push({
      ip,
      port,
    });
  }

  console.log("Proxy list successfully acquired from: " + proxyUrl1);
  return [1, proxyDataArray];
};

module.exports = proxyscrp;
