import InnerBanner from "../common/InnerBanner";
import InnerCta from "../common/InnerCta";
import ChairmanMessage from "./sections/ChairmanMessage";
import Team from "./sections/Team";
import TeamHeader from "./sections/TeamHeader";
import { GetTeamResult } from "@/app/types/team";

const Index = ({ data }: { data: GetTeamResult["team"] }) => {
  return (
    <>
      {!data.bannerSection?.isHidden && <InnerBanner data={data.bannerSection} />}
      {!data.firstSection?.isHidden && <TeamHeader data={data.firstSection} />}
      {!data.secondSection?.isHidden && (
        <ChairmanMessage data={data.secondSection} />
      )}
      {!data.thirdSection?.isHidden && <Team data={data.thirdSection} />}
      {data.fifthSection && !data.fifthSection.isHidden && (
        <Team data={data.fifthSection} border={true} />
      )}
      {!data.fourthSection?.isHidden && <InnerCta data={data.fourthSection} />}
    </>
  );
};

export default Index;
