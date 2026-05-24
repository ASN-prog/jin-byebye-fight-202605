import { Button } from "@mantine/core";
import { useUserContext } from "../contexts/useUserserContext";
import { supabase } from "../../lib/supabase";

export const ResetButton = () => {
    const { user } = useUserContext();

    if (!user?.is_developer) return null;

    const handleReset = async () => {
        const ok = window.confirm("テストデータをリセットしますか？");
        if (!ok) return;

        const { error } = await supabase.rpc("reset_test_data", {
            p_access_token: user.access_token,
        });

        if (error) {
            console.error(error);
            alert("リセットに失敗しました");
            return;
        }

        alert("リセットしました");
    };

    return (
        <Button color="red" variant="light" onClick={handleReset}>
            テストをリセット
        </Button>
    );
};