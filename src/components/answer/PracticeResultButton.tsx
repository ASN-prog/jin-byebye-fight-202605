import { Button, Text } from "@mantine/core";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useGetCurrentProgressMutation } from "../../hooks/supabase/useCurrentProgressMutation";

export const PracitceResultButton = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const accessToken = searchParams.get("access_token");
    const { handlePracticeComplete } = useGetCurrentProgressMutation();
    const handleQlick = () => {
        if (!accessToken) {
            return;
        }
        handlePracticeComplete();
        navigate(`/practice_result?access_token=${accessToken}`);
    }

    return (
        <>
            <Button variant="filled" onClick={handleQlick}>
                <Text>練習問題の結果へ</Text>
            </Button>
        </>
    )
}