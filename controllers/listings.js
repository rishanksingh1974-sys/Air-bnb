const Listing=require("../models/listing");

module.exports.index=async (req, res) => {
    const allListing = await Listing.find({});
    res.render("listings/index.ejs", { allListing });
};

module.exports.renderForm=(req, res) => {
    res.render("listings/new.ejs");
}



module.exports.showListing=async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id).populate({path:"reviews", populate:{ path:"author"}}).populate("owner");
    if (!listing) {
        req.flash("error", "The listing do not exist");
        res.redirect("/listings");
    }
    else {
        res.render("listings/show.ejs", { listing });
    }
};


module.exports.createListing=async (req, res, next) => {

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
    await addList.save();
    req.flash("success", "New listing created!");
    res.redirect("/listings");
};


module.exports.renderEditForm=async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "The listing do not exist");
        res.redirect("/listings");
    }
    else {
        res.render("listings/edit.ejs", { listing });
    }
};


module.exports.updateListing=async (req, res) => {

    let { title, description, price, image, country, location } = req.body;
    let { id } = req.params;
           await Listing.findByIdAndUpdate(id, {
            title: title,
            description: description,
            image: image,
            price: price,
            country: country,
            location: location
        }, {
            runValidators: true,
        });
        req.flash("success", "Listing updated!");
        res.redirect(`/listings/${id}`);
    
};

module.exports.deleteListing=async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing deleted");
    res.redirect("/listings");
};