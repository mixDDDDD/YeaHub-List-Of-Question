import { useId } from "react";
import { LazyQuestionAnswer } from "@/pages/questionsPage/questionsList/questionItem/questionAnswer/LazyQuestionAnswer";
import styles from "./questionAnswerSection.module.css";

type QuestionAnswerSectionProps = {
  title: string;
  answer: string;
  code?: string | null;
};

export const QuestionAnswerSection = ({
  title,
  answer,
  code,
}: QuestionAnswerSectionProps) => {
  const titleId = useId();

  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      {answer || code ? (
        <LazyQuestionAnswer answer={answer} code={code} />
      ) : (
        <p className={styles.empty}>Ответ пока не добавлен.</p>
      )}
    </section>
  );
};
