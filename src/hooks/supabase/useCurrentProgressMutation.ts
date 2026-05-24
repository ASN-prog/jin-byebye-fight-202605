import { supabase } from "../../lib/supabase"
import { CURRENT_PROGRESS } from "./tables"

export const useGetCurrentProgressMutation = () => {
    const handleNextQuestion = async (next_question_id: number) => {
        const { error } = await supabase
            .from(CURRENT_PROGRESS)
            .update({
                question_id: next_question_id,
                phase: 1,
                is_senior_answered: false,
            })
            .eq("id", 1);

        if (error) {
            throw error;
        }
    }

    const handlePracticeComplete = async () => {
        const { error } = await supabase
            .from(CURRENT_PROGRESS)
            .update({
                question_id: 1,
                phase: 2,
            })
            .eq("id", 1);

        if (error) {
            throw error;
        }
    }

    const handleFinish = async () => {
        const { error } = await supabase
            .from(CURRENT_PROGRESS)
            .update({
                phase: 2,
            })
            .eq("id", 1);

        if (error) {
            throw error;
        }
    }

    return { handleNextQuestion, handlePracticeComplete, handleFinish };
}