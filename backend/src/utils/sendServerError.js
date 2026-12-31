// Used in every catch block.
// We print the real error for us, but we don't show it to the user,
// because it can reveal table names and other private details.
const sendServerError = (res, error) => {
    console.log(error);

    return res.status(500).json({
        success: false,
        message: "Something went wrong"
    });
};

module.exports = sendServerError;
