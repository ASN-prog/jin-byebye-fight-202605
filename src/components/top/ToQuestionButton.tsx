import { Button, Text } from "@mantine/core";
import { useGetCurrentProgress } from "../../hooks/supabase/useGetCurrentProgress";
import { useNavigate, useSearchParams } from "react-router-dom";


export const ToQuestionButton = () => {
    const navigate = useNavigate();
    const { currentProgress, loading } = useGetCurrentProgress();
    const [searchParams] = useSearchParams();
    const accessToken = searchParams.get("access_token");
    const handleQlick = () => {
        if (!accessToken) {
            return;
        }
        navigate(`/answer?access_token=${accessToken}`);
    }

    return (
        <>
            <Button variant="filled" loading={loading} onClick={handleQlick}>
                {currentProgress?.question_id === 1
                    ? <Text>練習問題へ</Text>
                    : <Text>問題へ</Text>
                }
            </Button>
        </>
    )
};