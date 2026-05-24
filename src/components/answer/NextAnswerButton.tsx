import { Button, Text } from "@mantine/core";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useGetCurrentProgressMutation } from "../../hooks/supabase/useCurrentProgressMutation";

type NextAnswerButtonProps = {
    current_question_id: number;
}

export const NextAnswerButton = ({ current_question_id }: NextAnswerButtonProps) => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const accessToken = searchParams.get("access_token");
    const { handleNextQuestion, handleFinish } = useGetCurrentProgressMutation();
    const handleOnNext = () => {
        if (!accessToken) {
            return;
        }
        handleNextQuestion(current_question_id + 1);
        navigate(`/answer?access_token=${accessToken}`);
    }

    const handleOnFinish = () => {
        if (!accessToken) {
            return;
        }
        handleFinish();
        navigate(`/result?access_token=${accessToken}`);
    }

    return (
        <>
            <Button variant="filled" onClick={current_question_id === 9 ? handleOnFinish : handleOnNext}>
                <Text>
                    {current_question_id === 9 ? "結果発表へ" : "次の問題へ"}
                </Text>
            </Button>
        </>
    )
}