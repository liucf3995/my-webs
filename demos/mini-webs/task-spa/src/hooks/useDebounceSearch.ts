import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";


export function useDebounceSearch(delay: number = 300) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlQuery = searchParams.get("q") ?? "";
  const [inputValue, setInputValue] = useState(urlQuery);

  useEffect(() => {
    setInputValue(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    if (inputValue === urlQuery) return;

    const timer = setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      if (inputValue.trim()) next.set("q", inputValue);
      else next.delete("q");
      next.delete("page");
      const search = next.toString();
      navigate(search ? `/tasks?${search}` : "/tasks");
    }, delay);

    return () => clearTimeout(timer);
  }, [inputValue, urlQuery, delay, navigate, searchParams]);

  return {
    inputValue,
    setInputValue,
    debouncedQuery: urlQuery,
  };
}
