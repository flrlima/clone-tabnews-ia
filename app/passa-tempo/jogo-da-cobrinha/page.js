import Link from "next/link";
import SnakeGame from "./SnakeGame";

export const metadata = {
  title: "Jogo da cobrinha · Passa-tempo",
  description: "Jogue uma partida clássica do jogo da cobrinha.",
};

export default function SnakeGamePage() {
  return (
    <main className="game-page">
      <Link className="game-page__back" href="/">
        <span aria-hidden="true">←</span> Voltar para a página inicial
      </Link>
      <SnakeGame />
    </main>
  );
}
