
import type { Choice } from "../../dto/choice.dto";
import { Card, Group, Text } from "@mantine/core";
import { useAnswerMutation } from "../../hooks/supabase/useAnswerMutation";
import { useUserContext } from "../contexts/useUserserContext";
import { notifications } from "@mantine/notifications";

type ChoiceCardProps = {
    choice: Choice;
    isUserAnswer: boolean;
    answerMutate: () => void;
}

export const ChoiceCard = ({ choice, isUserAnswer, answerMutate }: ChoiceCardProps) => {
    const { user } = useUserContext();
    const { handleAnswer } = useAnswerMutation();
    return (
        <>
            <Card
                withBorder
                radius="lg"
                p="lg"
                onClick={async () => {
                    if (!choice?.id || !user?.id || !choice?.question_id) {
                        notifications.show({
                            title: '回答できません',
                            message: 'ユーザー・質問・選択肢の情報が不足しています',
                            color: 'red',
                        });
                        return;
                    }
                    await handleAnswer(user.id, choice.question_id, choice.id);
                    answerMutate();
                }}
                style={{
                    cursor: "pointer",
                    transition: "0.15s",
                    borderWidth: isUserAnswer ? 2 : 1,
                    borderColor: isUserAnswer
                        ? "var(--mantine-color-blue-6)"
                        : "var(--mantine-color-gray-3)",
                    backgroundColor: isUserAnswer
                        ? "var(--mantine-color-blue-0)"
                        : "white",
                }}
            >
                <Group justify="space-between">
                    <Text fw={isUserAnswer ? 700 : 500} size="lg">
                        {choice.body}
                    </Text>
                </Group>
            </Card>
        </>
    )
}