// **************************** Cloudinary Image Upload *************************************
const cloudinary = require("cloudinary").v2; // includes .v2 so that we don't need to add .v2 with each API request

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const coverUpload = async (coverUrl, folder, fileName) => {
  const iu = await cloudinary.uploader.upload(
    coverUrl,
    { folder: folder, public_id: fileName, width: 300, height: 450, crop: "fill", quality: "auto:best" },
    function (error, result) {
      if (error) {
        console.log("Book cover upload error: ", error, result);
      }

      return result;
    }
  );

  return iu;
};

const coverBlurUpload = async (coverUrl, folder, fileName) => {
  const iu = await cloudinary.uploader.upload(
    coverUrl,
    { folder: folder, public_id: fileName, width: 150, height: 225, effect: "blur:500" },
    function (error, result) {
      if (error) {
        console.log("Book cover bloor upload error: ", result, error);
      }
      return result;
    }
  );

  return iu;
};

const authorUpload = async (authorUrl, folder, fileName) => {
  const iu = await cloudinary.uploader.upload(
    authorUrl,
    { folder: folder, public_id: fileName, width: 250, height: 250, gravity: "faces", crop: "thumb" },
    function (error, result) {
      if (error) {
        console.log("Author image upload error: ", result, error);
      }
      return result;
    }
  );

  return iu;
};

module.exports = {
  coverUpload,
  coverBlurUpload,
  authorUpload,
};
