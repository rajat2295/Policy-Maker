import { useAuthContext } from "./useAuthContext";
import { useState } from "react";
export const useLogin = () => {
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(null);
  const { dispatch } = useAuthContext();
  const loginWithGoogle = async (credToken) => {
    setIsLoading(true);
    setError(null);
    // send Google's signed token to the server, which checks it and reads the email
    const response = await fetch(
      `${import.meta.env.VITE_REACT_APP_BACKEND_BASEURL}/api/user/verifyEmail`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ credential: credToken }),
      }
    );
    const json = await response.json();
    if (response.ok) {
      // save the user to local storage
      localStorage.setItem("user", JSON.stringify(json));
      // update the auth context
      dispatch({ type: "LOGIN", payload: json });
    } else {
      setError(json.error);
    }
    setIsLoading(false);
    return json;
  };
  const login = async (email, password) => {
    setIsLoading(true);
    setError(null);
    const response = await fetch(
      `${import.meta.env.VITE_REACT_APP_BACKEND_BASEURL}/api/user/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      }
    );
    const json = await response.json();
    if (response.ok) {
      // save the user to local storage
      localStorage.setItem("user", JSON.stringify(json));
      // update the auth context
      dispatch({ type: "LOGIN", payload: json });
    } else {
      setError(json.error);
    }
    setIsLoading(false);
    return json;
  };

  return { login, isLoading, error, loginWithGoogle };
};
