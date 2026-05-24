import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { ANSWERS } from "./tables";
import type { ResultAnswerGetResponse } from "../../dto/answer.dto";

export const useResultAnswersGet = () => {
    const [answers, setAnswers] = useState<ResultAnswerGetResponse[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    const fetchAnswers = useCallback(async () => {
        setLoading(true);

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
            is_senior,
            is_developer
        ),
        choices (
            id,
            question_id,
            choice_no,
            body
        ),
        questions!inner (
            id,
            question_no,
            body,
            is_practice
        )
    `)
            .eq("questions.is_practice", false)
            .order("question_id", { ascending: true });

        if (error) {
            console.error(error);
            setAnswers([]);
        } else {
            setAnswers((data ?? []) as unknown as ResultAnswerGetResponse[]);
        }

        setLoading(false);
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchAnswers();
        }, 0);

        return () => clearTimeout(timer);
    }, [fetchAnswers]);

    return {
        answers,
        loading,
        mutate: fetchAnswers,
    };
};