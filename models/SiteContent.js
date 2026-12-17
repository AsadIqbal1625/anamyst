import mongoose from "mongoose";

/* Editable page text (About, FAQ), one document per page, written from
   the admin "Site Content" screen. The shape of `data` is checked in
   lib/siteContent.js before it is saved or shown. */

const SiteContentSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
    },

    data: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
    minimize: false,
  }
);

export default mongoose.models.SiteContent ||
  mongoose.model("SiteContent", SiteContentSchema);
