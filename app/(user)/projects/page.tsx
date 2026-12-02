import Index from "@/app/components/client/projects/Index";
import { GetProjectsResult } from "@/app/types/project";
import { getProjects } from "@/lib/services/project.service";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/utils/seo";
import { SeoScript } from "@/app/components/client/layout/TrackingScripts";

export async function generateMetadata(): Promise<Metadata> {
  const data = await getProjects();
  return buildMetadata(data.seo);
}


const page = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) => {
  await searchParams;
  const data: GetProjectsResult = await getProjects();
  return (
    <>
      <SeoScript html={data.seo?.script} />
      <Index data={data} />
    </>
  );
};

export default page;
