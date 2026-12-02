import InnerBanner from "../common/InnerBanner";
import InnerCta from "../common/InnerCta";
import AboutSection from "./sections/AboutSection";
import CoreValuesSection from "./sections/CoreValues";
import Evolution from "./sections/Evolution";
import GroupCompanies from "./sections/GroupCompanies";
import PurposeSection from "./sections/PurposeSection";
import VideoSection from "./sections/VideoSection";
import WhyChooseUs from "./sections/WhyChooseUs";
import { GetAboutResult } from "@/app/types/about";

const Index = ({ data }: { data: GetAboutResult["about"] }) => {
  return (
    <>
      {!data.bannerSection?.isHidden && <InnerBanner data={data.bannerSection} />}
      {!data.firstSection?.isHidden && <AboutSection data={data.firstSection} />}
      {!data.secondSection?.isHidden && <VideoSection data={data.secondSection} />}
      {!data.thirdSection?.isHidden && <PurposeSection data={data.thirdSection} />}
      {!data.fourthSection?.isHidden && (
        <CoreValuesSection data={data.fourthSection} />
      )}
      {!data.fifthSection?.isHidden && <Evolution data={data.fifthSection} />}
      {!data.sixthSection?.isHidden && <GroupCompanies data={data.sixthSection} />}
      {!data.seventhSection?.isHidden && <WhyChooseUs data={data.seventhSection} />}
      {!data.eighthSection?.isHidden && <InnerCta data={data.eighthSection} />}
    </>
  );
};

export default Index;
