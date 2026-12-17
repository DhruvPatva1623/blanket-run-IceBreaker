type ActionResponse = {
  data?: { ok: boolean; code?: string | null; message?: string | null } | null;
  errors?: { message: string }[];
};

export type Outcome = { ok: boolean; code?: string; message: string };

/**
 * Every custom mutation returns ActionResult. Expected failures (for example
 * ALREADY_TAKEN) come back as ok=false with a readable message; unexpected
 * ones come back as GraphQL errors. Fold both into one shape for the UI.
 */
export async function runAction(call: Promise<ActionResponse>): Promise<Outcome> {
  try {
    const { data, errors } = await call;
    if (errors?.length || !data) return { ok: false, message: errors?.[0]?.message ?? "Something went wrong." };
    return { ok: data.ok, code: data.code ?? undefined, message: data.message ?? (data.ok ? "Done." : "Failed.") };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Network error. Try again." };
  }
}
