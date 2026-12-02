import type { Metadata } from "next";
import { PageShell } from "@/components/SiteChrome";
import SharedSet from "@/components/SharedSet";

export const metadata: Metadata = {
  title: "A Blendr set",
  description: "A playlist mixed into one continuous set by Blendr.",
  robots: { index: false, follow: true },
};

export default async function SetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <PageShell>
      <SharedSet id={id} />
    </PageShell>
  );
}
