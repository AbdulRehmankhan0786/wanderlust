const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");

const listingSchema = new Schema({
  title: {
    type: String,
    required: true,
  },

  description: {
    type: String,
  },

  image: {
    filename: {
      type: String,
      default: "",
    },
    url: {
      type: String,
      default: "",
    },
  },

  price: {
    type: Number,
    required: true,
  },

  location: {
    type: String,
  },

  country: {
    type: String,
  },

  // 🔹 REVIEWS
  reviews: [
    {
      type: Schema.Types.ObjectId,
      ref: "Review",
    },
  ],

  // 🔹 OWNER
  owner: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },

  // 🔹 GEOMETRY (SAFE + OPTIONAL)
  geometry: {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point",
    },
    coordinates: {
      type: [Number],
      default: [0, 0],
    },
  },

  // 🔹 CATEGORY (ARRAY SUPPORT)
  category: {
    type: [String],
    default: [],
  },
});

// 🔥 DELETE REVIEWS WHEN LISTING IS DELETED
listingSchema.post("findOneAndDelete", async (listing) => {
  if (listing) {
    await Review.deleteMany({ _id: { $in: listing.reviews } });
  }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;
