const Listing = require("../models/listing");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

module.exports.index = async (req, res) => {
    const allListing = await Listing.find({});
    res.render("listings/index.ejs", { allListing });
};

module.exports.renderForm = (req, res) => {
    res.render("listings/new.ejs");
}



module.exports.showListing = async (req, res) => {
    
    let { id } = req.params;
    const listing = await Listing.findById(id).populate({ path: "reviews", populate: { path: "author" } }).populate("owner");
    if (!listing) {
        req.flash("error", "The listing do not exist");
        res.redirect("/listings");
    }
    else {
        res.render("listings/show.ejs", { listing });
    }
};


module.exports.createListing = async (req, res, next) => {
    const response = await geocodingClient.forwardGeocode({
        query: req.body.location,
        limit: 2
    })
        .send();

    console.log(response.body.features[0].geometry);

    let url = req.file.path;
    let filename = req.file.filename;
    let { title, description, price, image, country, location } = req.body;
    let addList = new Listing({
        title: title,
        description: description,
        image: image,
        price: price,
        country: country,
        location: location
    });
    addList.owner = req.user._id;
    addList.image = { url, filename };
    addList.geometry.location=response.body.features[0].geometry;
    await addList.save();
    req.flash("success", "New listing created!");
    res.redirect("/listings");
};


module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "The listing do not exist");
        return res.redirect("/listings");
    }
    let originalImageUrl = listing.image.url;
    if (originalImageUrl) {
        originalImageUrl = originalImageUrl.replace("/upload", "/upload/h_300,w_250,c_fill");
    }
    res.render("listings/edit.ejs", { listing, originalImageUrl });

};


module.exports.updateListing = async (req, res) => {
    let { title, description, price, image, country, location } = req.body;
    let { id } = req.params;
    let updateList = await Listing.findByIdAndUpdate(id, {
        title: title,
        description: description,
        image: image,
        price: price,
        country: country,
        location: location
    }, {
        runValidators: true,
    });
    if (typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        updateList.image = { url, filename };
        updateList.save();
    }
    req.flash("success", "Listing updated!");
    res.redirect(`/listings/${id}`);

};

module.exports.deleteListing = async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing deleted");
    res.redirect("/listings");
};