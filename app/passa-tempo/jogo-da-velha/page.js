import Link from "next/link";
import TicTacToe from "./TicTacToe";

export const metadata = {
  title: "Jogo da velha · Passa-tempo",
  description: "Faça uma pausa com uma partida de jogo da velha.",
};

export default function TicTacToePage() {
  return (
    <main className="game-page">
      <Link className="game-page__back" href="/">
        <span aria-hidden="true">←</span> Voltar para a página inicial
      </Link>
      <TicTacToe />
    </main>
  );
}
