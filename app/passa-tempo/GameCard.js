export default function GameCard({
  name,
  description,
  href,
  icon,
  actionLabel = "Jogue agora",
}) {
  return (
    <li className="game-list__item">
      <a className="game-card" href={href}>
        <span className="game-card__icon" aria-hidden="true">
          {icon}
        </span>
        <span className="game-card__content">
          <span className="game-card__name">{name}</span>
          <span className="game-card__description">{description}</span>
          <span className="game-card__action">
            {actionLabel}
            <span aria-hidden="true">→</span>
          </span>
        </span>
      </a>
    </li>
  );
}
