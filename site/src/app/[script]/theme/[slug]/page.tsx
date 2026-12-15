import { themes } from "../../../../lib/bank";
import { slug } from "../../../../lib/paths";
import { ThemePage } from "../../../../components/sections/Browse";
import { notFound } from "next/navigation";
import { alternates } from "../../../../lib/metadata";
type Props = { params: Promise<{ slug: string; script: string }> };
export const generateStaticParams = () =>
  themes.map((t) => ({ slug: slug(t.name) }));
export async function generateMetadata({ params }: Props) {
  const value = (await params).slug;
  return {
    alternates: alternates(
      (await params).script,
      "theme/" + (await params).slug + "/",
    ),
    title:
      themes.find((t) => slug(t.name) === value)?.name +
      " - Bangla Loanword Atlas - ধার",
  };
}
export default async function Page({ params }: Props) {
  const value = (await params).slug;
  const theme = themes.find((t) => slug(t.name) === value);
  if (!theme) notFound();
  return <ThemePage name={theme.name} />;
}
