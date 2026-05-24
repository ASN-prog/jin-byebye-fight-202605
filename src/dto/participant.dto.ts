export type Participant = {
    id: number;
    display_name: string;
    access_token: string;
    is_senior: boolean;
    is_developer: boolean;
};

export type ParticipantGetResponse = Participant;