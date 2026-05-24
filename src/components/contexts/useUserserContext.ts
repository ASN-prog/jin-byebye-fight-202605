import { createContext, useContext } from "react";
import type { ParticipantGetResponse } from "../../dto/participant.dto";

type UserContextValue = {
    user: ParticipantGetResponse | undefined;
    loading: boolean;
};

export const UserContext = createContext<UserContextValue | undefined>(undefined);

export const useUserContext = () => {
    const context = useContext(UserContext);

    if (!context) {
        throw new Error("useUserContext must be used within UserProvider");
    }

    return context;
};