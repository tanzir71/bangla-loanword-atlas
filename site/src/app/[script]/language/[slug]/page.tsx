import { families } from "../../../../lib/types";
import { languages } from "../../../../lib/bank";
import { LanguagePage } from "../../../../components/sections/Browse";
import { notFound } from "next/navigation";
import { alternates } from "../../../../lib/metadata";
type Props = { params: Promise<{ slug: string; script: string }> };
export const generateStaticParams = () => families.map((slug) => ({ slug }));
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const f = families.find((v) => v === slug);
  return {
    alternates: alternates(
      (await params).script,
      "language/" + (await params).slug + "/",
    ),
    title:
      (f ? languages[f].label : "Origins") + " - Bangla Loanword Atlas - ধার",
  };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const f = families.find((v) => v === slug);
  if (!f) notFound();
  return <LanguagePage family={f} />;
}
