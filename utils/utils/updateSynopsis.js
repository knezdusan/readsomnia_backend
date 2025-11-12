const db = require("../../utils/db");
const { randomArrayItem } = require("../../utils/helpers");
const amscrp = require("../../modules/scrp/utils/amazonelementscrp");

// Collets all books from the books table withouht synopsis ordered by toc
const Synopsis = require("../../models/util/Synopsis");

const updateSynopsis = async (proxyArray) => {
  let synopsisStatus = 1; // If all went well
  let booksProcessed = 0; // All books without synopsis processed
  let bookNoSynopsis = 0; // Books without synopsis - no found on am page
  let bookSynopsisUpdated = 0; // Books with new synopsis successfully acquired and updated in books table

  // >>> Get the  array of book ids (bid) from the books table without synopsis
  bookObjArray = [];
  try {
    [bookObjArray, _] = await Synopsis.getBooksWithoutSynopsis(); // like: [ {bid: 377, isbn10: '1984818503'}, {bid: 432, isbn10: '5984818125'}, ..]
    booksProcessed = bookObjArray.length;
  } catch (err) {
    console.log("ERROR while retrieving synopsis data from 'books' table: " + err);
    synopsisStatus = 0;

    return [synopsisStatus, "ERROR while retrieving synopsis data from 'books' table: " + err];
  }

  // >>> For each book instance without synopsis parce the Amazon book page, take the synopsis to synopsisData and update the synopsis column in books table
  let counter = 0;
  for (const booObj of bookObjArray) {
    booksProcessed++;
    counter++;
    if (counter < 50) {
      const isbn10 = booObj.isbn10;
      const randomProxy = randomArrayItem(proxyArray);
      const synopsisData = await amscrp(isbn10, randomProxy, "synopsis");

      if (synopsisData.length < 50) {
        bookNoSynopsis++;
      }

      // >>> DATABASE UPDATE - synopsis column in books table
      const bid = booObj.bid;
      try {
        [bookSynopsisUpdate, _] = await Synopsis.updateSynopsis(synopsisData, bid);
        bookSynopsisUpdated++;
      } catch (err) {
        console.log(`ERROR while updating synopsis column in book table for the book: ${bid} with error: ${err}`);
      }
    }
  }

  return [synopsisStatus, booksProcessed, bookNoSynopsis, bookSynopsisUpdated];
};

module.exports = updateSynopsis;
