import {
    useState,
    useEffect
} from "react";

import { AuthContext } from "./authContextCore";
import {
    login,
    register,
    logout,
    getCurrentUser
} from "../services/authServices";
// import axios from "axios";

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadUser = async () => {
            try {
                const userData = await getCurrentUser();
                setUser(userData.user);
            } catch {
                setUser(null);
            }finally{
                setLoading(false);
            }
        };
        loadUser();
    }, []);

    const handleLogin = async ({ email, password }) => {
        const response = await login(email, password);
        setUser(response.user);
        return response.user;
    };

    const handleRegister = async ({ name, email, password }) => {
        const response = await register(name, email, password);
        setUser(response.user);
        return response.user;
    };

    const handleLogout = async () => {
        await logout();
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login: handleLogin, register: handleRegister, logout: handleLogout }}>
            {children}
        </AuthContext.Provider>
    );
};