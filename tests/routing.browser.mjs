async (page) => {
  const baseUrl = "http://localhost:3000";
  const assert = (condition, message) => {
    if (!condition) throw new Error(message);
  };

  await page.setViewportSize({ width: 1400, height: 850 });
  await page.goto(`${baseUrl}/questions?search=React&keep=yes`);
  await page.getByRole("button", { name: "Страница 2", exact: true }).click();
  const search = page.locator('input[type="search"]');
  await search.fill("TypeScript");
  await page.waitForURL((url) =>
    url.searchParams.get("search") === "TypeScript" && !url.searchParams.has("page"),
  );
  await page.evaluate(() => history.back());
  await page.waitForURL((url) => url.searchParams.get("search") === "React");
  await page.waitForTimeout(500);
  assert(await search.inputValue() === "React", "Back must restore the search field");
  assert(new URL(page.url()).searchParams.get("search") === "React", "A stale search rewrote the URL");

  await page.evaluate(() => history.forward());
  await page.waitForURL((url) => url.searchParams.get("search") === "TypeScript");
  assert(await search.inputValue() === "TypeScript", "Forward must restore the search field");

  await page.goto(`${baseUrl}/questions?page=999999&keep=yes`);
  await page.waitForURL((url) => {
    const number = Number(url.searchParams.get("page"));
    return number > 0 && number < 999999 && url.searchParams.get("keep") === "yes";
  });
  const correctedUrl = page.url();
  const apiQuestion = /\/questions\/public-questions\/12345(?:\?|$)/;
  await page.route(apiQuestion, (route) => route.fulfill({ status: 404 }));
  try {
    await page.goto(`${baseUrl}/questions/12345?rate=5`);
    await page.getByRole("heading", { name: "Вопрос не найден", exact: true }).waitFor();
    const back = page.getByRole("link", { name: "К списку вопросов" });
    assert(await back.getAttribute("href") === "/questions?rate=5", "404 must preserve the list parameters");
  } finally {
    await page.unroute(apiQuestion);
  }

  await page.route(apiQuestion, (route) => route.fulfill({ status: 500 }));
  try {
    await page.goto(`${baseUrl}/questions/12345`);
    await page.getByText("Не удалось загрузить вопрос (500)", { exact: true }).waitFor();
    await page.getByRole("button", { name: "Повторить", exact: true }).waitFor();
  } finally {
    await page.unroute(apiQuestion);
  }

  const apiList = /\/questions\/public-questions\?/;
  await page.route(apiList, (route) => route.fulfill({ json: { data: [], total: 0 } }));
  try {
    await page.goto(`${baseUrl}/questions?page=999999&search=empty`);
    await page.getByText("Вопросы не найдены", { exact: true }).waitFor();
    assert(new URL(page.url()).searchParams.get("page") === "999999", "Empty results must not redirect");
  } finally {
    await page.unroute(apiList);
  }

  return { correctedUrl, history: "passed", question404: "passed", question500: "passed", empty: "passed" };
}
