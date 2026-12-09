const games = [
  {
    name: "Jogo da velha",
    description: "Desafie alguém para uma partida clássica.",
    href: "/passa-tempo/jogo-da-velha",
    icon: "× ○",
    status: "Jogue agora",
  },
];

export default function PlaytimeGames() {
  return (
    <section className="playtime" aria-labelledby="playtime-title">
      <div className="playtime__heading">
        <div>
          <p className="playtime__eyebrow">Pausa para diversão</p>
          <h2 className="playtime__title" id="playtime-title">
            Jogos rápidos
          </h2>
        </div>
        <p className="playtime__description">
          Uma partida leve para dar um intervalo no seu dia.
        </p>
      </div>

      <ul className="game-list">
        {games.map((game) => (
          <li className="game-list__item" key={game.name}>
            <a className="game-card" href={game.href}>
              <span className="game-card__icon" aria-hidden="true">
                {game.icon}
              </span>
              <span className="game-card__content">
                <span className="game-card__name">{game.name}</span>
                <span className="game-card__description">
                  {game.description}
                </span>
                <span className="game-card__action">
                  {game.status}
                  <span aria-hidden="true">→</span>
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
