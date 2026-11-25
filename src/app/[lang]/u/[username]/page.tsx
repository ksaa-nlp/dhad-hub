import View from "@/components/pages/profile";
import { routeMetadata } from "@/lib/metadata";
type Props = {
  params: Promise<{ lang: string; username: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export const dynamic = "force-dynamic";
async function resolve(props: Props) {
  const p = await props.params;
  return {
    params: Promise.resolve({ lang: p.lang, path: ["u", p.username] }),
    searchParams: props.searchParams,
  };
}
export async function generateMetadata(props: Props) {
  return routeMetadata(await resolve(props));
}
export default async function Page(props: Props) {
  return <View {...await resolve(props)} />;
}
