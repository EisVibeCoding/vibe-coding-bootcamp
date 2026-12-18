import Welcome from "@/components/Welcome";
import ShimmerQuote from "@/components/ShimmerQuote";
import BootcampFooter from "@/components/BootcampFooter";
import Konfetti from "@/components/Konfetti";
import KarnevalsKopf from "@/components/KarnevalsKopf";
import AlaafButton from "@/components/AlaafButton";

export default function Home() {
  const motto = process.env.NEXT_PUBLIC_MOTTO;
  const istGrundgesetz = motto?.toLowerCase().includes("jot jejange");

  return (
    <main className="karneval-hintergrund min-h-screen flex flex-col">
      <Konfetti />
      <KarnevalsKopf />

      <div className="flex-1 flex flex-col items-center justify-center gap-10 px-6 py-12">
        <div className="schunkeln">
          {motto ? <ShimmerQuote text={motto} /> : <Welcome />}
        </div>

        {istGrundgesetz && (
          <p className="-mt-4 rounded-full bg-white/80 px-4 py-1 text-center text-sm text-gray-600 shadow-sm">
            § 3 Kölsches Grundgesetz · „Es ist noch immer gut gegangen.“
          </p>
        )}

        <AlaafButton />
      </div>

      <BootcampFooter />
    </main>
  );
}
