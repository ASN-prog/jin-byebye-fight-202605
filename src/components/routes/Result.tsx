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

export const Result = () => {
    const { answers = [] } = useResultAnswersGet();
    const { user } = useUserContext();
    const [firstPlaceText, setFirstPlaceText] = useState("");
    const [showFirstPlaceBadge, setShowFirstPlaceBadge] = useState(false);
    const firstPlaceAnimationStarted = useRef(false);

    const ranking = useMemo(() => {
        const baseRanking = Object.values(
            answers.reduce<
                Record<
                    number,
                    {
                        participantId: number;
                        displayName: string;
                        matchedCount: number;
                    }
                >
            >((acc, answer) => {
                if (answer.participants.is_senior) return acc;

                if (!acc[answer.participant_id]) {
                    acc[answer.participant_id] = {
                        participantId: answer.participant_id,
                        displayName: answer.participants.display_name,
                        matchedCount: 0,
                    };
                }

                const seniorAnswer = answers.find(
                    (a) =>
                        a.question_id === answer.question_id &&
                        a.participants.is_senior
                );

                if (seniorAnswer?.choice_id === answer.choice_id) {
                    acc[answer.participant_id].matchedCount += 1;
                }

                return acc;
            }, {})
        ).sort((a, b) => b.matchedCount - a.matchedCount);

        const groupedRanking: {
            rank: number;
            displayName: string;
            matchedCount: number;
        }[] = [];

        baseRanking.forEach((item, index) => {
            const prev = baseRanking[index - 1];
            const rank =
                prev && prev.matchedCount === item.matchedCount
                    ? groupedRanking[groupedRanking.length - 1].rank
                    : index + 1;

            const existing = groupedRanking.find(
                (r) => r.matchedCount === item.matchedCount
            );

            if (existing) {
                existing.displayName += `, ${item.displayName}`;
            } else {
                groupedRanking.push({
                    rank,
                    displayName: item.displayName,
                    matchedCount: item.matchedCount,
                });
            }
        });

        return groupedRanking.filter((r) => r.rank <= 3);
    }, [answers]);

    const displayRanking = useMemo(() => {
        return ranking.toReversed();
    }, [ranking]);

    const [step, setStep] = useState(0);

    useEffect(() => {
        const timers = [
            setTimeout(() => setStep(1), 500),   // 3位
            setTimeout(() => setStep(2), 2000),  // 2位
            setTimeout(() => setStep(3), 3500),  // 1位
            setTimeout(() => setStep(4), 5200),  // 問題別結果
        ];

        return () => timers.forEach(clearTimeout);
    }, []);

    useEffect(() => {
        const firstPlace = ranking.find((r) => r.rank === 1);

        if (step < 3 || !firstPlace || firstPlaceAnimationStarted.current) return;

        firstPlaceAnimationStarted.current = true;

        let index = 0;
        let badgeTimer: ReturnType<typeof setTimeout>;

        const timer = setTimeout(() => {
            setFirstPlaceText("");
            setShowFirstPlaceBadge(false);

            const interval = setInterval(() => {
                index += 1;
                setFirstPlaceText(firstPlace.displayName.slice(0, index));

                if (index >= firstPlace.displayName.length) {
                    clearInterval(interval);

                    badgeTimer = setTimeout(() => {
                        setShowFirstPlaceBadge(true);
                    }, 400);
                }
            }, 120);
        }, 0);

        return () => {
            clearTimeout(timer);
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
                                        <Transition mounted={showFirstPlaceBadge} transition="pop" duration={500}>
                                            {(badgeStyles) => (
                                                <Badge size="xl" variant="light" color="yellow" style={badgeStyles}>
                                                    {rank.matchedCount}問一致
                                                </Badge>
                                            )}
                                        </Transition>
                                    )}
                                </Group>

                                {place === 1 ?
                                    (<Group>
                                        <Text mt="sm" size="xl" fw={700}>{firstPlaceText}</Text>
                                        <Text mt="sm" size="l" fw={30}>clone of hashimoto jin👑</Text>
                                    </Group>) : (
                                        <Text mt="sm" size="xl" fw={700}>
                                            {rank.displayName}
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

                                        <Badge variant="light" color={question.isMatched ? "green" : "red"}>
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
                        ))}
                    </Stack>
                )}
            </Transition>
        </Stack>
    );
};