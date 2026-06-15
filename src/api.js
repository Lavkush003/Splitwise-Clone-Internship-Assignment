// Central API base URL — reads from env variable at build time.
// In production, set VITE_API_URL to your deployed backend URL.
// Example: https://fairsplit-backend.onrender.com
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default API_BASE;
