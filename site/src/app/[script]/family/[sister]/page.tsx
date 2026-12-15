import { notFound } from "next/navigation";
import { sisters } from "../../../../lib/family-data";
import { alternates } from "../../../../lib/metadata";
import { SisterPage } from "../../../../components/family/Pages";
type Props = { params: Promise<{ script: string; sister: string }> };
export const generateStaticParams = () =>
  sisters.map((s) => ({ sister: s.id }));
export async function generateMetadata({ params }: Props) {
  const { script, sister } = await params,
    s = sisters.find((x) => x.id === sister);
  if (!s) notFound();
  return {
    title: s.name + " for Bangla speakers - Bangla Loanword Atlas",
    description: s.standfirst,
    alternates: alternates(script, "family/" + s.id + "/"),
  };
}
export default async function Page({ params }: Props) {
  const { sister } = await params,
    s = sisters.find((x) => x.id === sister);
  if (!s) notFound();
  return <SisterPage sister={s} />;
}
