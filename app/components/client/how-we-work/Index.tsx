import InnerBanner from "../common/InnerBanner";
import InnerCta from "../common/InnerCta";
import SectionHeader from "../common/SectionHeader";
import Process from "./sections/Process";
import Methodology from "./sections/Methodology";
import SafetySection from "./sections/SafetySecton";
import SustainablePractices from "./sections/SustainablePractices";
import OurCommitment from "./sections/OurCommitment";
import { GetHowWeWorkResult } from "@/app/types/how-we-work";

const Index = ({ data }: { data: GetHowWeWorkResult["howWeWork"] }) => {
  return (
    <>
      {!data.bannerSection?.isHidden && <InnerBanner data={data.bannerSection} />}
      {!data.firstSection?.isHidden && (
        <SectionHeader
          labelTitle={data.firstSection.sectionLabel}
          sectionTitle={data.firstSection.title}
          sectionDescription={data.firstSection.description}
          titleClassName="max-w-[25ch]"
          descriptionClassName="max-w-[65ch] 3xl:max-w-[80ch]"
        />
      )}
      {!data.secondSection?.isHidden && <Process data={data.secondSection} />}
      {!data.thirdSection?.isHidden && <Methodology data={data.thirdSection} />}
      {!data.fourthSection?.isHidden && <SafetySection data={data.fourthSection} />}
      {!data.fifthSection?.isHidden && (
        <SustainablePractices data={data.fifthSection} />
      )}
      {!data.sixthSection?.isHidden && <OurCommitment data={data.sixthSection} />}
      {!data.seventhSection?.isHidden && <InnerCta data={data.seventhSection} />}
    </>
  );
};

export default Index;
