function ResumoLeads({
  totalLeads,
  totalFacebook,
  totalInstagram,
  totalOutros
}) {
  return (
    <section className="resumo-leads">
      <div className="resumo-card">
        <span>Total de leads</span>
        <strong>{totalLeads}</strong>
      </div>

      <div className="resumo-card">
        <span className="origem-facebook">Facebook</span>
        <strong>{totalFacebook}</strong>
      </div>

      <div className="resumo-card">
        <span className="origem-instagram">Instagram</span>
        <strong>{totalInstagram}</strong>
      </div>

      <div className="resumo-card">
        <span className="origem-outro">Outros</span>
        <strong>{totalOutros}</strong>
      </div>
    </section>
  )
}

export default ResumoLeads