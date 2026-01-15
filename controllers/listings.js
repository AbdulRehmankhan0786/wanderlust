const Listing = require("../models/listing");

// ================= INDEX =================
module.exports.index = async (req, res) => {
  let allListings = await Listing.find({});
  res.render("listings/index.ejs", { allListings });
};

// ================= NEW FORM =================
module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs");
};

// ================= SHOW LISTING =================
module.exports.showListing = async (req, res) => {
  let { id } = req.params;

  let listing = await Listing.findById(id)
    .populate({ path: "reviews", populate: { path: "author" } })
    .populate("owner");

  if (!listing) {
    req.flash("error", "Listing does not exist!");
    return res.redirect("/listings");
  }

  res.render("listings/show.ejs", { listing });
};

// ================= CREATE LISTING =================
module.exports.createListing = async (req, res) => {
  let url = req.file.path;
  let filename = req.file.filename;

  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  newListing.image = { url, filename };

  // ✅ Dummy Geo Location (Delhi)
  newListing.geometry = {
    type: "Point",
    coordinates: [77.209, 28.6139],
  };

  await newListing.save();
  req.flash("success", "New listing created!");
  res.redirect("/listings");
};

// ================= EDIT FORM =================
module.exports.renderEditForm = async (req, res) => {
  let { id } = req.params;
  let listing = await Listing.findById(id);

  if (!listing) {
    req.flash("error", "Listing not found!");
    return res.redirect("/listings");
  }

  let imageUrl = listing.image.url.replace("/upload", "/upload/w_250,h_160");

  res.render("listings/edit.ejs", { listing, imageUrl });
};

// ================= UPDATE LISTING =================
module.exports.updateListing = async (req, res) => {
  let { id } = req.params;

  let updatedListing = await Listing.findByIdAndUpdate(id, {
    ...req.body.listing,
  });

  if (req.file) {
    let url = req.file.path;
    let filename = req.file.filename;
    updatedListing.image = { url, filename };
    await updatedListing.save();
  }

  req.flash("success", "Listing updated!");
  res.redirect(`/listings/${id}`);
};

// ================= DELETE LISTING =================
module.exports.destroyListing = async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndDelete(id);
  req.flash("success", "Listing deleted!");
  res.redirect("/listings");
};

// ================= FILTER =================
module.exports.filter = async (req, res) => {
  let { id } = req.params;

  let allListings = await Listing.find({
    category: { $all: [id] },
  });

  if (allListings.length === 0) {
    req.flash("error", "No listings found!");
    return res.redirect("/listings");
  }

  res.render("listings/index.ejs", { allListings });
};

// ================= SEARCH =================
module.exports.search = async (req, res) => {
  let input = req.query.q;

  if (!input || input.trim() === "") {
    req.flash("error", "Please enter a search query!");
    return res.redirect("/listings");
  }

  input = input.trim();

  let allListings = await Listing.find({
    $or: [
      { title: { $regex: input, $options: "i" } },
      { location: { $regex: input, $options: "i" } },
      { country: { $regex: input, $options: "i" } },
      { category: { $regex: input, $options: "i" } },
    ],
  });

  if (allListings.length === 0) {
    req.flash("error", "No listings found!");
    return res.redirect("/listings");
  }

  res.render("listings/index.ejs", { allListings });
};

// ================= RESERVE =================
module.exports.reserveListing = async (req, res) => {
  req.flash("success", "Reservation details sent to your email!");
  res.redirect(`/listings/${req.params.id}`);
};
