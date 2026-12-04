import App from "@/App";
import { NotFoundPage } from "@/pages/notFoundPage/NotFoundPage";
import { QuestionRoute } from "@/pages/questionPage/QuestionRoute";
import { QuestionsPage } from "@/pages/questionsPage/QuestionsPage";
import { createBrowserRouter, Navigate } from "react-router-dom";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Navigate to="/questions" replace /> },
      { path: "questions", element: <QuestionsPage /> },
      { path: "questions/:questionId", element: <QuestionRoute /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
