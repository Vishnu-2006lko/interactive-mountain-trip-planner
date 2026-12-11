import PlannerApp from "@/components/PlannerApp";

type SearchParams = Record<string, string | string[] | undefined>;

export default async function Home({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <PlannerApp searchParams={await searchParams} />;
}
