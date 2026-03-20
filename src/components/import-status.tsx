type ImportStatusProps = {
  status: "idle" | "accepted" | "rejected";
  message?: string;
};

export function ImportStatus({ status, message }: ImportStatusProps) {
  if (status === "idle") {
    return null;
  }

  return (
    <p className={status === "accepted" ? "muted" : "error"} role="status">
      {message}
    </p>
  );
}
