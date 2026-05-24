import { useSearchParams } from "react-router-dom";
import { useGetParticipant } from "../../hooks/supabase/useGetParticipant";
import { useMemo } from "react";
import { UserContext } from "./useUserserContext";

type UserProviderProps = {
    children: React.ReactElement;
}

export const UserProvider = ({ children }: UserProviderProps) => {
    const [sertiParams] = useSearchParams();
    const accessToken = sertiParams.get('access_token');
    const { participant: user, loading } = useGetParticipant(accessToken ?? "");
    const value = useMemo(() => ({ user, loading }), [user, loading]);
    return (
        <UserContext.Provider value={value}>
            {children}
        </UserContext.Provider>
    )
};