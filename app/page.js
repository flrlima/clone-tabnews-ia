import ConfettiRain from "./confetti";

const highlights = [
  { label: "Next.js + React", tone: "sky" },
  { label: "Performance", tone: "violet" },
  { label: "Feito com IA", tone: "amber" },
  { label: "Código aberto", tone: "emerald" },
];

const repositoryUrl = "https://github.com/flrlima/clone-tabnews-ia";

export default function Home() {
  return (
    <>
      <ConfettiRain />
      <main className="hero">
        <span className="badge">
          <span className="badge__dot" aria-hidden="true" />
          Em construção
        </span>

        <h1 className="hero__title">
          Estamos construindo um produto de{" "}
          <span className="hero__highlight">muito valor</span> para o seu
          negócio
        </h1>

        <p className="hero__subtitle">
          Em breve você poderá publicar, discutir e descobrir conteúdo por aqui.
          Enquanto isso, acompanhe a evolução do projeto no repositório.
        </p>

        <a
          className="cta"
          href={repositoryUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Acompanhar no GitHub
          <span aria-hidden="true">→</span>
        </a>

        <ul className="tags" aria-label="Destaques do projeto">
          {highlights.map((highlight) => (
            <li key={highlight.label} className={`tag tag--${highlight.tone}`}>
              {highlight.label}
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
