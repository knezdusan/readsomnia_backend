// DB Insert book -> isbn and list name to 'unscrp' table
const Unscrp = require("../models/scrp/Unscrp");

const dbAddUnscrp = async (db, list, isbn10, comment) => {

  if(list.length > 5){
    return [1, ">>>>>>>>>>> New book not added to the unscrp table as the list name is too long: " + list];
  }

  try {
    const [insertUnscrpBook, _] = await Unscrp.insertUnscrpBook(db, list, isbn10, comment);

    if (insertUnscrpBook.length === 0) {
      // DB Update went wrong
      console.log(`ERROR inserting new book to 'unscrp' table for list: ${list}, book: ${isbn10}`);
      return [0, `ERROR inserting new book to 'unscrp' table for list: ${list}, book: ${isbn10}`];
    }
  } catch (err) {
    console.log(`Error while inserting new book to 'unscrp' table: ${isbn10} with err: ${err}`);
    return [0, `Error while inserting new book to 'unscrp' table: ${isbn10}`];
  }

  return [1, ">>>>>>>>>>> New book succesfully added to the unscrp table: " + isbn10];
};

module.exports = dbAddUnscrp;
