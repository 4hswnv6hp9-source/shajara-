import { articles } from "../lib/articles";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const id = url.pathname.split('/').filter(Boolean).pop();
  const article = articles.find(item => item.id === id);
  if (!article) return Response.json({ error: 'Article not found' }, { status: 404 });
  return Response.json(article);
}
