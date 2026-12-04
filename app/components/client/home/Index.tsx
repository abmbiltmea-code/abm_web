import HeroSlider from "./sections/HeroSlider";
import AboutSection from "./sections/AboutUs";
import CoreCapabilities from "./sections/Capabilities";
import Sectors from "./sections/Sectors";
import WhyAbm from "./sections/WhyAbm";
import OurProjects from "./sections/OurProjects";
import Clients from "./sections/Clients";
import ContactSection from "./sections/ContactSection";
import { GetHomeResult } from "@/app/types/home";

const Index = ({ data }: { data: GetHomeResult }) => {
  return (
    <>
      {!data.home.firstSection?.isHidden && (
        <HeroSlider data={data.home.firstSection} />
      )}
      {!data.home.secondSection?.isHidden && (
        <AboutSection data={data.home.secondSection} />
      )}
      {!data.home.thirdSection?.isHidden && (
        <CoreCapabilities data={data.home.thirdSection} divisions={data.divisions} />
      )}
      {!data.home.fourthSection?.isHidden && (
        <Sectors data={data.home.fourthSection} sectors={data.sectors} />
      )}
      {!data.home.fifthSection?.isHidden && (
        <WhyAbm data={data.home.fifthSection} />
      )}
      {!data.home.sixthSection?.isHidden && (
        <OurProjects data={data.home.sixthSection} projects={data.featuredProjects} />
      )}
      {!data.home.seventhSection?.isHidden && (
        <Clients data={data.home.seventhSection} />
      )}
      {!data.home.eighthSection?.isHidden && (
        <ContactSection data={data.home.eighthSection} />
      )}
    </>
  );
};

export default Index;
