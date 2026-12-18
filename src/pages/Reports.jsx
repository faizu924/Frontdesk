import { FileText } from "lucide-react";
import "./InnerPage.css";

export default function Reports() {
  return (
    <section className="inner-page">
      <div className="inner-page-icon"><FileText size={22} /></div>
      <div>
        <p className="eyebrow">BLOOM LIFE HOSPITAL / FRONT DESK</p>
        <h1>Reports</h1>
        <p>Review hospital activity and front desk reports.</p>
        <div className="coming-soon">This section is ready for the next development phase.</div>
      </div>
    </section>
  );
}
