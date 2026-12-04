import InnerBanner from "../common/InnerBanner";
import InnerCta from "../common/InnerCta";
import SectionHeader from "../common/SectionHeader";
import CertificateGrid from "./sections/CertificateGrid";
import Standards from "./sections/Standards";
import { GetCertificationsResult } from "@/app/types/certifications";

const Index = ({
  data,
}: {
  data: GetCertificationsResult["certifications"];
}) => {
  return (
    <>
      {!data.bannerSection?.isHidden && <InnerBanner data={data.bannerSection} />}
      {!data.firstSection?.isHidden && (
        <SectionHeader
          labelTitle={data.firstSection.sectionLabel}
          sectionTitle={data.firstSection.title}
          sectionDescription={data.firstSection.description}
          titleClassName="max-w-[30ch]"
          descriptionClassName="max-w-[75ch] 3xl:max-w-[100ch]"
          className="pt-[29px] md:pt-70 3xl:pt-[73px] pb-[30px] md:pb-120 3xl:pb-150"
        />
      )}
      {!data.secondSection?.isHidden && (
        <CertificateGrid data={data.secondSection} />
      )}
      {/* Standards renders thirdSection + fourthSection and handles each one's isHidden */}
      <Standards standards={data.thirdSection} ctaData2={data.fourthSection} />
      {!data.fifthSection?.isHidden && <InnerCta data={data.fifthSection} />}
    </>
  );
};

export default Index;
