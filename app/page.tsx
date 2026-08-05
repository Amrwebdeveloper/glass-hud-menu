import Background from "@/components/Background";
import Stage from "@/components/Stage";
import FooterParticles from "@/components/FooterParticles";

export default function Home() {
  return (
    <main className="app-main">
      <Background />
      <FooterParticles />

      <div id="page">
        <Stage />
      </div>
    </main>
  );
}
