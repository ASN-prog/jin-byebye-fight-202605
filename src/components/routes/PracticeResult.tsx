import { Card, Group, Stack, Text, Title, Badge, Accordion } from "@mantine/core";
import { usePracticeAnswersGet } from "../../hooks/supabase/usePracticeAnswersGet";
import { useUserContext } from "../contexts/useUserserContext";
import { NextAnswerButton } from "../answer/NextAnswerButton";
import { useGetCurrentQuestion } from "../../hooks/supabase/useGetCurrentQuestion";
import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

export const PracticeResult = () => {
    const { user } = useUserContext();
    const [searchParams] = useSearchParams();
    const accessToken = searchParams.get("access_token");
    const navigate = useNavigate();
    const { answers = [] } = usePracticeAnswersGet();
    const { currentQuestion, mutate: currentQuestionMutate } = useGetCurrentQuestion();

    useEffect(() => {
        const interval = setInterval(() => {
            currentQuestionMutate();
        }, 2000);

        // アンマウント時に解除
        return () => clearInterval(interval);
    }, [currentQuestionMutate]);

    // 現在の問題が練習問題かつphase:2になっていたら練習問題の結果ページへ移行
    useEffect(() => {
        if (
            currentQuestion?.question_id === 2 &&
            currentQuestion?.phase === 1
        ) {
            navigate(`/answer?access_token=${accessToken}`);
        }
    }, [navigate, accessToken, currentQuestion?.question_id, currentQuestion?.phase]);

    const seniorAnswer = answers.find(
        (answer) => answer.participants?.is_senior
    );

    const myAnswer = answers.find(
        (answer) => answer.participant_id === user?.id
    );

    const grouped = Object.values(
        answers.reduce<
            Record<
                number,
                {
                    body: string;
                    count: number;
                    participants: string[];
                }
            >
        >((acc, answer) => {
            if (!acc[answer.choice_id]) {
                acc[answer.choice_id] = {
                    body: answer.choices.body,
                    count: 0,
                    participants: [],
                };
            }

            acc[answer.choice_id].count += 1;
            acc[answer.choice_id].participants.push(answer.participants.display_name);

            return acc;
        }, {})
    );

    const isMatched =
        !!seniorAnswer && !!myAnswer && seniorAnswer.choice_id === myAnswer.choice_id;

    return (
        <Stack gap="lg">
            <Title order={2}>練習問題 結果発表</Title>

            <Card withBorder radius="md" p="lg">
                <Text fw={700}>先輩の回答</Text>
                <Badge size="lg" variant="light">
                    {seniorAnswer?.choices?.body ?? "未回答"}
                </Badge>
            </Card>

            <Card withBorder radius="md" p="lg">
                <Text fw={700}>あなたの回答</Text>
                <Group>
                    <Badge size="lg" color={isMatched ? "green" : "red"} variant="light">
                        {myAnswer?.choices?.body ?? "未回答"}
                    </Badge>
                    <Text fw={700}>{isMatched ? "一致" : "不一致"}</Text>
                </Group>
            </Card>

            <Card withBorder radius="md" p="lg">
                <Stack gap="sm">
                    <Text fw={700}>みんなの回答</Text>

                    <Accordion variant="contained" radius="md">
                        {grouped.map((choice) => (
                            <Accordion.Item key={choice.body} value={choice.body}>
                                <Accordion.Control>
                                    <Group justify="space-between" pr="md">
                                        <Text>{choice.body}</Text>
                                        <Badge variant="light">{choice.count}人</Badge>
                                    </Group>
                                </Accordion.Control>

                                <Accordion.Panel>
                                    <Stack gap="xs">
                                        {choice.participants.map((name) => (
                                            <Text key={name} size="sm">
                                                {name}
                                            </Text>
                                        ))}
                                    </Stack>
                                </Accordion.Panel>
                            </Accordion.Item>
                        ))}
                    </Accordion>
                </Stack>
            </Card>

            {user?.is_developer && (
                <NextAnswerButton current_question_id={1}></NextAnswerButton>
            )}
        </Stack>
    );
};