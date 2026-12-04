import InnerBanner from "../common/InnerBanner";
import InnerCta from "../common/InnerCta";
import SectionHeader from "../common/SectionHeader";
import ProjectSectors from "./sections/ProjectSectors";
import WhyChooseAbm from "./sections/WhyChooseAbm";
import { GetSectorResult } from "@/app/types/sector";

const Index = ({ data }: { data: GetSectorResult }) => {
  return (
    <>
      {!data.sector.bannerSection?.isHidden && (
        <InnerBanner data={data.sector.bannerSection} />
      )}
      {!data.sector.firstSection?.isHidden && (
        <SectionHeader
          labelTitle={data.sector.firstSection.sectionLabel}
          sectionTitle={data.sector.firstSection.title}
          sectionDescription={data.sector.firstSection.description}
          titleClassName="max-w-[25ch]"
          descriptionClassName="max-w-[65ch] 3xl:max-w-[78ch]"
        />
      )}
      {!data.sector.secondSection?.isHidden && (
        <ProjectSectors data={data.sector.secondSection} />
      )}
      {/* WhyChooseAbm renders thirdSection + fourthSection and handles each one's isHidden */}
      <WhyChooseAbm data={data.sector.thirdSection} cta={data.sector.fourthSection} />
      {!data.sector.fifthSection?.isHidden && (
        <InnerCta data={data.sector.fifthSection} />
      )}
    </>
  );
};

export default Index;
