"use client";

import { useState, type FormEvent } from "react";

import { ImportStatus } from "@/components/import-status";

type Status = {
  status: "idle" | "accepted" | "rejected";
  message?: string;
};

const initialStatus: Status = { status: "idle" };

export function ImportClient() {
  const [manualStatus, setManualStatus] = useState<Status>(initialStatus);
  const [fileStatus, setFileStatus] = useState<Status>(initialStatus);

  function handleManualSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitManual(new FormData(event.currentTarget));
  }

  function handleFileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitFile(new FormData(event.currentTarget));
  }

  async function submitManual(formData: FormData) {
    setManualStatus(initialStatus);
    const payload = {
      sleepStart: formData.get("sleepStart"),
      sleepEnd: formData.get("sleepEnd"),
      stageTotals: {
        awake: Number(formData.get("awake") ?? 0),
        light: Number(formData.get("light") ?? 0),
        deep: Number(formData.get("deep") ?? 0),
        rem: Number(formData.get("rem") ?? 0),
      },
      notes: formData.get("notes") || null,
      timezone: null,
    };

    const response = await fetch("/api/import/manual", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = (await response.json()) as { message?: string };
    if (response.ok) {
      setManualStatus({ status: "accepted", message: "Manual entry imported." });
      return;
    }

    setManualStatus({ status: "rejected", message: data.message ?? "Manual import failed." });
  }

  async function submitFile(formData: FormData) {
    setFileStatus(initialStatus);
    const payload = {
      filename: formData.get("filename"),
      contents: formData.get("contents"),
    };

    const response = await fetch("/api/import/file", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = (await response.json()) as { message?: string };
    if (response.ok) {
      setFileStatus({ status: "accepted", message: "File import accepted." });
      return;
    }

    setFileStatus({ status: "rejected", message: data.message ?? "File import failed." });
  }

  return (
    <div className="grid">
      <section className="card">
        <h2>Manual Entry</h2>
        <form onSubmit={handleManualSubmit} className="form-row">
          <input name="sleepStart" aria-label="sleep start" placeholder="2026-03-18T22:00:00Z" />
          <input name="sleepEnd" aria-label="sleep end" placeholder="2026-03-19T06:00:00Z" />
          <input name="awake" aria-label="awake" placeholder="Awake minutes" defaultValue="20" />
          <input name="light" aria-label="light" placeholder="Light minutes" defaultValue="220" />
          <input name="deep" aria-label="deep" placeholder="Deep minutes" defaultValue="120" />
          <input name="rem" aria-label="rem" placeholder="REM minutes" defaultValue="120" />
          <textarea name="notes" aria-label="notes" placeholder="Optional notes" />
          <button type="submit">Import manual session</button>
        </form>
        <ImportStatus status={manualStatus.status} message={manualStatus.message} />
      </section>

      <section className="card">
        <h2>File Import</h2>
        <form onSubmit={handleFileSubmit} className="form-row">
          <input name="filename" aria-label="filename" placeholder="generic-sleep.json" />
          <textarea name="contents" aria-label="contents" rows={8} placeholder='{"sleepStart":"..."}' />
          <button type="submit">Import file</button>
        </form>
        <ImportStatus status={fileStatus.status} message={fileStatus.message} />
      </section>
    </div>
  );
}
