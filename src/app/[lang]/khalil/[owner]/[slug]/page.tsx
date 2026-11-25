import View from "@/components/pages/item";
import { routeMetadata } from "@/lib/metadata";
type Props = {
  params: Promise<{ lang: string; owner: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export const dynamic = "force-dynamic";
async function resolve(props: Props) {
  const p = await props.params;
  return {
    params: Promise.resolve({ lang: p.lang, path: ["hub", p.owner, p.slug] }),
    searchParams: props.searchParams,
  };
}
export async function generateMetadata(props: Props) {
  return routeMetadata(await resolve(props));
}
export default async function Page(props: Props) {
  return <View {...await resolve(props)} />;
}
