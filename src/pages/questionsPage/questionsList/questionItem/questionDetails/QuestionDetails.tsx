import type { Question } from "@/pages/questionsPage/data/question";
import { LazyQuestionAnswer } from "@/pages/questionsPage/questionsList/questionItem/questionAnswer/LazyQuestionAnswer";
import styles from "./questionDetails.module.css";
import { Icon } from "@/components/icon/Icon";
import { Link, useLocation } from "react-router-dom";

type QuestionDetailsProps = {
  question: Question;
};

export const QuestionDetails = ({ question }: QuestionDetailsProps) => {
  const { search } = useLocation();

  return (
    <div className={styles["question-details"]}>
      <dl className={styles["question-details__meta"]}>
        <div className={styles["question-details__meta-item"]}>
          <dt className={styles["question-details__meta-label"]}>Рейтинг:</dt>
          <dd className={styles["question-details__meta-value"]}>
            {question.rate}
          </dd>
        </div>
        <div className={styles["question-details__meta-item"]}>
          <dt className={styles["question-details__meta-label"]}>Сложность:</dt>
          <dd className={styles["question-details__meta-value"]}>
            {question.complexity}
          </dd>
        </div>
      </dl>
      <LazyQuestionAnswer answer={question.shortAnswer} />
      <Link
        to={{ pathname: `/questions/${question.id}`, search }}
        className={styles["question-detail__full-answer"]}
      >
        Подробнее
        <Icon name="arrowRight" aria-hidden="true" />
      </Link>
    </div>
  );
};
