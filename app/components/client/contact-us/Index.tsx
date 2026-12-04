import InnerBanner from "../common/InnerBanner";
import { bannerData } from "./data";
import LetsConnect from "./sections/LetsConnect";
import Map from "./sections/Map";
import StartProjectSection from "./sections/StartProject";
import { GetContactResult } from "@/app/types/contact";

const Index = ({ data }: { data: GetContactResult["contact"] }) => {
  return (
    <>
      {!data.bannerSection?.isHidden && <InnerBanner data={data.bannerSection} />}
      {!data.firstSection?.isHidden && (
        <LetsConnect data={data.firstSection} address={data.thirdSection.map} />
      )}
      {!data.secondSection?.isHidden && (
        <StartProjectSection data={data.secondSection} />
      )}
      {!data.thirdSection?.isHidden && <Map data={data.thirdSection} />}
    </>
  );
};

export default Index;
