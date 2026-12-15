import { alternates } from "../../../../lib/metadata";
import { notFound } from "next/navigation";
import { entries, headline, index } from "../../../../lib/bank";
import { stories } from "../../../../lib/content";
import { wordForm } from "../../../../lib/script";
import { EntryPage } from "../../../../components/sections/word/EntryPage";
export const dynamicParams = false;
export const generateStaticParams = () => entries.map(({ id }) => ({ id }));
type Props = { params: Promise<{ id: string; script: string }> };
export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const e = index.get(id);
  if (!e) return {};
  const title =
    wordForm(e, "bn") +
    " (" +
    wordForm(e, "latin") +
    ") - " +
    headline(e) +
    " - ধার";
  const description = stories.get(id)?.summary ?? e.meaning;
  return {
    title,
    alternates: alternates((await params).script, "word/" + id + "/"),
    description,
    openGraph: { title, description, type: "article" },
  };
}
export default async function Page({ params }: Props) {
  const { id } = await params;
  if (!index.has(id)) notFound();
  return <EntryPage id={id} story={stories.get(id)} />;
}
