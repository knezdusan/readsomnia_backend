// Page notes > Scrp Report
const db = require("../utils/db");

const List = require("../models/scrp/List.js");
const ReadingList = require("../models/scrp/ReadingList.js");
const UnscrpView = require("../models/scrp/UnscrpView.js");
const BookAuthor = require("../models/scrp/BookAuthor.js");

const proxyscrp = require("../modules/scrp/proxyscrp");
const amazonscrp = require("../modules/scrp/amazonscrp");
const db_addunscrp = require("../utils/db_addunscrp");
const db_addbook = require("../utils/db_addbook");
const { listsObj, objPretty, randomArrayItem } = require("../utils/helpers");
const { rawListeners } = require("../utils/db");

let scrpReportArray = []; // List Scrp summary report -> to be logged out and send by email
let allListBooksArray = []; // Holds all isbns for all list urls
let unscrpOldArray = []; // All list books that was already parsed multiple times (>3) unsuccessfully
let unscrpNewArray = []; // New unscrp books (added to the 'unscrp' table)
let listUpdatedArray = []; // Books that already existed in list table for the paritcular List (eg NYT) -> just updated TLC
let listNewArray = []; // Books that already existed in list but not for the particular list (eg NYT) -> insert new 'lists' record
let bookNewArray = []; // Books that were succesfully pareced and added for the particular list (eg NYT) -> insert new 'books' record

let randomProxy;
let dbAddUnscrp;
const listLimit = 50; // Limit the number of items scrp from each list url



