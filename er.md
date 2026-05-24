```mermaid
erDiagram
direction LR

    questions ||--o{ choices : has
    participants ||--o{ answers : submits
    questions ||--o{ answers : answered_for
    choices ||--o{ answers : selected
    questions ||--|| current_progress : controls

    questions {
        serial id PK
        int question_no
        string body
        boolean is_practice
    }

    choices {
        serial id PK
        int question_id FK
        int choice_no
        string body
    }

    participants {
        serial id PK
        string display_name
        string access_token
        boolean is_senior
        boolean is_developer
    }

    answers {
        serial id PK
        int participant_id FK
        int question_id FK
        int choice_id FK
        timestamp answered_at
    }

    current_progress {
        int id PK "1固定"
        int question_id FK
        int phase "1:回答中<br>2:回答終了<br>"
        bool is_senior_answered
    }
```