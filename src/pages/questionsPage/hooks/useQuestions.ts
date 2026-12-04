import { useEffect, useState } from "react";
import { getPublicQuestions, type QuestionFilters } from "@/api/questions";
import type { Question } from "@/pages/questionsPage/data/question";

type UseQuestionsOptions = QuestionFilters & {
  page: number;
  limit: number;
};

export const useQuestions = ({
  page,
  limit,
  specializationId: selectedSpecializationId,
  skillIds: selectedSkillIds,
  search: searchQuery,
  complexity,
  rate: rating,
}: UseQuestionsOptions) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [result, setResult] = useState<{ key: string; total: number } | null>(null);
  const requestKey = JSON.stringify([
    page, limit, retryCount, selectedSpecializationId, selectedSkillIds,
    searchQuery, complexity, rating,
  ]);

  useEffect(() => {
    const controller = new AbortController();

    const loadQuestions = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await getPublicQuestions(
          page,
          limit,
          controller.signal,
          {
            specializationId: selectedSpecializationId,
            skillIds: selectedSkillIds,
            search: searchQuery,
            complexity,
            rate: rating,
          },
        );
        if (controller.signal.aborted) return;
        setQuestions(response.data);
        setResult({ key: requestKey, total: response.total ?? 0 });
      } catch (requestError) {
        if (controller.signal.aborted) return;

        setError(
          requestError instanceof TypeError
            ? "Не удалось загрузить вопросы. Проверьте подключение и повторите попытку."
            : requestError instanceof Error
              ? requestError.message
              : "Не удалось загрузить вопросы",
        );
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    void loadQuestions();

    return () => controller.abort();
  }, [
    page,
    limit,
    retryCount,
    selectedSpecializationId,
    selectedSkillIds,
    searchQuery,
    complexity,
    rating,
    requestKey,
  ]);

  const retryQuestions = () => setRetryCount((count) => count + 1);

  const total = result?.total ?? 0;
  const currentTotal = result?.key === requestKey ? total : null;

  return { questions, total, currentTotal, isLoading, error, retryQuestions };
};
