import View from "@/components/pages/deployment";
import { routeMetadata } from "@/lib/metadata";
type Props = {
  params: Promise<{ lang: string; id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export const dynamic = "force-dynamic";
async function resolve(props: Props) {
  const p = await props.params;
  return {
    params: Promise.resolve({ lang: p.lang, path: ["deployments", p.id] }),
    searchParams: props.searchParams,
  };
}
export async function generateMetadata(props: Props) {
  return routeMetadata(await resolve(props));
}
export default async function Page(props: Props) {
  return <View {...await resolve(props)} />;
}
