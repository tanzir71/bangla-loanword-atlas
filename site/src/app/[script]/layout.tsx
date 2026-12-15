import { EditionProvider } from "../../components/ui/Edition";
import type { Script } from "../../lib/types";
export const dynamicParams = false;
export const generateStaticParams = () => [
  { script: "bn" },
  { script: "latin" },
];
export default async function EditionLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ script: Script }>;
}) {
  return (
    <EditionProvider value={(await params).script}>{children}</EditionProvider>
  );
}
