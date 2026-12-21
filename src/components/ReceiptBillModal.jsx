import { useRef } from "react";
import { Download, Mail, Printer, X } from "lucide-react";
import bloomLifeLogo from "../assets/logo.webp";
import "./ReceiptBillModal.css";

function formatMoney(val) {
  return `₹ ${Number(val || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function ReceiptBillModal({ bill, onClose }) {
  const sheetRef = useRef(null);

  if (!bill) return null;

  const totalAmount = bill.items.reduce((sum, item) => sum + item.amount, 0);

  const buildPrintableHtml = () => {
    const sheetHtml = sheetRef.current ? sheetRef.current.outerHTML : "";
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Payment Receipt - ${bill.receiptNo}</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 24px; background: #ffffff; font-family: Inter, "Segoe UI", Arial, sans-serif; color: #1e293b; }
    .bill-sheet { max-width: 720px; margin: 0 auto; background: #ffffff; border: 2px solid #e9b7cf; border-radius: 10px; padding: 28px 32px; }
    .bill-top-header { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 22px; }
    .bill-brand { display: flex; align-items: center; gap: 12px; }
    .bill-logo { height: 52px; width: auto; object-fit: contain; }
    .bill-brand-text { display: flex; flex-direction: column; }
    .bill-brand-name { font-size: 24px; font-weight: 800; line-height: 1.05; }
    .bill-brand-name .is-teal { color: #0f766e; }
    .bill-brand-name .is-pink { color: #c43678; }
    .bill-brand-sub { font-size: 11px; font-weight: 700; letter-spacing: 5px; color: #64748b; margin-top: 2px; }
    .bill-doc-title-wrap { text-align: right; }
    .bill-doc-title { margin: 0; font-size: 22px; font-weight: 800; color: #b83272; }
    .bill-doc-bar { height: 5px; width: 100%; margin-top: 6px; background: #c43678; border-radius: 3px; }
    .bill-meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 20px; }
    .bill-meta-block { display: flex; flex-direction: column; gap: 14px; }
    .bill-section-label { margin: 0 0 5px; font-size: 11px; font-weight: 800; letter-spacing: 0.7px; color: #b83272; text-transform: uppercase; }
    .bill-address-lines { margin: 0; font-size: 12.5px; line-height: 1.55; color: #334155; }
    .bill-address-lines strong { display: block; color: #0f172a; font-size: 13.5px; margin-bottom: 2px; }
    .bill-kv-table { display: flex; flex-direction: column; gap: 7px; padding-top: 16px; }
    .bill-kv-row { display: grid; grid-template-columns: 140px 12px 1fr; align-items: center; font-size: 12.5px; }
    .bill-kv-row span { color: #b83272; font-weight: 600; }
    .bill-kv-row b { color: #64748b; font-weight: 600; }
    .bill-kv-row strong { color: #0f172a; font-weight: 600; }
    .bill-divider { height: 1px; background: #e9b7cf; margin: 10px 0 0; }
    .bill-table { width: 100%; border-collapse: collapse; margin-bottom: 22px; font-size: 13px; }
    .bill-table thead th { background: #c43678; color: #ffffff; font-weight: 700; padding: 10px 12px; text-align: left; }
    .bill-table thead th:first-child { width: 48px; text-align: center; }
    .bill-table thead th:last-child { width: 150px; text-align: right; }
    .bill-table tbody td { padding: 11px 12px; border: 1px solid #e9b7cf; color: #1e293b; }
    .bill-table tbody td:first-child { text-align: center; font-weight: 600; }
    .bill-table tbody td:last-child { text-align: right; font-weight: 600; }
    .bill-table tfoot td { padding: 11px 12px; background: #fdf2f7; border: 1px solid #e9b7cf; font-weight: 800; color: #b83272; }
    .bill-table tfoot td:first-child { text-align: center; }
    .bill-table tfoot td:last-child { text-align: right; font-size: 15px; }
    .bill-bottom-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; padding-bottom: 20px; border-bottom: 1px solid #e9b7cf; }
    .bill-summary-rows { display: flex; flex-direction: column; gap: 7px; margin-top: 8px; }
    .bill-summary-row { display: grid; grid-template-columns: 120px 12px 1fr; font-size: 12.5px; }
    .bill-summary-row span { font-weight: 700; color: #0f172a; }
    .bill-summary-row strong { color: #1e293b; font-weight: 600; }
    .bill-summary-row strong.is-paid { color: #b83272; font-weight: 800; }
    .bill-terms-list { margin: 8px 0 12px; padding-left: 16px; font-size: 12px; line-height: 1.65; color: #334155; }
    .bill-email-box { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border: 1px solid #e9b7cf; border-radius: 6px; background: #fffafc; font-size: 11.5px; color: #334155; }
    .bill-email-box strong { display: block; color: #0f172a; font-size: 12px; }
    .bill-footer { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; padding-top: 18px; }
    .bill-thankyou h4 { margin: 0 0 4px; font-size: 12.5px; font-weight: 800; color: #b83272; }
    .bill-thankyou p { margin: 0; font-size: 12px; line-height: 1.5; color: #334155; }
    .bill-signatory { text-align: center; min-width: 150px; }
    .bill-sign-script { font-family: "Brush Script MT", "Segoe Script", cursive; font-size: 24px; color: #0f172a; line-height: 1; margin-bottom: 6px; }
    .bill-sign-line { height: 1px; background: #cbd5e1; margin-bottom: 5px; }
    .bill-signatory strong { display: block; font-size: 11.5px; color: #b83272; }
    .bill-signatory span { font-size: 11px; color: #475569; }
    @media print { body { padding: 0; } .bill-sheet { border-width: 1.5px; } }
  </style>
</head>
<body>${sheetHtml}</body>
</html>`;
  };

  const handlePrintBill = () => {
    const html = buildPrintableHtml();
    const printWin = window.open("", "_blank", "width=840,height=900");
    if (!printWin) return;
    printWin.document.open();
    printWin.document.write(html);
    printWin.document.close();
    printWin.focus();
    window.setTimeout(() => {
      printWin.print();
    }, 250);
  };

  const handleDownloadBill = () => {
    const html = buildPrintableHtml();
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${bill.orderId}_Payment_Receipt.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bill-modal-backdrop" onClick={onClose}>
      <div className="bill-modal-shell" onClick={(e) => e.stopPropagation()}>
        {/* Top Action Toolbar */}
        <div className="bill-modal-toolbar">
          <span className="bill-toolbar-title">
            {bill.moduleName} Payment Receipt • {bill.orderId}
          </span>
          <div className="bill-toolbar-actions">
            <button
              type="button"
              className="bill-tool-btn"
              onClick={handleDownloadBill}
            >
              <Download size={15} />
              Download Bill
            </button>
            <button
              type="button"
              className="bill-tool-btn is-primary"
              onClick={handlePrintBill}
            >
              <Printer size={15} />
              Print Bill
            </button>
            <button
              type="button"
              className="bill-tool-close"
              onClick={onClose}
              aria-label="Close bill"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Exact Printable & Downloadable Bill Sheet */}
        <div className="bill-sheet" ref={sheetRef}>
          <div className="bill-top-header">
            <div className="bill-brand">
              <img
                src={bloomLifeLogo}
                alt="BloomLife Hospital"
                className="bill-logo"
              />
            </div>

            <div className="bill-doc-title-wrap">
              <h2 className="bill-doc-title">PAYMENT RECEIPT</h2>
              <div className="bill-doc-bar" />
            </div>
          </div>

          <div className="bill-meta-grid">
            <div className="bill-meta-block">
              <div>
                <h4 className="bill-section-label">BILLED TO</h4>
                <p className="bill-address-lines">
                  <strong>{bill.patientName}</strong>
                  UHID: {bill.uhid}
                  <br />
                  Department: {bill.department}
                  <br />
                  Ref. Doctor: {bill.doctor}
                  <br />
                  Order ID: {bill.orderId}
                </p>
              </div>

              <div>
                <h4 className="bill-section-label">YOUR HOSPITAL</h4>
                <p className="bill-address-lines">
                  <strong>BloomLife Hospital</strong>
                  123, Health City Road
                  <br />
                  Nungambakkam, Chennai - 600034
                  <br />
                  Tamil Nadu, India
                  <br />
                  +91 44 1234 5678
                  <br />
                  info@bloomlifehospital.com
                  <br />
                  www.bloomlifehospital.com
                </p>
              </div>
            </div>

            <div>
              <div className="bill-kv-table">
                <div className="bill-kv-row">
                  <span>Receipt No.</span>
                  <b>:</b>
                  <strong>{bill.receiptNo}</strong>
                </div>
                <div className="bill-kv-row">
                  <span>Transaction ID</span>
                  <b>:</b>
                  <strong>{bill.transactionId}</strong>
                </div>
                <div className="bill-kv-row">
                  <span>Payment Date &amp; Time</span>
                  <b>:</b>
                  <strong>{bill.paymentDate}</strong>
                </div>
                <div className="bill-kv-row">
                  <span>Payment Mode</span>
                  <b>:</b>
                  <strong>{bill.paymentMode}</strong>
                </div>
              </div>
              <div className="bill-divider" />
            </div>
          </div>

          <table className="bill-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Description</th>
                <th>Amount ( ₹ )</th>
              </tr>
            </thead>
            <tbody>
              {bill.items.map((item, idx) => (
                <tr key={item.description}>
                  <td>{idx + 1}</td>
                  <td>{item.description}</td>
                  <td>{formatMoney(item.amount)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={2}>TOTAL AMOUNT</td>
                <td>{formatMoney(totalAmount)}</td>
              </tr>
            </tfoot>
          </table>

          <div className="bill-bottom-grid">
            <div>
              <h4 className="bill-section-label">PAYMENT SUMMARY</h4>
              <div className="bill-summary-rows">
                <div className="bill-summary-row">
                  <span>Amount Paid</span>
                  <b>:</b>
                  <strong>{formatMoney(totalAmount)}</strong>
                </div>
                <div className="bill-summary-row">
                  <span>Payment Method</span>
                  <b>:</b>
                  <strong>{bill.paymentMode}</strong>
                </div>
                <div className="bill-summary-row">
                  <span>Transaction ID</span>
                  <b>:</b>
                  <strong>{bill.transactionId}</strong>
                </div>
                <div className="bill-summary-row">
                  <span>Payment Status</span>
                  <b>:</b>
                  <strong className="is-paid">PAID</strong>
                </div>
              </div>
            </div>

            <div>
              <h4 className="bill-section-label">TERMS &amp; CONDITIONS</h4>
              <ul className="bill-terms-list">
                <li>This is a system generated receipt.</li>
                <li>No signature is required.</li>
                <li>For any queries, please contact us.</li>
              </ul>

              <div className="bill-email-box">
                <Mail size={20} />
                <div>
                  <span>We've also sent the receipt to</span>
                  <strong>{bill.patientEmail}</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="bill-footer">
            <div className="bill-thankyou">
              <h4>THANK YOU!</h4>
              <p>
                Your payment has been received successfully.
                <br />
                We look forward to serving you.
              </p>
            </div>

            <div className="bill-signatory">
              <div className="bill-sign-script">BloomLife</div>
              <div className="bill-sign-line" />
              <strong>Authorised Signatory</strong>
              <span>BloomLife Hospital</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
