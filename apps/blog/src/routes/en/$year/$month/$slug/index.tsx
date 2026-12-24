import { createFileRoute, notFound } from "@tanstack/react-router";
import {
  loadPostArticle,
  postArticleHead,
  type ArticleData,
} from "@/lib/load-article";
import { ArticleView } from "../../../../$year/$month/-article";

export const Route = createFileRoute("/en/$year/$month/$slug/")({
  head: ({ params, loaderData }) => postArticleHead(params, loaderData, "en"),
  loader: ({ params }) => loadPostArticle(params, "en"),
  component: EnglishPostPage,
});

function EnglishPostPage() {
  const data = Route.useLoaderData() as ArticleData | undefined;
  if (!data?.post) throw notFound();
  return <ArticleView data={data} />;
}
