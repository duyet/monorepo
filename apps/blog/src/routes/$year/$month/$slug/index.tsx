import { createFileRoute, notFound } from "@tanstack/react-router";
import {
  loadPostArticle,
  postArticleHead,
  type ArticleData,
} from "@/lib/load-article";
import { ArticleView } from "../-article";

export const Route = createFileRoute("/$year/$month/$slug/")({
  head: ({ params, loaderData }) => postArticleHead(params, loaderData, "vi"),
  loader: ({ params }) => loadPostArticle(params, "vi"),
  component: PostPage,
});

function PostPage() {
  const data = Route.useLoaderData() as ArticleData | undefined;
  if (!data?.post) throw notFound();
  return <ArticleView data={data} />;
}
