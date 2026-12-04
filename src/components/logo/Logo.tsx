import { Link } from "react-router-dom";
import styles from "./logo.module.css";
import { Icon } from "@/components/icon/Icon";

export const Logo = () => {
  return (
    <Link to="/questions" className={styles.logo} aria-label="На главную">
      <Icon name="logo" aria-hidden="true" />
    </Link>
  );
};
