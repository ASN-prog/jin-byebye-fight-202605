import { Stack, Text } from "@mantine/core"
import React from "react"
import { ToQuestionButton } from "../top/ToQuestionButton"
import { useUserContext } from "../contexts/useUserserContext";
import { ResetButton } from "../top/ResetButton";

export const Top = () => {
    const { user, loading } = useUserContext();
    return (
        <>
            <Stack mt={"30%"}>
                <img src="/images/byebye_fight_logo.png"></img>
                <Stack gap={0.1}>
                    <Text fz={18} ta={"center"} c={"#5f6a74"} fw={"bold"}>橋本仁に一番近いのは誰だ！？</Text>
                    <Text fz={40} ta={"center"} c={"#ffae17"} fw={"bold"}>橋本王決定戦</Text>
                </Stack>
                {!loading && <React.Fragment>
                    {user ?
                        <>
                            <ToQuestionButton></ToQuestionButton>
                        </> :
                        <>
                            <Text ta={"center"} fz={16}>ユーザーがうまく取得できませんでした。</Text>
                            <Text ta={"center"} fz={16}>浅野に連絡してください</Text>
                        </>
                    }
                </React.Fragment>
                }
                {user?.is_developer && <ResetButton></ResetButton>}
            </Stack>
            <Text fz={12} ta={"end"}
                size="xs"
                c="dimmed"
                style={{
                    position: 'absolute',
                    right: 20,
                    bottom: 20,
                }}
            >作成：浅野</Text>
        </>
    )
}