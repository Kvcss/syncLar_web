export default function Placeholder({ title }) {
  return (
    <div className="card contentCard">
      <div className="contentHead">
        <div>
          <h2 className="contentTitle">{title}</h2>
          <div className="contentSub">Tela ainda não implementada. Vamos evoluir depois.</div>
        </div>
      </div>

      <hr className="sep" />

      <div className="emptyState">
        <div className="emptyTitle">{title}</div>
        <div className="emptyText">Quando você pedir, eu monto o CRUD/fluxo dessa parte também.</div>
      </div>
    </div>
  );
}
