import { createFileRoute, notFound } from "@tanstack/react-router";
import {
  childArticleHead,
  loadChildArticle,
  type ChildArticleData,
} from "@/lib/load-article";
import { ChildArticleView } from "../-article";

export const Route = createFileRoute("/$year/$month/$slug/$child")({
  head: ({ params, loaderData }) => childArticleHead(params, loaderData, "vi"),
  loader: ({ params }) => loadChildArticle(params, "vi"),
  component: ChildPostPage,
});

function ChildPostPage() {
  const data = Route.useLoaderData() as ChildArticleData | undefined;
  if (!data?.post) throw notFound();
  return <ChildArticleView data={data} />;
}
