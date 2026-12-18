import { FileText } from "lucide-react";
import "./InnerPage.css";

export default function Billings() {
  return (
    <section className="inner-page">
      <div className="inner-page-icon"><FileText size={22} /></div>
      <div>
        <p className="eyebrow">BLOOM LIFE HOSPITAL / FRONT DESK</p>
        <h1>Billings</h1>
        <p>Create bills, review pending payments and manage receipts.</p>
        <div className="coming-soon">This section is ready for the next development phase.</div>
      </div>
    </section>
  );
}
