import InnerBanner from "../common/InnerBanner";
import InnerCta from "../common/InnerCta";
import SectionHeader from "../common/SectionHeader";
import Overview from "./sections/Overview";
import WhatWeDo from "./sections/WhatWeDo";
import SectorWeServe from "./sections/SectorWeServe";
import Strengths from "./sections/Strengths";
import InnerCtaSecondary from "../common/InnerCtaSecondary";
import { DivisionDetailProps } from "@/app/types/division";

const Index = ({ data }: DivisionDetailProps) => {
  return (
    <>
      {!data.bannerSection?.isHidden && <InnerBanner data={data.bannerSection} />}
      {!data.firstSection?.isHidden && (
        <SectionHeader
          labelTitle={data.firstSection.sectionLabel}
          sectionTitle={data.firstSection.title}
          sectionDescription={data.firstSection.description}
          titleClassName="max-w-[35ch]"
          descriptionClassName="max-w-[65ch] 3xl:max-w-[995px] !text-description"
        />
      )}
      {!data.secondSection?.isHidden && <Overview data={data.secondSection} />}
      {!data.thirdSection?.isHidden && <WhatWeDo data={data.thirdSection} />}
      {!data.fourthSection?.isHidden && <SectorWeServe data={data.fourthSection} />}
      {!data.fifthSection?.isHidden && <Strengths data={data.fifthSection} />}
      {!data.sixthSection?.isHidden && (
        <div className="container pb-[60px] md:pb-120 3xl:pb-150">
          <InnerCtaSecondary
            title={data.sixthSection.title}
            btnText={data.sixthSection.button.text}
            btnLink={data.sixthSection.button.link}
            maxTitleWidth="max-w-[28ch]"
          />
        </div>
      )}
      {!data.seventhSection?.isHidden && <InnerCta data={data.seventhSection} />}
    </>
  );
};

export default Index;
