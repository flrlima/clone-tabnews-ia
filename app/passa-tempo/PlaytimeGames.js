import GameCard from "./GameCard";

const games = [
  {
    name: "Jogo da velha",
    description: "Desafie alguém para uma partida clássica.",
    href: "/passa-tempo/jogo-da-velha",
    icon: "× ○",
    actionLabel: "Jogue agora",
  },
  {
    name: "Jogo da cobrinha",
    description: "Coma as frutas e tente não bater.",
    href: "/passa-tempo/jogo-da-cobrinha",
    icon: "🐍",
    actionLabel: "Jogue agora",
  },
  {
    name: "Tetris",
    description: "Complete linhas e tente chegar a 150.",
    href: "/passa-tempo/tetris",
    icon: "▦",
    actionLabel: "Jogue agora",
  },
];

export default function PlaytimeGames() {
  return (
    <section className="playtime" aria-labelledby="playtime-title">
      <div className="playtime__heading">
        <div>
          <p className="playtime__eyebrow">Para sua diversão</p>
          <h2 className="playtime__title" id="playtime-title">
            Enquanto aguarda, que tal uma partida?
          </h2>
        </div>
        <p className="playtime__description">
          Faça uma pausa rápida com os jogos que preparamos para você.
        </p>
      </div>

      <ul className="game-list">
        {games.map((game) => (
          <GameCard key={game.name} {...game} />
        ))}
      </ul>
    </section>
  );
}
