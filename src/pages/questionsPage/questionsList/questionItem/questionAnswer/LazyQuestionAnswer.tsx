import { lazy, Suspense, type ComponentProps } from "react";

const QuestionAnswer = lazy(async () => {
  const module = await import("./QuestionAnswer");
  return { default: module.QuestionAnswer };
});

export const LazyQuestionAnswer = (props: ComponentProps<typeof QuestionAnswer>) => (
  <Suspense fallback={<p role="status">Загружаем ответ…</p>}>
    <QuestionAnswer {...props} />
  </Suspense>
);
