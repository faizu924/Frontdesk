import { FileText } from "lucide-react";
import "./InnerPage.css";

export default function Radiology() {
  return (
    <section className="inner-page">
      <div className="inner-page-icon"><FileText size={22} /></div>
      <div>
        <p className="eyebrow">BLOOM LIFE HOSPITAL / FRONT DESK</p>
        <h1>Radiology</h1>
        <p>Track radiology requests, scans and reports.</p>
        <div className="coming-soon">This section is ready for the next development phase.</div>
      </div>
    </section>
  );
}
