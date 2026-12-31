import { FavoriteStopList } from "@/components/favorite/FavoriteStopList";
import { StopSearchSection } from "@/components/search/StopSearchSection";

export default function Home() {
  return (
    <main>
      <FavoriteStopList />
      <StopSearchSection />
    </main>
  );
}
