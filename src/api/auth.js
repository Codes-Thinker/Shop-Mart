import { apiRequest } from "./client";

export function registerUser({ name, email, password }) {
    return apiRequest("/auth/register", {
        method: "POST",
        body: { name, email, password },
    });
}

export function loginUser({ email, password }) {
    return apiRequest("/auth/login", {
        method: "POST",
        body: { email, password },
    });
}

export function logoutUser(token) {
    return apiRequest("/auth/logout", {
        method: "POST",
        token,
    });
}

export function refreshSession(refreshToken) {
    return apiRequest("/auth/refresh-token", {
        method: "POST",
        body: { refreshToken },
    });
}

export function getMe(request) {
    return request("/auth/me");
}
export function saveProfile(request, body) {
    return request("/auth/update-profile", {
        method: "PUT",
        body
    });
}
