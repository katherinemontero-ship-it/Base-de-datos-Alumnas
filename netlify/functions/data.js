// Netlify Function (formato clasico) - mas simple y rapido de construir.
// Guarda y lee los datos del tracker usando Netlify Blobs (incluido gratis,
// sin Supabase ni cuentas externas).

const { getStore } = require("@netlify/blobs");

const ALLOWED_KEYS = new Set(["clients", "notes"]);

exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  const key = event.queryStringParameters && event.queryStringParameters.key;

  if (!key || !ALLOWED_KEYS.has(key)) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: "Parametro 'key' invalido. Usa 'clients' o 'notes'." }),
    };
  }

  try {
    const store = getStore("bookingkoala-tracker");

    if (event.httpMethod === "GET") {
      const value = await store.get(key);
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ key, value: value === null ? null : value }),
      };
    }

    if (event.httpMethod === "POST") {
      const parsed = JSON.parse(event.body || "{}");
      if (typeof parsed.value !== "string") {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: "El campo 'value' debe ser un string." }),
        };
      }
      await store.set(key, parsed.value);
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ key, ok: true }),
      };
    }

    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: "Metodo no soportado." }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "Error interno", detail: String(err && err.message ? err.message : err) }),
    };
  }
};
