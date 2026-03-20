import { ImportClient } from "./import-client";

export default function ImportPage() {
  return (
    <div className="grid">
      <section className="card">
        <h1>Import Sleep Data</h1>
        <p className="muted">All imports go through one normalization and duplicate-check pipeline.</p>
      </section>
      <ImportClient />
    </div>
  );
}
