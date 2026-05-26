import {
    Accordion,
    Badge,
    Card,
    Group,
    Stack,
    Text,
    Title,
    Transition,
} from "@mantine/core";
import { useEffect, useMemo, useRef, useState } from "react";
import { useResultAnswersGet } from "../../hooks/supabase/useResultAnswersGet";
import { useUserContext } from "../contexts/useUserserContext";

type RankingItem = {
    rank: number;
    displayNames: string[];
    matchedCount: number;
};

export const Result = () => {
    const { answers = [] } = useResultAnswersGet();
    const { user } = useUserContext();

    const [step, setStep] = useState(0);
    const [firstPlaceText, setFirstPlaceText] = useState("");
    const [showFirstPlaceBadge, setShowFirstPlaceBadge] = useState(false);
    const firstPlaceAnimationStarted = useRef(false);

    const ranking = useMemo<RankingItem[]>(() => {
        const seniorAnswersByQuestionId = new Map<number, number>();

        answers.forEach((answer) => {
            if (answer.participants.is_senior) {
                seniorAnswersByQuestionId.set(answer.question_id, answer.choice_id);
            }
        });

        const participantMap = new Map<
            number,
            {
                participantId: number;
                displayName: string;
                matchedCount: number;
            }
        >();

        answers.forEach((answer) => {
            if (answer.participants.is_senior) return;

            if (!participantMap.has(answer.participant_id)) {
                participantMap.set(answer.participant_id, {
                    participantId: answer.participant_id,
                    displayName: answer.participants.display_name,
                    matchedCount: 0,
                });
            }

            const seniorChoiceId = seniorAnswersByQuestionId.get(answer.question_id);

            if (seniorChoiceId === answer.choice_id) {
                participantMap.get(answer.participant_id)!.matchedCount += 1;
            }
        });

        const sorted = Array.from(participantMap.values()).sort(
            (a, b) => b.matchedCount - a.matchedCount
        );

        const groupedByScore = sorted.reduce<RankingItem[]>((acc, item) => {
            const existing = acc.find((rank) => rank.matchedCount === item.matchedCount);

            if (existing) {
                existing.displayNames.push(item.displayName);
                return acc;
            }

            acc.push({
                rank: acc.length + 1,
                displayNames: [item.displayName],
                matchedCount: item.matchedCount,
            });

            return acc;
        }, []);

        return groupedByScore.filter((item) => item.rank <= 3);
    }, [answers]);

    const displayRanking = useMemo(() => {
        return [...ranking].reverse();
    }, [ranking]);

    useEffect(() => {
        const timers = [
            setTimeout(() => setStep(1), 500),
            setTimeout(() => setStep(2), 2000),
            setTimeout(() => setStep(3), 5500),
            setTimeout(() => setStep(4), 8200),
        ];

        return () => timers.forEach(clearTimeout);
    }, []);

    useEffect(() => {
        const firstPlace = ranking.find((r) => r.rank === 1);

        if (step < 3 || !firstPlace || firstPlaceAnimationStarted.current) return;

        firstPlaceAnimationStarted.current = true;

        const firstPlaceNameText = firstPlace.displayNames.join("、");

        let index = 0;
        let badgeTimer: ReturnType<typeof setTimeout>;

        const interval = setInterval(() => {
            index += 1;
            setFirstPlaceText(firstPlaceNameText.slice(0, index));

            if (index >= firstPlaceNameText.length) {
                clearInterval(interval);

                badgeTimer = setTimeout(() => {
                    setShowFirstPlaceBadge(true);
                }, 30);
            }
        }, 30);

        return () => {
            clearInterval(interval);
            clearTimeout(badgeTimer);
        };
    }, [step, ranking]);

    const groupedByQuestion = Object.values(
        answers.reduce<
            Record<
                number,
                {
                    questionId: number;
                    questionBody: string;
                    seniorChoiceBody?: string;
                    myChoiceBody?: string;
                    isMatched: boolean;
                    choices: Record<
                        number,
                        {
                            choiceBody: string;
                            count: number;
                            participants: string[];
                        }
                    >;
                }
            >
        >((acc, answer) => {
            if (!acc[answer.question_id]) {
                acc[answer.question_id] = {
                    questionId: answer.question_id,
                    questionBody: answer.questions?.body ?? "質問を取得できませんでした",
                    isMatched: false,
                    choices: {},
                };
            }

            if (answer.participants?.is_senior) {
                acc[answer.question_id].seniorChoiceBody =
                    answer.choices?.body ?? "未回答";
            }

            if (answer.participant_id === user?.id) {
                acc[answer.question_id].myChoiceBody =
                    answer.choices?.body ?? "未回答";
            }

            acc[answer.question_id].isMatched =
                !!acc[answer.question_id].seniorChoiceBody &&
                !!acc[answer.question_id].myChoiceBody &&
                acc[answer.question_id].seniorChoiceBody ===
                acc[answer.question_id].myChoiceBody;

            if (!acc[answer.question_id].choices[answer.choice_id]) {
                acc[answer.question_id].choices[answer.choice_id] = {
                    choiceBody: answer.choices?.body ?? "未取得の選択肢",
                    count: 0,
                    participants: [],
                };
            }

            acc[answer.question_id].choices[answer.choice_id].count += 1;
            acc[answer.question_id].choices[answer.choice_id].participants.push(
                answer.participants?.display_name ?? "名前未取得"
            );

            return acc;
        }, {})
    ).map((question) => ({
        ...question,
        choices: Object.values(question.choices),
    }));

    return (
        <Stack gap="lg">
            <Title order={2}>結果発表</Title>

            {displayRanking.map((rank, index) => {
                const place = rank.rank;
                const displayName = rank.displayNames.join("、");

                return (
                    <Transition
                        key={`${rank.rank}-${rank.matchedCount}`}
                        mounted={step >= index + 1}
                        transition="fade-up"
                        duration={700}
                    >
                        {(styles) => (
                            <Card withBorder radius="md" p="lg" style={styles}>
                                <Group justify="space-between">
                                    <Text fw={700} size="lg">
                                        第{place}位
                                    </Text>

                                    {place !== 1 ? (
                                        <Badge size="xl" variant="light">
                                            {rank.matchedCount}問一致
                                        </Badge>
                                    ) : (
                                        <Transition
                                            mounted={showFirstPlaceBadge}
                                            transition="pop"
                                            duration={500}
                                        >
                                            {(badgeStyles) => (
                                                <Badge
                                                    size="xl"
                                                    variant="light"
                                                    color="yellow"
                                                    style={badgeStyles}
                                                >
                                                    {rank.matchedCount}問一致
                                                </Badge>
                                            )}
                                        </Transition>
                                    )}
                                </Group>

                                {place === 1 ? (
                                    <Group>
                                        <Text mt="sm" size="xl" fw={700}>
                                            {firstPlaceText}
                                        </Text>
                                        <Text mt="sm" size="lg" fw={300}>
                                            clone of hashimoto jin👑
                                        </Text>
                                    </Group>
                                ) : (
                                    <Text mt="sm" size="xl" fw={700}>
                                        {displayName}
                                    </Text>
                                )}
                            </Card>
                        )}
                    </Transition>
                );
            })}

            <Transition mounted={step >= 4} transition="fade-up" duration={700}>
                {(styles) => (
                    <Stack gap="lg" style={styles}>
                        <Text>みんなの回答</Text>

                        {groupedByQuestion.map((question) => (
                            <Card key={question.questionId} withBorder radius="md" p="lg">
                                <Stack gap="sm">
                                    <Text fw={700}>{question.questionBody}</Text>

                                    <Group gap="xs">
                                        <Badge variant="light" color="blue">
                                            先輩: {question.seniorChoiceBody ?? "未回答"}
                                        </Badge>

                                        <Badge
                                            variant="light"
                                            color={question.isMatched ? "green" : "red"}
                                        >
                                            あなた: {question.myChoiceBody ?? "未回答"}
                                        </Badge>

                                        <Badge color={question.isMatched ? "green" : "red"}>
                                            {question.isMatched ? "一致" : "不一致"}
                                        </Badge>
                                    </Group>

                                    <Accordion variant="contained" radius="md">
                                        {question.choices.map((choice) => (
                                            <Accordion.Item
                                                key={choice.choiceBody}
                                                value={`${question.questionId}-${choice.choiceBody}`}
                                            >
                                                <Accordion.Control>
                                                    <Group justify="space-between" pr="md">
                                                        <Text>{choice.choiceBody}</Text>
                                                        <Badge variant="light">
                                                            {choice.count}人
                                                        </Badge>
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
                        ))}
                    </Stack>
                )}
            </Transition>
        </Stack>
    );
};