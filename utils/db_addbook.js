// DB insert new book data to 'books', 'authors_books', 'authors', 'reviews" tables

const Book = require("../models/scrp/Book.js");
const Author = require("../models/scrp/Author.js");
const BookAuthor = require("../models/scrp/BookAuthor.js");
const Review = require("../models/scrp/Review.js");
const ReadingList = require("../models/scrp/ReadingList.js");
const List = require("../models/scrp/List.js");
const { coverUpload, coverBlurUpload, authorUpload } = require("../modules/cloudinary");

let newBookDbId;
let newAuthorDbId;
let newListEntryDbId;
let imgUpload, folder, fileName;

const dbAddBook = async (db, list, bookObj) => {

  // Check if list is reading list or a regular one
  let person = "";

  const rlArray = list.split("rl_");
  if(rlArray.length === 2){
    list = "rl";
    person = rlArray[1]; // like 'barack-obama'
  }

  // As we manipulate with multiple tables/queries, we are making it throght the MySql transactions procedure
  const connection = await db.getConnection();
  await connection.beginTransaction();

  //
  // 'books' table ***********************************************

  // console.log("BookObj: ", bookObj);

  let book = new Book(
    bookObj.bookData.isbn10,
    bookObj.bookData.isbn13,
    bookObj.bookData.title,
    bookObj.bookData.category,
    bookObj.bookData.genre,
    bookObj.bookData.publisher,
    bookObj.bookData.published,
    bookObj.bookData.see_all,
    bookObj.bookData.ranking,
    bookObj.bookData.rating,
    bookObj.bookData.lang,
    bookObj.bookData.pagesno,
    bookObj.bookData.synopsis,
    bookObj.bookData.editorials,
    bookObj.bookData.excerpt
  );

  try {
    // Returns array with ResultSetHeader Object: [ResultSetHeader {fieldCount: 0, affectedRows: 1, insertId: 1, info: '', serverStatus: 2, warningStatus: 0}, undefined ]
    const newBook = await book.addNew(connection);
    newBookDbId = newBook[0].insertId;
    console.log("newBookDbId:", newBookDbId);
  } catch (err) {
    console.log(
      `Connection rollback while trying to save new book to 'books' table: ${bookObj.bookData.isbn10} with err: ${err}`
    );
    await connection.rollback();
    return [0, `Error while trying to save new book to 'books' table: ${bookObj.bookData.isbn10} with err: ${err}`];
  }

  //
  // CLOUDINARY - Cover image (mandatory)

  const coverUrl = bookObj.bookData.cover;

  folder = "covers/";
  fileName = "c_" + bookObj.bookData.isbn10;

  try {
    imgUpload = await coverUpload(coverUrl, folder, fileName);
    // console.log("Book Cover imgUpload:", imgUpload);

    // imgUpload: {
    //   asset_id: 'abe8dc94fba07e19ccaab6da4fb7bb15',
    //   public_id: 'covers/c_1538728621',
    //   version: 1635261044,
    //   version_id: 'f0b1f3093095543bbd781dbcd6b6e86a',
    //   signature: '25a32811c7dc8d331ffa54abc754c8d50893d6a7',
    //   width: 300,
    //   height: 450,
    //   format: 'webp',
    //   resource_type: 'image',
    //   created_at: '2021-10-26T15:10:44Z',
    //   tags: [],
    //   pages: 1,
    //   bytes: 20664,
    //   type: 'upload',
    //   etag: '2cd8da61161d1b2a5d2f546f176c3d99',
    //   placeholder: false,
    //   url: 'http://res.cloudinary.com/readsomnia/image/upload/v1635261044/covers/c_1538728621.webp',
    //   secure_url: 'https://res.cloudinary.com/readsomnia/image/upload/v1635261044/covers/c_1538728621.webp',
    //   original_filename: '51wfzg618CL._SY291_BO1,204,203,200_QL40_FMwebp_',
    //   original_extension: 'jpg',
    //   api_key: '251814973189762'
    // }
  } catch (err) {
    console.log(
      `Connection rollback -> while trying to save cover image to Cloudinary for the book: ${bookObj.bookData.isbn10} with err: ${err}`
    );
    await connection.rollback();
    return [
      0,
      `Error while trying to save cover image to Cloudinary for the book: ${bookObj.bookData.isbn10} with err: ${err}`,
    ];
  }

  // Blur shrinked version upload to covers/bloor/
  folder = "covers/blur/";
  imgUpload = await coverBlurUpload(coverUrl, folder, fileName);

  //
  // 'authors' table *****************************************************

  const authorsDataArray = bookObj.bookAuthors;
  // bookAuthors: [
  //   { authorID: 'B001ILHIVY', authorName: 'Louise Penny', authorUrl: '/Louise-Penny/e/B001ILHIVY' },
  //   { authorID: 'B000APZ9VU', authorName: 'Hillary Rodham Clinton', authorUrl: '/Hillary-Rodham-Clinton/e/B000APZ9VU }
  // ]

  // Author bio - only if single author, otherwise it is empty for multiple authors
  const authorBio = bookObj.authorBio;

  for (const authorData of authorsDataArray) {
    const authorID = authorData.authorID;
    const authorName = authorData.authorName;
    const authorUrl = authorData.authorUrl;

    let author = new Author(authorID, authorName, authorUrl, authorBio);

    // First check if we already have the author with that amzid in 'authors' table
    try {
      const [authorObj, _] = await Author.getById(connection, authorID);
      // listAuthor[0] -> if not present, empty array[], if exists, array containing the author object: [{"aid":54,"amid":"B000APGF36","author":"Nicholas Sparks",...,"toc":"2021-10-15T14:56:54.000Z","tlc":"2021-10-15T14:56:54.000Z"}]

      if (authorObj.length > 0) {
        // Author with that amid already exists in authors table, we just update the books_author table instead

        try {
          const [bookAuthorAdd, _] = await BookAuthor.insertNew(connection, newBookDbId, authorObj[0]["aid"]);

          if (bookAuthorAdd.length === 0) {
            // DB Insert new record went wrong
            console.log(
              `Connection rollback -> while inserting new bid: ${newBookDbId} and aid: ${authorObj[0]["aid"]} in the books_authors table`
            );
            await connection.rollback();
            return [
              0,
              `Connection rollback while inserting new bid: ${newBookDbId} and aid: ${authorObj[0]["aid"]} in the books_authors table`,
            ];
          }
        } catch (error) {
          console.log(
            `Connection rollback -> while inserting new bid: ${newBookDbId} and aid: ${authorObj[0]["aid"]} in the books_authors table with arror ${err}`
          );
          next();
        }

        continue;
      }
    } catch (err) {
      console.log(
        `Connection rollback -> while searching the 'authors' table for author: ${authorID} with error: ${err}`
      );
      await connection.rollback();
      return [0, `Connection rollback while searching the 'authors' table for author: ${authorID} with error: ${err}`];
    }

    try {
      // Returns array with ResultSetHeader Object: [ResultSetHeader {fieldCount: 0, affectedRows: 1, insertId: 1, info: '', serverStatus: 2, warningStatus: 0}, undefined ]
      const newAuthor = await author.addNew(connection);
      newAuthorDbId = newAuthor[0].insertId;
      console.log("newAuthorDbId:", newAuthorDbId);
    } catch (err) {
      console.log(
        `Connection rollback -> while trying to save new author to 'authors' table: ${authorID} with err: ${err}`
      );
      await connection.rollback();
      return [0, `Error while trying to save new author to 'authors' table: ${authorID} with err: ${err}`];
    }

    //
    // 'books_authors' table for each author ***********************************************

    let book_author = new BookAuthor(newBookDbId, newAuthorDbId);

    try {
      // Returns array with ResultSetHeader Object: [ResultSetHeader {fieldCount: 0, affectedRows: 1, insertId: 1, info: '', serverStatus: 2, warningStatus: 0}, undefined ]
      const newBookAuthor = await book_author.addNew(connection);
      const newBookAuthorDbId = newBookAuthor[0].insertId;
    } catch (err) {
      console.log(`Connection rollback -> while trying to save new book to 'books_authors' table with err: ${err}`);
      await connection.rollback();
      return [0, `Error while trying to save new book to 'books_authors' table with err: ${err}`];
    }

    // CLOUDINARY - Authors profile image

    const authorImg = authorData.authorImgSrc;
    folder = "authors/";
    fileName = "a_" + authorID;

    try {
      imgUpload = await authorUpload(authorImg, folder, fileName);
      console.log(`Author ${fileName} imgUpload:", ${imgUpload}`);
    } catch (err) {
      console.log(`Error trying saving author image ${fileName} to Cloudinary: ${err}`);
    }
  }

  //
  // 'reviews' table *****************************************************

  const reviewsDataArray = bookObj.reviews;
  // reviews: [
  //   {
  //     reviewRating: 5,
  //     reviewName: 'Ann Schmidt-fogarty',
  //     reviewTitle: 'Concerned About Early Reviews',
  //     reviewText: 'Seems astonishing that the bad reviews are so swift, given the fact that the book has only been out for a few hours.  Political much?  I am putting out positive vibes because I know it will be great.  How can it miss? Ignore the haters.'
  //   },
  //   ....
  //   ....
  //   {
  //     reviewRating: 5,
  //     reviewName: 'Connor Malbeuf',
  //     reviewTitle: 'Incredible novel!',
  //     reviewText: 'What a fabulous read. Highly recommend to anyone! Thanks Sec. Clinton!'
  //   }
  // ]

  for (const reviewData of reviewsDataArray) {
    const reviewRating = reviewData.reviewRating;
    const reviewName = reviewData.reviewName;
    const reviewTitle = reviewData.reviewTitle;
    const reviewText = reviewData.reviewText;

    let review = new Review(newBookDbId, reviewRating, reviewName, reviewTitle, reviewText);

    try {
      // Returns array with ResultSetHeader Object: [ResultSetHeader {fieldCount: 0, affectedRows: 1, insertId: 1, info: '', serverStatus: 2, warningStatus: 0}, undefined ]
      const newReview = await review.addNew(connection);
      newReviewDbId = newReview[0].insertId;
      // console.log("newReviewDbId:", newReviewDbId);
    } catch (err) {
      console.log(
        `Connection rollback -> while trying to save new review to 'reviews' table for the book: ${newBookDbId} with err: ${err}`
      );
      await connection.rollback();
      return [
        0,
        `Error while trying to save new review to 'reviews' table for the book: ${newBookDbId} with err: ${err}`,
      ];
    }
  }

  // If all book data succesfully added, insert a new list - book entry to the lists or readin_lists table

  //
  // 'lists' table ***********************************************
  let listObj;
  if(list === "rl"){
    listObj = new ReadingList(bookObj.bookData.isbn10, person);
  }
  else{
    listObj = new List(bookObj.bookData.isbn10, list);
  }

  try {
    // Returns array with ResultSetHeader Object: [ResultSetHeader {fieldCount: 0, affectedRows: 1, insertId: 1, info: '', serverStatus: 2, warningStatus: 0}, undefined ]
    const newListEntry = await listObj.addNew(connection);
    newListEntryDbId = newListEntry[0].insertId;
    console.log("newListEntryDbId:", newListEntryDbId);
  } catch (err) {
    console.log(
      `Connection rollback -> while trying to save new listing entry for the book: ${bookObj.bookData.isbn10} with err: ${err}`
    );
    await connection.rollback();
    return [
      0,
      `Error while trying to save new listing entry for the book: ${bookObj.bookData.isbn10} with err: ${err}`,
    ];
  }

  // If all database transactions went well, no rollbacks.. , commit all
  await connection.commit();
  connection.release();
  return [1, ">>>>>>> New book succesfully added to the database: " + bookObj.bookData.isbn10];
};

module.exports = dbAddBook;
