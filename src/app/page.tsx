import { Explorer } from "./explorer";
import { sampleBusinesses } from "@/lib/businesses";

export default function Home() {
  return (
    <Explorer
      initialBusinesses={sampleBusinesses}
      googleMapsApiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? ""}
    />
  );
}
