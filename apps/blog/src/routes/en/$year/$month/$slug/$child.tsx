import { createFileRoute, notFound } from "@tanstack/react-router";
import {
  childArticleHead,
  loadChildArticle,
  type ChildArticleData,
} from "@/lib/load-article";
import { ChildArticleView } from "../../../../$year/$month/-article";

export const Route = createFileRoute("/en/$year/$month/$slug/$child")({
  head: ({ params, loaderData }) => childArticleHead(params, loaderData, "en"),
  loader: ({ params }) => loadChildArticle(params, "en"),
  component: EnglishChildPage,
});

function EnglishChildPage() {
  const data = Route.useLoaderData() as ChildArticleData | undefined;
  if (!data?.post) throw notFound();
  return <ChildArticleView data={data} />;
}
