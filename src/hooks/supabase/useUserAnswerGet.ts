import type { UserAnswerGetResponse } from "../../dto/answer.dto";
import { supabase } from "../../lib/supabase";
import { ANSWERS } from "./tables";

import { useCallback, useEffect, useState } from "react";

export const useUserAnswerGet = (participant_id?: number, question_id?: number) => {
    const [userAnswer, setUserAnswer] = useState<UserAnswerGetResponse>();
    const [loading, setLoading] = useState<boolean>(true);

    const fetchUserAnswers = useCallback(async () => {
        if (!participant_id || !question_id) {
            console.log({
                participant_id,
                question_id,
            });
            return;
        }
        try {
            const { data, error } = await supabase
                .from(ANSWERS)
                .select(`*`)
                .eq("participant_id", participant_id)
                .eq("question_id", question_id);

            if (error) throw error;

            setUserAnswer(data?.[0]);
        } finally {
            setLoading(false);
        }
    }, [participant_id, question_id]);

    const mutate = useCallback(async () => {
        setLoading(true);
        await fetchUserAnswers();
    }, [fetchUserAnswers]);

    useEffect(() => {
        fetchUserAnswers();
    }, [fetchUserAnswers]);

    return {
        userAnswer,
        loading,
        mutate,
    };
};