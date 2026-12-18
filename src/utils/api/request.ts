const API_BASE = "/api";

function getToken(): string | null {
  try {
    return localStorage.getItem("jomasio_token");
  } catch {
    return null;
  }
}

/** Único ponto de fetch: monta o Bearer e uniformiza erros de rede/HTTP. */
export async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Não foi possível conectar ao servidor");
  }

  let json: unknown;
  try {
    json = await res.json();
  } catch {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Erro ${res.status}: servidor indisponível`);
  }

  if (!res.ok) {
    throw new Error(
      (json as Record<string, string>)?.error || "Erro na requisição",
    );
  }

  return json as T;
}
