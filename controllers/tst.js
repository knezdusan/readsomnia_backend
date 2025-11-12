


const processTst = async (req, res, next) => {
  const clientIP = req.ip; //like 77.243.27.204
  console.log("ip: " + clientIP);

  // if (clientIP !== "159.65.188.196") {
  //   return res.status(404).send("<h3>HTTP 404 Not Found</h3>");
  // }


    // const ht = `
    //     <section class="scrp-box">
    //         <div>Parting the Waters - <span>0333497007</span></div>
    //         <div>Moral Man and Immoral Society - <span>125889369X</span></div>
    //     </section>
    // `;

    return res
    .status(200)
    .send(ht);


  //return res.status(404).send("<h3>404 | Page not found.</h3>");
};

module.exports = processTst;
