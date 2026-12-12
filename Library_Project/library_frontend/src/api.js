const API_BASE_URL = 'http://127.0.0.1:8000';

let refreshPromise = null;

// Clear Login Session
function clearSession() {
    localStorage.removeItem('user');
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
}

// Refresh Access Token
async function refreshAccessToken(refreshToken) {

    if (!refreshPromise) {
        refreshPromise = (async () => {
            try {
                const response = await fetch(
                    `${API_BASE_URL}/api/accounts/token/refresh/`,
                    {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            refresh: refreshToken
                        })
                    }
                );

                const data = await response.json();

                if (!response.ok || !data.access) {
                    throw new Error('Session Expired!');
                }

                localStorage.setItem('access', data.access);

                return data.access;

            } catch (error) {
                clearSession();
                throw error;

            } finally {
                refreshPromise = null;
            }
        })();
    }

    return refreshPromise;
}


// Authenticated API Request
export async function authFetch(url, options = {}) {

    let token = localStorage.getItem('access');
    const refreshToken = localStorage.getItem('refresh');

    if (!token || !refreshToken) {
        clearSession();
        throw new Error('Please Login Again!');
    }

    // First API Request
    const headers = new Headers(options.headers || {});

    headers.set('Authorization', `Bearer ${token}`);

    let response = await fetch(url, {
        ...options,
        headers
    });

    // Access Token Expired
    if (response.status === 401) {

        try {
            token = await refreshAccessToken(refreshToken);

        } catch {
            throw new Error('Session Expired! Please Login Again.');
        }

        // Retry Original API Request
        const newHeaders = new Headers(options.headers || {});

        newHeaders.set('Authorization', `Bearer ${token}`);

        response = await fetch(url, {
            ...options,
            headers: newHeaders
        });

        // Retry Failed
        if (response.status === 401) {
            clearSession();

            throw new Error('Session Expired! Please Login Again.');
        }
    }

    return response;
}