import { notFound } from "next/navigation";
import { cousinNodes, profile } from "../../../../../lib/family-data";
import { alternates } from "../../../../../lib/metadata";
import { CousinPage } from "../../../../../components/family/Pages";
type Props = { params: Promise<{ script: string; id: string }> };
export const generateStaticParams = () =>
  cousinNodes.map((n) => ({ id: n.id }));
export async function generateMetadata({ params }: Props) {
  const { script, id } = await params,
    n = cousinNodes.find((x) => x.id === id);
  if (!n) notFound();
  return {
    title: "How " + n.label + " connects to Bangla - Bangla Loanword Atlas",
    description: profile(id)?.standfirst,
    alternates: alternates(script, "family/cousins/" + id + "/"),
  };
}
export default async function Page({ params }: Props) {
  const { id } = await params;
  if (!cousinNodes.some((n) => n.id === id)) notFound();
  return <CousinPage id={id} />;
}
