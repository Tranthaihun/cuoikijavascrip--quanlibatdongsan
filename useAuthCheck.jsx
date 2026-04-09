import { useAuth0 } from '@auth0/auth0-react';
import { toast } from "react-toastify";
import { useCallback } from 'react';

const useAuthCheck = () => {
    const { isAuthenticated } = useAuth0();

    const validateLogin = useCallback(() => {
        if (!isAuthenticated) {
            toast.error("🚨 You must be logged in to perform this action!", { position: "bottom-right" });
            return false;
        }
        return true;
    }, [isAuthenticated]);

    return { validateLogin };
};

export default useAuthCheck;
