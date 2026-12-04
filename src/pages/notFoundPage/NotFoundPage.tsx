import { Link, useLocation } from "react-router-dom";
import styles from "./notFoundPage.module.css";

type NotFoundPageProps = {
  title?: string;
};

export const NotFoundPage = ({
  title = "Страница не найдена",
}: NotFoundPageProps) => {
  const { search } = useLocation();

  return (
    <main className={styles.page}>
      <h1>{title}</h1>
      <Link to={{ pathname: "/questions", search }} className={styles.link}>
        К списку вопросов
      </Link>
    </main>
  );
};
