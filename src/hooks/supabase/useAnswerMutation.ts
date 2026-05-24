import { notifications } from "@mantine/notifications";
import { supabase } from "../../lib/supabase";
import { ANSWERS, CURRENT_PROGRESS } from "./tables";

export const useAnswerMutation = () => {
    const handleAnswer = async (participantId: number, questionId: number, choiceId: number) => {
        const { error } = await supabase
            .from(ANSWERS)
            .upsert(
                {
                    participant_id: participantId,
                    question_id: questionId,
                    choice_id: choiceId,
                    answered_at: new Date().toISOString(),
                },
                {
                    onConflict: "participant_id,question_id",
                }
            )
            .select()
            .single();

        if (error) {
            notifications.show({
                title: '保存失敗',
                message: error.message,
                color: 'red',
            });
            return;
        }

        if (participantId === 1) {
            // 仁さんが回答したときは、その状況も保存する
            const { error: currentQuestionError } = await supabase
                .from(CURRENT_PROGRESS)
                .update({ is_senior_answered: true })
                .eq("id", 1);

            if (currentQuestionError) {
                notifications.show({
                    title: '保存失敗',
                    message: currentQuestionError.message,
                    color: 'red',
                });
                return;
            }
        }

        notifications.show({
            title: '回答完了',
            message: '回答を保存しました',
            color: 'green',
        });
    }

    return { handleAnswer };
}