export async function withTimeout<T>(
  promise: Promise<T>,
  ms: number
): Promise<T | "timeout"> {
  let timer: ReturnType<typeof setTimeout> | undefined;

  try {
    const result = await Promise.race([
      promise.then((value) => ({ status: "ok" as const, value })),
      new Promise<{ status: "timeout" }>((resolve) => {
        timer = setTimeout(() => resolve({ status: "timeout" }), ms);
      }),
    ]);

    return result.status === "ok" ? result.value : "timeout";
  } finally {
    if (timer) clearTimeout(timer);
  }
}
