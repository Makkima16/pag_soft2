// services/auth.ts
const API_BASE = process.env.NEXT_PUBLIC_API_AUTH!;

async function handleRequest(endpoint: string, body: Record<string, unknown>) {
	const res = await fetch(`${API_BASE}${endpoint}`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(body),
	});

	if (!res.ok) {
		const errorData = await res.json().catch(() => ({}));
		// Lanza un error para que TanStack Query lo capture.
		throw new Error(errorData.message || 'Error en la solicitud');
	}

	return res.json();
}

export async function loginWithEmail(email: string, password: string) {
    return handleRequest('/auth/login/email', { email, password });
}

// No es necesario modificar las otras funciones si siguen el mismo patrón.
export async function loginWithSMS(email: string, password: string) {
    return handleRequest('/auth/login/sms', { email, password });
}

export async function verifyCode(email: string, code: string) {
    return handleRequest('/auth/verify', { email, code });
}