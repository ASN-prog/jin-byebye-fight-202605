import { Container } from "@mantine/core"
import type React from "react"

type AppLayoutProps = {
    children: React.ReactElement;
}

export const AppLayout = ({ children }: AppLayoutProps) => {
    return (
        <Container
            bg="#eaf1ffe3"
            mih="100dvh"
            fluid
            px={16}
            style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
            }}
        >
            <Container
                size="sm"
                bg="white"
                mih="calc(100dvh - 32px)"
                w="100%"
                py="xl"
            >
                {children}
            </Container>
        </Container>
    );
};