const processList = async (req, res, next) => {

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

  // Get the list name -> like 'nyt', 'pw', 'ban', 'gdr' etc. ---> or if VIP reading list -> 'rl_barack-obama'
  let list = req.params.list;

    // Check if we have a reading list instead of regular list (eg rl_barack-obama)
    let rList = "";
    let person = "";

    const rlArray = list.split("rl_");
    if(rlArray.length === 2){
      rList = list;
      list = "rl";
      person = rlArray[1]; // like 'barack-obama'
    }


  // Check if the list is in listsObj (got from helpers)
  if (!listsObj.hasOwnProperty(list.toUpperCase())) {
    return res.status(404).send("<h3>404 | Page not found.</h3>");
  }

  // Get the  array of List pages to be parsed and the parser function that returns all ISBN10s -> bookIsbnArray
  const { listUrlArray, listscrp } = require(`../modules/scrp/lists/${list}scrp`);


  scrpReportArray.push(
    `<h3>Scrp Report for ${list} list (${listUrlArray.length} urls; ${listLimit} isbns limit per url)</h3>`
  );

  for (let listUrl of listUrlArray) {
    console.log(" ");
    console.log("---> Start Processing List Page: " + listUrl);
    let urlScrpRes = [];
    let listIsbnArray = []; // List page ISBNs

    // For each url get the list of isbn-10s
    try {
      randomProxy = randomArrayItem(proxyArray);
      console.log("randomProxy:", randomProxy);
      console.log("listUrl:", listUrl);

      urlScrpRes = await listscrp(listUrl, randomProxy);
    } catch (err) {
      console.log(`Error while calling listscrp funcion for page ${listUrl} with error ${err}`);
      scrpReportArray.push(`Error while calling listscrp funcion for page ${listUrl} with error ${err}`);
      continue;
    }

    // If axios couldn't fetch the page:
    if (urlScrpRes[0] === 0) {
      scrpReportArray.push(urlScrpRes[1]);
      continue;
    }

    listIsbnArray = urlScrpRes[1]; // Asrray of isbn-10s from the page

    if (listIsbnArray.length === 0) {
      scrpReportArray.push("The array of isbn-10s is empty for the page " + listUrl);
      continue;
    }

    allListBooksArray = [...allListBooksArray, ...listIsbnArray];

    // ******************************************************* DATABASE **************************************************

    // Parse each book isbn10 id from the listIsbnArray
    let counter = 0;
    for (let listIsbn of listIsbnArray) {
      if (counter < listLimit) {
        //
        // 1. ********** 'unscrp' table first - if bid more then 3 times there, omit further processing (continue) for the book
        try {
          const [unscrpBook, _] = await UnscrpView.getUnscrpBook(db, listIsbn);

          // unscrpBook[0] -> if exists, array containing the unscrp object: [{"list":"NYT","bid":"0735211299","count(bui)":4}]
          if (unscrpBook.length > 0) {
            console.log(`Book ${listIsbn} exists in 'unscrp' table. Omitting this entry`);
            unscrpOldArray.push(listIsbn);
            continue;
          }
        } catch (error) {
          console.log("Error while searching the 'unscrp' table for book " + listIsbn + " : " + error);
          scrpReportArray.push("Error while searching the 'unscrp' table for book " + listIsbn + " : " + error);
          continue;
        }

        // 2. *********** If (reading) list book already exists in 'lists' (or 'reading_list) table (true -> if exists for the current list  just update TLC, if not, check the 'books' table and add record there, then insert new 'list' entry)

        if(list.substr(0,2) === "rl"){

          try {
            // check if book exists for the particular person
            const [listBookList, _] = await ReadingList.getListBookList(db, listIsbn, person);

            if (listBookList.length > 0) {
              // isbn10 already exists in 'reading_lists' table for the current person -> skip this entry
              continue;
            }

          } catch (error) {
            console.log("Error while searching the 'reading_lists' table for book " + listIsbn + "with error: " + error);
            scrpReportArray.push("Error while searching the 'reading_lists' table for book " + listIsbn + "with error: "+ error);
            continue;
          }
        }
        else{

          try {
            const [listBook, _] = await List.getListBook(db, listIsbn);

            // listBook[0] -> if not present, empty array[], if exists, array containing the book object: [{"lid":1,"bid":"0735211299","list":"NYT","toc":"2021-10-15T14:56:54.000Z","tlc":"2021-10-15T14:56:54.000Z"}]
            if (listBook.length > 0) {
              // book isbn exists in 'lists' table
              // check if book exists for the particular list
              const [listBookList, _] = await List.getListBookList(db, listIsbn, list);
              if (listBookList.length > 0) {
                // isbn exist for the current list, eg NYT -> update tlc
                try {
                  const [listBookTlc, _] = await List.updateListBookTlc(db, list, listIsbn);
                  listUpdatedArray.push(listIsbn);

                  if (listBookTlc.length === 0) {
                    // DB Update went wrong
                    console.log(`ERROR updating 'tlc' field in 'lists' table for list: ${list}, book: ${listIsbn}`);
                    scrpReportArray.push(
                      `ERROR updating 'tlc' field in 'lists' table for list: ${list}, book: ${listIsbn}`
                    );
                  }
                } catch (error) {
                  console.log("Error while updating 'lists' table TLC field for the book: " + listIsbn);
                  scrpReportArray.push("Error while updating 'lists' table TLC field for the book: " + listIsbn);
                  next();
                }
              } else {
                // isbn exists in 'lists' table but not for the current list, eg NYT -> insert new record
                try {
                  const [listBookAdd, _] = await List.insertListBook(db, list, listIsbn);
                  listNewArray.push(listIsbn);

                  if (listBookAdd.length === 0) {
                    // DB Insert new record went wrong
                    console.log(`ERROR inserting new record in 'lists' table for list: ${list}, book: ${listIsbn}`);
                    scrpReportArray.push(
                      `ERROR inserting new record in 'lists' table for list: ${list}, book: ${listIsbn}`
                    );
                  }
                } catch (error) {
                  console.log(
                    `Error while inserting new book ${listIsbn} to 'lists' table with error: ${list} - ${listIsbn}`
                  );
                  scrpReportArray.push(
                    `Error while inserting new book ${listIsbn} to 'lists' table with error: ${error}`
                  );
                  next();
                }
              }
              continue;
            }
          } catch (error) {
            console.log("Error while searching the 'lists' table for book " + listIsbn);
            scrpReportArray.push("Error while searching the 'lists' table for book " + listIsbn);
            continue;
          }

        }


        // 3. *********** AMAZON
        // No book in 'lists' table -> Parse the AM book page for book data:
        // If successful: save to 'books', 'authors', 'books_authors', 'reviews' tables, then to 'lists' table
        // If issue: save to 'unscrp' table.
        counter++;

        // listIsbn = "0063048930";

        randomProxy = randomArrayItem(proxyArray);

        let amzRes = await amazonscrp(listIsbn, randomProxy);

        // Critical errors, -1: most probably amz scrp ban - srcipt interuption 0: regular scrp error
        if (amzRes[0] === -1 || amzRes[0] === 0) {
          console.log(amzRes[1]);
          scrpReportArray.push(amzRes[1]);

          // Insert isbn and list name to 'unscrp' table for the book
          try {
            dbAddUnscrp = await db_addunscrp(db, list, listIsbn, amzRes[1]);
            unscrpNewArray.push(listIsbn);

            if (dbAddUnscrp.length === 0) {
              // DB Update went wrong
              console.log(
                `ERROR inserting new book to 'unscrp' table for list: ${list}, book: ${listIsbn} with error: ${dbAddUnscrp[1]}`
              );
              scrpReportArray.push(`ERROR inserting new book to 'unscrp' table for list: ${list}, book: ${listIsbn}`);
            }
          } catch (error) {
            console.log("Error while inserting new book to 'unscrp' table: " + error);
            scrpReportArray.push("Error while inserting new book to 'unscrp' table: " + listIsbn);
          }

          continue;
        }

        // Amz Scrp Success -> DATABASE save (books, authors, books_authors, reviews, lists tables)

        const amzBookObj = amzRes[1];

        const bAuthor = amzBookObj.bookAuthors[0].authorName;
        const bTitle = amzBookObj.bookData.title;

        // If there is already a book with the same author and title, just add it to unscrp table
        try {
          const [authorTitle, _] = await BookAuthor.getAuthorTitle(db, bAuthor, bTitle);

          // authorTitle[0] -> if exists, array containing the data object: [{"author":"Adam Silvera","title":"abc",...}]
          if (authorTitle.length > 0) {
            console.log(`Book ${listIsbn} exists for the same author ${bAuthor} and title ${bTitle}`);

            // Put book to unscrp table
            try {
              dbAddUnscrp = await db_addunscrp(
                db,
                list,
                listIsbn,
                `Book with the same author ${bAuthor} and title ${bTitle} already in database`
              );
              unscrpNewArray.push(listIsbn);

              if (dbAddUnscrp.length === 0) {
                // DB Update went wrong
                console.log(
                  `ERROR inserting new book to 'unscrp' table for list: ${list}, book: ${listIsbn} with error: ${dbAddUnscrp[1]}`
                );
                scrpReportArray.push(`ERROR inserting new book to 'unscrp' table for list: ${list}, book: ${listIsbn}`);
              }
            } catch (error) {
              console.log("Error while inserting new book to 'unscrp' table: " + error);
              scrpReportArray.push("Error while inserting new book to 'unscrp' table: " + listIsbn);
            }

            unscrpOldArray.push(listIsbn);
            continue;
          }
        } catch (error) {
          console.log("Error while searching the 'unscrp' table for book " + listIsbn + " > " + error);
          scrpReportArray.push("Error while searching the 'unscrp' table for book " + listIsbn + " > " + error);
          next();
          continue;
        }


        // ********************* ADD NEW BOOK TO HE DATABASE tables ************************************
        // Returns array [0, errormsg] or [1, _] If all book data succesfully inserted in the tables
        if(list === "rl"){list = rList;} // in case we have a reading instead of regular list.
        const dbAddBookRes = await db_addbook(db, list, amzBookObj);

        if (dbAddBookRes[0] === 0) {
          scrpReportArray.push("Error while inserting new book to referring tables: " + listIsbn);

          // Insert isbn and list name to 'unscrp' table for the book
          try {
            dbAddUnscrp = await db_addunscrp(
              db,
              list,
              listIsbn,
              `Error while inserting new book to referring tables: ${listIsbn}`
            );
            unscrpNewArray.push(listIsbn);

            if (dbAddUnscrp.length === 0) {
              // DB Update went wrong
              console.log(
                `ERROR inserting new book to 'unscrp' table for list: ${list}, book: ${listIsbn} with error: ${dbAddUnscrp[1]}`
              );
              scrpReportArray.push(`ERROR inserting new book to 'unscrp' table for list: ${list}, book: ${listIsbn}`);
            }
          } catch (error) {
            console.log("Error while inserting new book to 'unscrp' table: " + error);
            scrpReportArray.push("Error while inserting new book to 'unscrp' table: " + listIsbn);
            next();
          }

          continue;
        }
        listNewArray.push(listIsbn);

        console.log(dbAddBookRes[1]);

        continue;
      }
    }
  }

  scrpReportArray.push(`<h4>${allListBooksArray.length} books/isbns processed:</h4><p>${allListBooksArray}</p>`);
  scrpReportArray.push(
    `<h4>${unscrpOldArray.length} existing unscrapable books/isbns in 'unscrp' table (ommited):</h4><p>${unscrpOldArray}</p>`
  );
  scrpReportArray.push(
    `<h4>${unscrpNewArray.length} new unscrapable books/isbns added to 'unscrp' table (ommited):</h4><p>${unscrpNewArray}</p>`
  );
  scrpReportArray.push(
    `<h4>${listUpdatedArray.length} existing books/isbns in 'lists' table for list ${list} (TLC updated):</h4><p>${listUpdatedArray}</p>`
  );
  scrpReportArray.push(
    `<h4>${listNewArray.length} new books/isbns in 'lists' table for list ${list} (new record added):</h4><p>${listNewArray}</p>`
  );
  scrpReportArray.push(
    `<h4>${bookNewArray.length} new books/isbns added to the 'books', 'authors', 'reviews' table for list ${list} (new record added):</h4><p>${bookNewArray}</p>`
  );

  return res.status(200).send(objPretty(scrpReportArray));
};

module.exports = processList;
