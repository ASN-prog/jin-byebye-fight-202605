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
                <img src="../../image/byebye_fight_logo.png"></img>
                <Text fz={20} ta={"center"} c={"#3F88C5"} fw={"bold"}>仁さんの回答を当てろ！</Text>
                <Text fz={20} ta={"center"} c={"#3F88C5"} fw={"bold"}>送別会シンクロテスト</Text>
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