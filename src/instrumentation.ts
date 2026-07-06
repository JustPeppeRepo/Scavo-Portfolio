export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    // Valida le env vars all'avvio del server
    await import("@/lib/env");
  }
}
