import { title, description, alternates } from "../../lib/metadata";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ script: string }>;
}) {
  return { title, description, alternates: alternates((await params).script) };
}
export { default } from "../page";
