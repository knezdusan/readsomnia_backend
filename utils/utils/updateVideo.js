const db = require("../../utils/db");
const ytsrch = require("../../modules/scrp/utils/ytsrch");

// Collets all books from the books table without excerpt (we will use video instead) ordered by toc
const Video = require("../../models/util/Video");

const updateVideo = async () => {
  let videoStatus = 1; // If all went well
  let booksProcessed = 0; // All books without excerpt processed
  let bookNoVideo = 0; // Books for which parser could not find youtube video
  let bookVideoUpdated = 0; // Books with new video successfully acquired and updated in books table

  // >>> Get the  array of book ids (bid) from the books table without excerpt
  bookObjArray = [];
  try {
    [bookObjArray, _] = await Video.getBooksWithoutExcerpt(); // like: [ {aid: 68, author: "James Patterson", bid: 377, title: 'The Age of AI: And Our Human Future', isbn10: 0316523976},  ..]
    booksProcessed = bookObjArray.length;
  } catch (err) {
    console.log("ERROR while retrieving no excerpt data from 'books' table: " + err);
    videoStatus = 0;

    return [videoStatusvideoStatus, "ERROR while retrieving no excerpt data from 'books' table: " + err];
  }

  // >>> For each book instance without excerpt use YouTube SEARCH API with book title + author query and update the video column in books table
  for (const booObj of bookObjArray) {
    booksProcessed++;

    const bookTitle = booObj.title;
    const bookAuthor = booObj.author;
    const vidIdRes = await ytsrch(bookTitle, bookAuthor);
    const vidId = vidIdRes[1]; // video id like 'N6DtUhsQW_M'  or '-'

    if (vidIdRes[0] === 0) {
      console.log(`No video match for book ${bookTitle} by ${bookAuthor}`);
      bookNoVideo++;
    }

    console.log("Updating Video ID = " + vidId);

    // >>> DATABASE UPDATE - video column in books table
    const bid = booObj.bid;
    try {
      [bookVideoUpdate, _] = await Video.updateVideo(vidId, bid);
      bookVideoUpdated++;
    } catch (err) {
      console.log(`ERROR while updating video column in book table for the book: ${bid} with error: ${err}`);
    }
  }

  return [videoStatus, booksProcessed, bookNoVideo, bookVideoUpdated];
};

module.exports = updateVideo;
