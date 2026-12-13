import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/")({
  ssr: false,
  component: Home,
});

function Home() {
  const [Game, setGame] = useState<React.ComponentType | null>(null);

  useEffect(() => {
    let alive = true;
    import("@/heat/GameApp").then((mod) => {
      if (alive) setGame(() => mod.default);
    });
    return () => {
      alive = false;
    };
  }, []);

  if (!Game) {
    return (
      <main className="heat-boot">
        <p className="font-display heat-boot-title">LAST DAYS OF HEAT</p>
        <p className="heat-boot-sub">The sun is already up.</p>
      </main>
    );
  }

  return <Game />;
}
