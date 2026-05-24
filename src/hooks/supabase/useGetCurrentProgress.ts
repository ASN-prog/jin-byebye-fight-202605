import type { CurrentProgressGetResponse } from "../../dto/currentProgress.dto";
import { supabase } from "../../lib/supabase";
import { CURRENT_PROGRESS } from "./tables";

import { useCallback, useEffect, useState } from "react";

export const useGetCurrentProgress = () => {
    const [currentProgress, setCurrentProgress] = useState<CurrentProgressGetResponse>();
    const [loading, setLoading] = useState<boolean>(true);

    const fetchCurrentProgress = useCallback(async () => {
        try {
            const { data, error } = await supabase
                .from(CURRENT_PROGRESS)
                .select("*");

            if (error) throw error;

            setCurrentProgress(data?.[0]);
        } finally {
            setLoading(false);
        }
    }, []);

    const mutate = useCallback(async () => {
        setLoading(true);
        await fetchCurrentProgress();
    }, [fetchCurrentProgress]);

    useEffect(() => {
        fetchCurrentProgress();
    }, [fetchCurrentProgress]);

    return {
        currentProgress,
        loading,
        mutate,
    };
};