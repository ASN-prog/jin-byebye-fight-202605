export type Answer = {
    id: number;
    participant_id: number;
    question_id: number;
    choice_id: number;
    answered_at: string;
};

export type UserAnswerGetResponse = Omit<Answer, "participant_id">;

export type PracticeAnswersGetResponse = {
    id: number;
    participant_id: number;
    question_id: number;
    choice_id: number;
    answered_at: string;
    participants: {
        id: number;
        display_name: string;
        is_senior: boolean;
    };
    choices: {
        id: number;
        choice_no: number;
        body: string;
    };
};

export type ResultAnswerGetResponse = {
    id: number;
    participant_id: number;
    question_id: number;
    choice_id: number;
    answered_at: string;
    participants: {
        id: number;
        display_name: string;
        is_senior: boolean;
        is_developer: boolean;
    };
    choices: {
        id: number;
        question_id: number;
        choice_no: number;
        body: string;
    };
    questions: {
        id: number;
        question_no: number;
        body: string;
        is_practice: boolean;
    };
};