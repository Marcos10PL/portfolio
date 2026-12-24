"use client";

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="pl">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeContent: "center",
          gap: 16,
          background: "#000",
          color: "#f4f0ff",
          font: "17px/1.6 system-ui, sans-serif",
          textAlign: "center",
        }}
      >
        <h1>Coś poszło nie tak · Something went wrong</h1>
        <p>
          <button onClick={reset}>Spróbuj ponownie · Try again</button>
        </p>
      </body>
    </html>
  );
}
