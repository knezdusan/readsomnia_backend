var fs = require("fs");

const saveHtml = async (html, fileName) => {
  console.log("------------> Html characters: " + html.length + ", filename: " + fileName);
  // fs.writeFile(fileName, html, function (err) {
  //   if (err) throw err;
  //   console.log("Saved!");
  // });

  try {
    const fileSave = fs.writeFileSync(fileName, html);
  } catch (err) {
    console.error("Error wile saving file: " + err);
  }
};

module.exports = saveHtml;
