"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import SectionLabel from "../../common/SectionLabel";
import GalleryLightbox from "./GalleryLightbox";
import Reveal from "../../animations/RevealItemsOneByOneAnimation";
import { moveUpV2 } from "../../animations/motionVariants";
import AnimatedCounter from "../../animations/AnimatedCounter";
import AnimatedDivider from "../../animations/AnimatedDivider";
import { AnimatePresence, motion } from "framer-motion";
import { GalleryImage, GetGalleryResult } from "@/app/types/gallery";

const MAX_AVATARS = 3;

function AvatarStack({ images }: { images: GalleryImage[] }) {
  const rest = images.slice(1);
  if (rest.length === 0) return null;

  const visible = rest.slice(0, MAX_AVATARS);
  const overflowCount =
    rest.length > MAX_AVATARS ? rest.length - MAX_AVATARS : 0;

  return (
    <div className="flex items-center gap-[5px] rounded-[10px] border border-white/20 bg-white/20 h-[36px] px-2.5 sm:px-[11.5px] w-fit">
      <div className="flex space-x-[-10px]">
        {visible.map((img, i) => (
          <div
            key={img.url + i}
            className="relative h-5 w-5 sm:h-6 sm:w-6 overflow-hidden rounded-full border border-white"
          >
            {/* Decorative "+N more" preview: alt intentionally empty */}
            <Image
              src={img.url}
              alt=""
              fill
              className="object-cover pointer-events-none select-none"
            />
          </div>
        ))}
      </div>
      {overflowCount > 0 && (
        <span className="text-20 leading-normal text-white">
          <AnimatedCounter from={0} to={overflowCount} duration={1} />+
        </span>
      )}
    </div>
  );
}

function GalleryCard({
  title,
  images,
  onOpen,
}: {
  title: string;
  images: GalleryImage[];
  onOpen: () => void;
}) {
  const isClickable = images.length > 1;

  return (
    <div
      onClick={isClickable ? onOpen : undefined}
      className={`group relative min-h-[338px] aspect-15/14 w-full overflow-hidden rounded-[10px] 3xl:aspect-auto 3xl:h-[520px] ${
        isClickable ? "cursor-pointer" : ""
      }`}
    >
      <Image
        src={images[0].url}
        alt={images[0].alt || title}
        fill
        className="object-cover transition-transform duration-500 group-hover:scale-105 pointer-events-none select-none"
      />
      <div className="absolute inset-0 bg-[linear-gradient(220.14deg,rgba(0,0,0,0)_50%,#000000_100%)]" />

      {isClickable && (
        <div className="absolute top-40 right-30 box-size bg-primary rounded-[5px] flex items-center justify-center scale-50 opacity-0 transition-all duration-400 group-hover:scale-100 group-hover:opacity-100">
          <Image
            src={"/assets/icons/arrow-right-top.svg"}
            alt={"arrow"}
            width={15}
            height={15}
            className="pointer-events-none h-[12px] xl:h-[16px] w-auto invert brightness-0 select-none"
          />
        </div>
      )}

      <div className="absolute bottom-5 sm:bottom-30 left-5 sm:left-30 right-5 sm:right-30 w-fit">
        <p className="text-subtitle-3 md:text-subtitle text-white mb-5 uppercase">
          {title}
        </p>
        <AvatarStack images={images} />
      </div>
    </div>
  );
}

export function NoData() {
  return (
    <div className="flex items-center w-full">
      <p className="text-subtitle-3 md:text-subtitle text-secondary uppercase">
        No items found
      </p>
    </div>
  );
}

export default function GalleryShowcase({ data }: { data: GetGalleryResult }) {
  const [activeTab, setActiveTab] = useState(data.categories[0]?.title ?? "");
  const [lightboxImages, setLightboxImages] = useState<GalleryImage[] | null>(
    null,
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeCardTitle, setActiveCardTitle] = useState<string | null>(null);

  const groupedByCategory = useMemo(() => {
    const map = new Map<string, { title: string; images: GalleryImage[] }[]>();

    for (const item of data.items) {
      const categoryTitle = item.category?.title;
      if (!categoryTitle) continue;

      const images = item.images
        .filter((img) => img.url)
        .map((img) => ({ url: img.url, alt: img.alt ?? "" }));

      if (!map.has(categoryTitle)) map.set(categoryTitle, []);
      map.get(categoryTitle)!.push({ title: item.title ?? "", images });
    }

    return map;
  }, [data.items]);

  const activeItems = groupedByCategory.get(activeTab) ?? [];

  return (
    <section className="container pt-[29px] md:pt-80 3xl:pt-[83px] pb-[60px] md:pb-120 3xl:pb-150">
      <div className="relative w-full flex flex-col lg:flex-row gap-[40px] mb-[30px] sm:mb-90 3xl:mb-[94px]">
        <SectionLabel
          title={data.gallery.firstSection?.sectionLabel || "Gallery Showcase"}
        />

        <div className="lg:absolute lg:left-[33.8%] lg:translate-x-[-10] flex items-center gap-[30px] sm:gap-80 relative">
          <AnimatedDivider className="border-border-color absolute bottom-0 left-0 w-full" />
          {data.categories.map((cat) => (
            <button
              key={cat.title}
              onClick={() => setActiveTab(cat.title ?? "")}
              className={`relative pb-[10px] sm:pb-[15px] text-[12px] font-bold font-tasa sm:text-subtitle transition-colors duration-300 uppercase cursor-pointer ${
                activeTab === cat.title
                  ? "text-primary"
                  : "text-secondary hover:text-primary"
              }`}
            >
              {cat.title}
              {activeTab === cat.title && (
                <motion.span
                  key={cat.title}
                  className="absolute -bottom-[1px] left-0 h-[2px] sm:h-[3px] w-full bg-red-600 origin-left"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {activeItems.length > 0 ? (
        <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:gap-y-50 sm:grid-cols-2 lg:grid-cols-3">
          {activeItems.map((item, index) => (
            <Reveal
              variants={moveUpV2}
              delayRange={0.05 * index}
              key={item.title + index}
            >
              <GalleryCard
                title={item.title}
                images={item.images}
                onOpen={() => {
                  setLightboxImages(item.images);
                  setActiveCardTitle(item.title);
                  setActiveIndex(0);
                }}
              />
            </Reveal>
          ))}
        </div>
      ) : (
        <NoData />
      )}

      <AnimatePresence>
        {lightboxImages && (
          <GalleryLightbox
            images={lightboxImages}
            title={activeCardTitle ?? undefined}
            activeIndex={activeIndex}
            onClose={() => setLightboxImages(null)}
            onChangeIndex={setActiveIndex}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
