import { Group, Pill, Stack, Text, Title } from "@mantine/core"
import { useGetCurrentQuestion } from "../../hooks/supabase/useGetCurrentQuestion"
import { useUserAnswerGet } from "../../hooks/supabase/useUserAnswerGet";
import { useUserContext } from "../contexts/useUserserContext";
import { ChoiceCard } from "../answer/ChoiceCard";
import { useEffect } from "react";
import { PracitceResultButton } from "../answer/PracticeResultButton";
import { NextAnswerButton } from "../answer/NextAnswerButton";
import { useNavigate, useSearchParams } from "react-router-dom";

export const Answer = () => {
    const [searchParams] = useSearchParams();
    const accessToken = searchParams.get("access_token");
    const navigate = useNavigate();
    const { currentQuestion, mutate: currentQuestionMutate } = useGetCurrentQuestion();
    const { user } = useUserContext();
    const { userAnswer, mutate: answerMutate } = useUserAnswerGet(user?.id, currentQuestion?.question_id);
    useEffect(() => {
        if (!user?.id || !currentQuestion?.question_id) return;

        answerMutate();
    }, [user?.id, currentQuestion?.question_id, answerMutate]);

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
            currentQuestion?.question_id === 1 &&
            currentQuestion?.phase === 2
        ) {
            navigate(`/practice_result?access_token=${accessToken}`);
        }
    }, [navigate, accessToken, currentQuestion?.question_id, currentQuestion?.phase]);

    // 現在の問題が練習問題ではなくphase:2になっていたら結果ページへ移行
    useEffect(() => {
        if (
            currentQuestion?.question_id === 9 &&
            currentQuestion?.phase === 2
        ) {
            navigate(`/result?access_token=${accessToken}`);
        }
    }, [navigate, accessToken, currentQuestion?.question_id, currentQuestion?.phase]);

    if (!currentQuestion) return;
    return (
        <>
            <Stack mt={"20%"}>
                <Group align="end" ml={"3%"}>
                    {currentQuestion.is_practice
                        ? <Title>練習問題</Title>
                        : (<>
                            <Title>第{currentQuestion.question_id - 1}問</Title>
                            <Text> / 8問</Text>
                        </>)}
                </Group>
                <Stack justify="center" ml={"3%"}>
                    <Text>{currentQuestion.question_body}</Text>
                    {currentQuestion.choices?.map((choice) =>
                    (
                        <ChoiceCard key={choice.id} choice={choice} isUserAnswer={choice.id === userAnswer?.choice_id} answerMutate={answerMutate}></ChoiceCard>
                    )
                    )}
                </Stack>
                <Pill>
                    現在の回答人数：{currentQuestion.answer_count}/16人
                </Pill>
                {user?.is_developer && (
                    <>
                        {currentQuestion?.is_senior_answered && <Pill>仁さん回答済み</Pill>}
                        {currentQuestion.is_practice
                            ? <PracitceResultButton></PracitceResultButton>
                            : (<>
                                <NextAnswerButton current_question_id={currentQuestion.question_id}></NextAnswerButton>
                            </>)}
                    </>)}
            </Stack>
        </>
    )
}