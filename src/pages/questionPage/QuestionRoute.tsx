import { useParams } from "react-router-dom";
import { QuestionPage } from "./QuestionPage";
import { NotFoundPage } from "@/pages/notFoundPage/NotFoundPage";

export const QuestionRoute = () => {
  const { questionId } = useParams<"questionId">();
  const id = Number(questionId);

  const isValidId =
    questionId !== undefined &&
    /^[1-9]\d*$/.test(questionId) &&
    Number.isSafeInteger(id);

  if (!isValidId) {
    return <NotFoundPage title="Вопрос не найден" />;
  }

  return <QuestionPage key={id} questionId={id} />;
};
