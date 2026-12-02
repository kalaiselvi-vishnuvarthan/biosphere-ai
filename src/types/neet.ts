export interface QuestionOption {
  id: number;
  text: string;
}

export interface NEETQuestion {
  id: string;
  topicId: string;
  topicTitle: string;
  question: string;
  options: QuestionOption[];
  correctOptionId: number;
  explanation: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  isPastNeetQuestion?: boolean;
  year?: number;
}

export interface QuizAttempt {
  id: string;
  date: string;
  topicId: string;
  topicTitle: string;
  totalQuestions: number;
  score: number;
  accuracy: number; // percentage
  timeSpentSeconds: number;
  answers: Record<string, number>; // questionId -> selectedOptionId
  incorrectQuestionIds: string[];
}
