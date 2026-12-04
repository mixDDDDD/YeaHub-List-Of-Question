import clsx from "clsx";
import styles from "./navigation.module.css";
import { useId, useRef, useState } from "react";
import { Icon } from "@/components/icon/Icon";
import { useClickOutside } from "@/hooks/useClickOutside";
import { useKeyDown } from "@/hooks/useKeyDown";
import { NavLink } from "react-router-dom";

const links = ["Тренажёр", "Материалы", "Навыки (hh)"];

export const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const menuId = useId();
  const navigationRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useClickOutside(navigationRef, () => setIsOpen(false), isOpen);
  useKeyDown(
    "Escape",
    (event) => {
      event.preventDefault();
      setIsOpen(false);
      toggleRef.current?.focus();
    },
    isOpen,
  );

  return (
    <nav
      ref={navigationRef}
      className={styles.navigation}
      aria-label="Основная навигация"
    >
      <button
        ref={toggleRef}
        type="button"
        className={styles["navigation-toggle"]}
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => setIsOpen((current) => !current)}
      >
        Подготовка
        <Icon name="chevronBottom" aria-hidden="true" />
      </button>
      <ul
        id={menuId}
        className={clsx(
          styles["navigation__list"],
          isOpen && styles["navigation__list--open"],
        )}
      >
        <li>
          <NavLink
            to="/questions"
            className={({ isActive }) =>
              clsx(
                styles["navigation__link"],
                isActive && styles["navigation__link--active"],
              )
            }
            onClick={() => setIsOpen(false)}
          >
            База вопросов
          </NavLink>
        </li>
        {links.map((name) => (
          <li key={name}>
            <span className={styles["navigation__unavailable"]}>{name}</span>
          </li>
        ))}
      </ul>
    </nav>
  );
};
