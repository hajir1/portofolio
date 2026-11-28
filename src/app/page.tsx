import { HomeClientSections } from "@/components/HomeClientSections";
import { getPublishedPosts, getVisibleProjects } from "@/lib/queries";

export const revalidate = 3600;

export default async function HomePage() {
  const [latestPosts, featuredProjects] = await Promise.all([
    getPublishedPosts(undefined, 5),
    getVisibleProjects(true),
  ]);

  return <HomeClientSections posts={latestPosts} projects={featuredProjects} />;
}
