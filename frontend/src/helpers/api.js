import axios from "axios";

const BASE = `${import.meta.env.VITE_REACT_APP_BACKEND_BASEURL}/api/data`;
const auth = (user) => ({ headers: { Authorization: `Bearer ${user.token}` } });

/** Grouped survey counts for the chosen filters (never individual responses). */
export const fetchSurvey = (user, filters) =>
  axios.post(`${BASE}/survey`, { filters }, auth(user)).then((r) => r.data);

/** Summary file for another data source: "ari", "overton" or "speeches". */
export const fetchSource = (user, source) =>
  axios.get(`${BASE}/${source}`, auth(user)).then((r) => r.data);

export const errorMessage = (error) =>
  error.response?.status === 401
    ? "Your login has expired. Please log out and log in again." // [CONFIGURABLE_TEXT]
    : "The data could not be loaded. Please try again in a minute."; // [CONFIGURABLE_TEXT]
