import type { Metadata } from "next";
import Mixer from "@/components/Mixer";
import { PageShell } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: { absolute: "Blendr: let it DJ your playlist" },
  description:
    "Add songs to a playlist and Blendr mixes them into one continuous set with real DJ moves: hook teases, call and response, build-ups and drops.",
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <PageShell>
      <Mixer />
    </PageShell>
  );
}
