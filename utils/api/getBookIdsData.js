// Collets all book ids data from the top_general_view table
const BookIds = require("../../models/api/BookIds");

function strSlugify(str) {
  str = str.replace(/^\s+|\s+$/g, "");
  str = str.toLowerCase();

  // Remove accents, swap ñ for n, etc
  var from = "ÁÄÂÀÃÅČÇĆĎÉĚËÈÊẼĔȆÍÌÎÏŇÑÓÖÒÔÕØŘŔŠŤÚŮÜÙÛÝŸŽáäâàãåčçćďéěëèêẽĕȇíìîïňñóöòôõøðřŕšťúůüùûýÿžþÞĐđßÆa·/_,:;";
  var to = "AAAAAACCCDEEEEEEEEIIIINNOOOOOORRSTUUUUUYYZaaaaaacccdeeeeeeeeiiiinnooooooorrstuuuuuyyzbBDdBAa------";
  for (var i = 0, l = from.length; i < l; i++) {
    str = str.replace(new RegExp(from.charAt(i), "g"), to.charAt(i));
  }

  // Remove invalid chars
  str = str
    .replace(/[^a-z0-9 -]/g, "")
    // Collapse whitespace and replace by -
    .replace(/\s+/g, "-")
    // Collapse dashes
    .replace(/-+/g, "-");

  return str;
}

const getBookIdsData = async () => {
  let bookIdsData = {};
  let bookIdsArray = [];

  // >>> Book data
  try {
    [bookIdsArray, _] = await BookIds.getBookIds();
    bookIdsArray = bookIdsArray.map((obj) => {
      const bId = obj["bid"];
      const bTitle = obj["title"];
      const bTitleSlugify = strSlugify(bTitle);

      const bTitleId = `${bTitleSlugify}_${bId}`;
      return bTitleId;
    });
    bookIdsData = { book_titles: bookIdsArray };
  } catch (err) {
    console.log("ERROR while retriving data from 'top_general_veiw' view table: " + err);
    bookIdsData.push({ book_titles: "no_data" });
  }

  return bookIdsData;
};

module.exports = getBookIdsData;
