import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { ANSWERS } from "./tables";
import type { PracticeAnswersGetResponse } from "../../dto/answer.dto";

export const usePracticeAnswersGet = () => {
    const [answers, setAnswers] = useState<PracticeAnswersGetResponse[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    const fetchAnswers = useCallback(async () => {
        try {
            const { data, error } = await supabase
                .from(ANSWERS)
                .select(`
                    id,
                    participant_id,
                    question_id,
                    choice_id,
                    answered_at,
                    participants (
                        id,
                        display_name,
                        is_senior
                    ),
                    choices (
                        id,
                        body,
                        choice_no
                    )
                `)
                .eq("question_id", 1);

            if (error) {
                throw error;
            }

            setAnswers((data ?? []) as unknown as PracticeAnswersGetResponse[]);
        } finally {
            setLoading(false);
        }
    }, []);

    const mutate = useCallback(async () => {
        setLoading(true);
        await fetchAnswers();
    }, [fetchAnswers]);

    useEffect(() => {
        fetchAnswers();
    }, [fetchAnswers]);

    return {
        answers,
        loading,
        mutate,
    };
};