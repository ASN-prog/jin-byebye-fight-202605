import type { Choice } from "./choice.dto";
import type { Question } from "./question.dto";

export type CurrentProgress = {
    id: number;
    question_id: number;
    phase: 1 | 2;
    is_senior_answered: boolean;
};

export type CurrentProgressGetResponse = CurrentProgress;

export type CurrentQuestionGetResponse = {
    question_id: CurrentProgress["question_id"];
    question_no: Question["question_no"];
    phase: CurrentProgress["phase"];
    is_senior_answered: CurrentProgress["is_senior_answered"];
    question_body: Question["body"];
    is_practice: Question["is_practice"];
    choices?: Choice[];
    answer_count: number | null;
}