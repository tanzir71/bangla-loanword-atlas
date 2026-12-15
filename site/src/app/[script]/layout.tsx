import { EditionProvider } from "../../components/ui/Edition";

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
  params: Promise<{ script: string }>;
}) {
  return (
    <EditionProvider value={(await params).script === "latin" ? "latin" : "bn"}>
      {children}
    </EditionProvider>
  );
}
