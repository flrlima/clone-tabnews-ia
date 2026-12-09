import Link from "next/link";
import TetrisGame from "./TetrisGame";

export const metadata = {
  title: "Tetris · Passa-tempo",
  description: "Complete linhas e tente chegar a 150 no Tetris.",
};

export default function TetrisPage() {
  return (
    <main className="game-page tetris-page">
      <Link className="game-page__back" href="/">
        <span aria-hidden="true">←</span> Voltar para a página inicial
      </Link>
      <TetrisGame />
    </main>
  );
}
