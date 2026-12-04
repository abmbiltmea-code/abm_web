import connectDB from "@/lib/mongodb";
import TagModel from "@/app/models/Tags";
import { unstable_cache } from "next/cache";

export interface TrackingTags {
  headerScript: string;
  bodyScript: string;
}

/** Site-wide tracking snippets from Admin → Settings. */
export const getTags = unstable_cache(
  async (): Promise<TrackingTags> => {
    await connectDB();
    const tag = (await TagModel.findOne({}).lean()) as Partial<TrackingTags> | null;
    return {
      headerScript: tag?.headerScript?.trim() ?? "",
      bodyScript: tag?.bodyScript?.trim() ?? "",
    };
  },
  ["Tags"],
  { tags: ["Tags"] },
);
