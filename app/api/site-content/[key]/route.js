import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { connectDB } from "../../../../lib/mongodb";
import SiteContent from "../../../../models/SiteContent";
import { isAdminRequest } from "../../../../lib/adminAuth";
import {
  CLEANERS,
  CONTENT_PAGES,
  DEFAULTS,
  getSiteContent,
} from "../../../../lib/siteContent";

/* ADMIN ONLY (also gated by proxy.js): read and save the editable text
   of the About and FAQ pages. */

async function guard(req, params) {

  if (!(await isAdminRequest(req))) {
    return {
      response: NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      ),
    };
  }

  const { key } = await params;

  if (!CONTENT_PAGES[key]) {
    return {
      response: NextResponse.json(
        { success: false, error: "Unknown page" },
        { status: 404 }
      ),
    };
  }

  return { key };

}

export async function GET(req, { params }) {

  const { key, response } = await guard(req, params);
  if (response) return response;

  const content = await getSiteContent(key);

  return NextResponse.json({
    success: true,
    content,
    defaults: DEFAULTS[key],
  });

}

export async function PUT(req, { params }) {

  const { key, response } = await guard(req, params);
  if (response) return response;

  try {

    const body = await req.json();

    const content = CLEANERS[key](body?.content);

    await connectDB();

    await SiteContent.updateOne(
      { key },
      { $set: { data: content } },
      { upsert: true }
    );

    /* show the new text on the next visit instead of up to an hour later */
    revalidatePath(CONTENT_PAGES[key]);

    return NextResponse.json({ success: true, content });

  } catch (error) {

    console.error("site-content save error:", error);

    return NextResponse.json({
      success: false,
      error: "Could not save. Please try again.",
    });

  }

}
