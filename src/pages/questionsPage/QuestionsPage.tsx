import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useClickOutside } from "@/hooks/useClickOutside";
import { useKeyDown } from "@/hooks/useKeyDown";
import { useQuestions } from "./hooks/useQuestions";
import { QuestionsList } from "./questionsList/QuestionsList";
import { QuestionsPanel } from "./questionsPanel/QuestionsPanel";
import styles from "./questionsPage.module.css";
import { useSpecializations } from "./hooks/useSpecializations";
import { useSkills } from "./hooks/useSkills";
import {
  parseIntegerList,
  parsePositiveInteger,
  updateQuestionSearchParams,
} from "./questionSearchParams";

export const QuestionsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parsePositiveInteger(searchParams.get("page")) ?? 1;
  const setPage = (nextPage: number) => {
    if (nextPage === page) return;

    setSearchParams(updateQuestionSearchParams(searchParams, {
      page: nextPage === 1 ? "" : String(nextPage),
    }));
  };

  const limit = 10;
  const rawSkills = searchParams.get("skills") ?? "";
  const selectedSkillIds = useMemo(() => parseIntegerList(rawSkills), [rawSkills]);

  const rawComplexity = searchParams.get("complexity") ?? "";
  const complexity = useMemo(() => parseIntegerList(rawComplexity, 10), [rawComplexity]);

  const selectedSpecializationId = parsePositiveInteger(searchParams.get("specializationId"));
  const searchQuery = searchParams.get("search")?.trim() ?? "";
  const [searchInput, setSearchInput] = useState(searchQuery);
  const [previousSearchQuery, setPreviousSearchQuery] = useState(searchQuery);

  if (previousSearchQuery !== searchQuery) {
    setPreviousSearchQuery(searchQuery);
    setSearchInput(searchQuery);
  }

  const rawRating = searchParams.get("rate") ?? "";
  const rating = useMemo(() => parseIntegerList(rawRating, 5), [rawRating]);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const { questions, total, currentTotal, isLoading, error, retryQuestions } = useQuestions({
    page,
    limit,
    specializationId: selectedSpecializationId,
    skillIds: selectedSkillIds,
    search: searchQuery,
    complexity,
    rate: rating,
  });
  const { skills, isSkillsLoading, skillsError, retrySkills } = useSkills(
    selectedSpecializationId,
  );

  const {
    specializations,
    isSpecializationsLoading,
    specializationsError,
    retrySpecializations,
  } = useSpecializations();
  const filtersId = useId();
  const filtersRef = useRef<HTMLDivElement>(null);
  const filtersButtonRef = useRef<HTMLButtonElement>(null);

  useClickOutside<HTMLElement>(
    [filtersRef, filtersButtonRef],
    () => setIsFiltersOpen(false),
    isFiltersOpen,
  );
  useKeyDown(
    "Escape",
    (event) => {
      event.preventDefault();
      setIsFiltersOpen(false);
      filtersButtonRef.current?.focus();
    },
    isFiltersOpen,
  );

  useEffect(() => {
    const restoreSearchInput = () => {
      const restoredParams = new URLSearchParams(window.location.search);
      setSearchInput(restoredParams.get("search")?.trim() ?? "");
    };

    window.addEventListener("popstate", restoreSearchInput);
    return () => window.removeEventListener("popstate", restoreSearchInput);
  }, []);

  useEffect(() => {
    const nextSearch = searchInput.trim();
    if (nextSearch === searchQuery) return;

    const timer = window.setTimeout(() => {
      const nextParams = updateQuestionSearchParams(searchParams, {
        search: nextSearch,
        page: "",
      });
      setSearchParams(nextParams, { replace: true });
    }, 350);

    return () => window.clearTimeout(timer);
  }, [searchInput, searchQuery, searchParams, setSearchParams]);

  const handleComplexityChange = (values: number[]) => {
    const nextValues = values.every((value) => complexity.includes(value))
      ? complexity.filter((value) => !values.includes(value))
      : [...new Set([...complexity, ...values])];
    setSearchParams(updateQuestionSearchParams(searchParams, {
      complexity: nextValues.join(","),
      page: "",
    }));
  };

  const handleRatingChange = (value: number) => {
    const nextValues = rating.includes(value)
      ? rating.filter((item) => item !== value)
      : [...rating, value];
    setSearchParams(updateQuestionSearchParams(searchParams, {
      rate: nextValues.join(","),
      page: "",
    }));
  };

  const handleSpecializationChange = (id: number) => {
    setSearchParams(updateQuestionSearchParams(searchParams, {
      specializationId: id === selectedSpecializationId ? "" : String(id),
      page: "",
      skills: "",
    }));
  };

  const handleSkillChange = (id: number) => {
    const nextIds = selectedSkillIds.includes(id)
      ? selectedSkillIds.filter((skillId) => skillId !== id)
      : [...selectedSkillIds, id];
    setSearchParams(updateQuestionSearchParams(searchParams, {
      skills: nextIds.join(","),
      page: "",
    }));
  };

  useEffect(() => {
    if (isLoading || error || currentTotal === null || currentTotal <= 0) return;

    const lastPage = Math.ceil(currentTotal / limit);
    if (page > lastPage) {
      const nextParams = updateQuestionSearchParams(searchParams, {
        page: lastPage === 1 ? "" : String(lastPage),
      });
      setSearchParams(nextParams, { replace: true });
    }
  }, [currentTotal, error, isLoading, limit, page, searchParams, setSearchParams]);

  const totalPages = Math.ceil(total / limit);
  const selectedSpecialization = specializations.find(
    (item) => item.id === selectedSpecializationId,
  );
  const title = selectedSpecialization
    ? `Вопросы ${selectedSpecialization.title}`
    : "Вопросы";

  return (
    <main id="questions" className={styles["questions-page"]}>
      <QuestionsList
        title={title}
        questions={questions}
        isLoading={isLoading}
        error={error}
        onRetry={retryQuestions}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        isFiltersOpen={isFiltersOpen}
        filtersId={filtersId}
        filtersButtonRef={filtersButtonRef}
        onFiltersToggle={() => setIsFiltersOpen((current) => !current)}
      />
      <div
        id={filtersId}
        ref={filtersRef}
        className={`${styles["questions-page__filters"]} ${isFiltersOpen ? styles["questions-page__filters--open"] : ""}`}
      >
        <QuestionsPanel
          specializations={specializations}
          isSpecializationsLoading={isSpecializationsLoading}
          specializationsError={specializationsError}
          onSpecializationsRetry={retrySpecializations}
          search={searchInput}
          onSearchChange={setSearchInput}
          complexity={complexity}
          onComplexityChange={handleComplexityChange}
          rating={rating}
          onRatingChange={handleRatingChange}
          selectedSpecializationId={selectedSpecializationId}
          onSpecializationChange={handleSpecializationChange}
          skills={skills}
          isSkillsLoading={isSkillsLoading}
          skillsError={skillsError}
          onSkillsRetry={retrySkills}
          selectedSkillIds={selectedSkillIds}
          onSkillChange={handleSkillChange}
        />
      </div>
    </main>
  );
};
