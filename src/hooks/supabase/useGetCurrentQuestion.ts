import type { Choice } from "../../dto/choice.dto";
import type { CurrentQuestionGetResponse } from "../../dto/currentProgress.dto";
import { supabase } from "../../lib/supabase";
import { ANSWERS, CURRENT_PROGRESS } from "./tables";

import { useCallback, useEffect, useState } from "react";

export const useGetCurrentQuestion = () => {
    const [currentQuestion, setCurrentQuestion] = useState<CurrentQuestionGetResponse>();
    const [loading, setLoading] = useState<boolean>(true);

    const fetchCurrentQuestion = useCallback(async () => {
        try {
            const { data, error } = await supabase
                .from(CURRENT_PROGRESS)
                .select(`
                                            question_id,
                                            phase,
                                            is_senior_answered,
                                            questions (
                                                question_no,
                                                body,
                                                is_practice,
                                                choices (
                                                    id,
                                                    question_id,
                                                    choice_no,
                                                    body
                                                )
                                            )
                                        `)
                .eq("id", 1)
                .single();

            if (error) throw error;

            const currentQuestionId = data.question_id;

            const { count } = await supabase
                .from(ANSWERS)
                .select("*", { count: "exact", head: true })
                .eq("question_id", currentQuestionId);

            const question = data.questions as unknown as {
                question_no: number;
                body: string;
                is_practice: boolean;
                choices?: Choice[];
            }

            setCurrentQuestion({
                question_id: data.question_id,
                phase: data.phase,
                is_senior_answered: data.is_senior_answered,
                question_no: question.question_no,
                question_body: question.body,
                is_practice: question.is_practice,
                choices: question.choices ?? [],
                answer_count: count,
            });
        } finally {
            setLoading(false);
        }
    }, []);

    const mutate = useCallback(async () => {
        setLoading(true);
        await fetchCurrentQuestion();
    }, [fetchCurrentQuestion]);

    useEffect(() => {
        fetchCurrentQuestion();
    }, [fetchCurrentQuestion]);

    return {
        currentQuestion,
        loading,
        mutate,
    };
};