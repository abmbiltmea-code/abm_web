import SectionTitle from "../../animations/SectionTitle";
import Image from "next/image";
import InnerCtaSecondary from "../../common/InnerCtaSecondary";
import Reveal from "../../animations/RevealItemsOneByOneAnimation";
import { moveUpV2 } from "../../animations/motionVariants";
import { FourthSection, ThirdSection } from "@/app/types/certifications";

const Standards = ({
  standards,
  ctaData2,
}: {
  standards: ThirdSection;
  ctaData2: FourthSection;
}) => {
  const showStandards = !standards?.isHidden;
  const showCta = !ctaData2?.isHidden;

  if (!showStandards && !showCta) return null;

  // Only the CTA is visible: render it standalone.
  if (!showStandards) {
    return (
      <div className="container pb-[60px] md:pb-120 3xl:pb-150">
        <InnerCtaSecondary
          title={ctaData2.title}
          maxTitleWidth="max-w-[30ch]"
          btnText={ctaData2.button.text}
          btnLink={ctaData2.button.link}
        />
      </div>
    );
  }

  return (
    <>
      <section className="relative pb-[60px] md:pb-120 3xl:pb-150 pt-120 3xl:pt-140">
        <div
          className={`bg-cream-background absolute inset-0 h-full ${showCta ? "lg:h-[66%]" : ""}`}
        />
        <div className="relative container">
          <SectionTitle
            title={standards.title || "Compliance & Standards"}
            className="mb-50"
          />
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-x-[14px] gap-y-[30px] sm:gap-20">
            {standards.items.map((standard, index) => (
              <Reveal
                key={index}
                variants={moveUpV2}
                className="flex flex-col sm:flex-row sm:items-center gap-[10px] sm:gap-20 border-b sm:border-b-auto pb-[10px] sm:pb-auto sm:border border-border-color sm:rounded-[10px] sm:px-5 lg:px-40 sm:py-40 3xl:py-[38px] w-full md:w-[calc(50%-10px)] min-[1200px]:w-[calc(33.3333%-13.3333px)]"
              >
                <div className="box-size bg-primary rounded-[5px] flex items-center justify-center">
                  <Image
                    src={standard.icon || "/assets/images/placeholder.png"}
                    alt={standard.iconAlt || standard.title}
                    width={40}
                    height={40}
                    className="pointer-events-none h-5 md:h-6 xl:h-[34px] 3xl:h-[40px] w-auto"
                  />
                </div>
                <h3 className="text-subtitle-3">{standard.title}</h3>
              </Reveal>
            ))}
          </div>

          {showCta && (
            <div className="hidden lg:block mt-100">
              <InnerCtaSecondary
                title={ctaData2.title}
                maxTitleWidth="max-w-[30ch]"
                btnText={ctaData2.button.text}
                btnLink={ctaData2.button.link}
              />
            </div>
          )}
        </div>
      </section>
      {showCta && (
        <div className="lg:hidden container py-[60px]">
          <InnerCtaSecondary
            title={ctaData2.title}
            maxTitleWidth="max-w-[35ch]"
            btnText={ctaData2.button.text}
            btnLink={ctaData2.button.link}
          />
        </div>
      )}
    </>
  );
};

export default Standards;
