const BASE_URL = import.meta.env.VITE_API_URL;

export async function apiRequest(path, { method = 'GET', body, token} = {}) {
    const res = await fetch(`${BASE_URL}${path}`, {
        method,
        headers: {
            ...(body && { "Content-Type": "application/json" }),
            ...(token &&  {"Authorization":`Bearer ${token}` }),
        },
        body: body ? JSON.stringify(body) : undefined,
    });

    const json = await res.json().catch(() => ({}));

    if (!res.ok || json.success === false) {
        const error = new Error(json.message || 'API request failed');
        error.status = res.status;
        throw error;
    }
    return json;
} 