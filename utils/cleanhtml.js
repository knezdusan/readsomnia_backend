const cleanHtml = (html, tagsToLeaveArray) => {
  let htmlClean = "";
  let searchRegExp = "";
  let replaceWith = "";

  // Replace special quotes
  searchRegExp = /“|”/g;
  replaceWith = '"';
  htmlClean = html.replace(searchRegExp, replaceWith);

  // Replace special hifens
  searchRegExp = /—/g;
  replaceWith = "-";
  htmlClean = htmlClean.replace(searchRegExp, replaceWith);

  // Replace special apostroph
  searchRegExp = /’/g;
  replaceWith = "'";
  htmlClean = htmlClean.replace(searchRegExp, replaceWith);

  // Replace special bulleten
  // searchRegExp = /•/g;
  // replaceWith = "&bull;";
  // htmlClean = htmlClean.replace(searchRegExp, replaceWith);

  // Replace <\p> with <br><br>
  searchRegExp = /<\/p>/g;
  replaceWith = "<br><br>";
  htmlClean = htmlClean.replace(searchRegExp, replaceWith);

  // Replace <p> with empty string
  searchRegExp = /<p>/g;
  replaceWith = "";
  htmlClean = htmlClean.replace(searchRegExp, replaceWith);

  // Replace space html entity char
  searchRegExp = /&nbsp;/g;
  replaceWith = " ";
  htmlClean = htmlClean.replace(searchRegExp, replaceWith);

  if (tagsToLeaveArray === undefined) {
    tagsToLeaveArray = ["p", "b", "strong", "i", "em", "br"];
  }

  let tagsToLeave = "";
  tagsToLeaveArray.forEach((tag) => {
    tagsToLeave += `(?!${tag})`;
  });

  let re = `<\\/?${tagsToLeave}\\w*\\b[^>]*>`;
  re = new RegExp(re, "gi");
  htmlClean = htmlClean.replace(re, "");

  return htmlClean;
};

module.exports = cleanHtml;
