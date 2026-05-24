import type { ParticipantGetResponse } from "../../dto/participant.dto";
import { supabase } from "../../lib/supabase";
import { PARTICIPANTS } from "./tables";

import { useCallback, useEffect, useState } from "react";

export const useGetParticipant = (accessToken: string) => {
    const [participant, setParticipant] = useState<ParticipantGetResponse>();
    const [loading, setLoading] = useState<boolean>(true);

    const fetchParticipant = useCallback(async () => {
        try {
            const { data, error } = await supabase
                .from(PARTICIPANTS)
                .select("*")
                .eq("access_token", accessToken)
                .single();

            if (error) throw error;

            setParticipant(data);
        } finally {
            setLoading(false);
        }
    }, [accessToken]);

    const mutate = useCallback(async () => {
        setLoading(true);
        await fetchParticipant();
    }, [fetchParticipant]);

    useEffect(() => {
        fetchParticipant();
    }, [fetchParticipant]);

    return {
        participant,
        loading,
        mutate,
    };
};