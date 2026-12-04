import InnerBanner from "../common/InnerBanner";
import GalleryShowcase from "./sections/GalleryShowcase";
import { GetGalleryResult } from "@/app/types/gallery";

const Index = ({ data }: { data: GetGalleryResult }) => {
  return (
    <>
      {!data.gallery.bannerSection?.isHidden && (
        <InnerBanner data={data.gallery.bannerSection} />
      )}
      {!data.gallery.firstSection?.isHidden && <GalleryShowcase data={data} />}
    </>
  );
};

export default Index;
