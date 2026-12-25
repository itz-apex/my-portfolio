import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getGetPortfolioQueryKey,
  useGetPortfolio,
} from "@workspace/api-client-react";
import type { PortfolioContent } from "@workspace/portfolio-content";

interface PortfolioContextValue {
  content: PortfolioContent | null;
  updatedAt: string | null;
  isLoading: boolean;
  error: unknown;
  retry: () => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);
const portfolioQueryKey = getGetPortfolioQueryKey();

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { data, error, isLoading, refetch } = useGetPortfolio({
    query: {
      queryKey: portfolioQueryKey,
      staleTime: 15_000,
      refetchOnWindowFocus: true,
    },
  });
  useEffect(() => {
    const icon = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
    if (!icon) return;
    icon.href = data?.content.brand.faviconUrl || "/favicon.svg";
    icon.removeAttribute("type");
  }, [data?.content.brand.faviconUrl]);

  useEffect(() => {
    const events = new EventSource("/api/portfolio/events");
    let hasConnectedOnce = false;
    const refreshContent = () => {
      void queryClient.invalidateQueries({ queryKey: portfolioQueryKey });
    };
    events.onmessage = refreshContent;
    events.onopen = () => {
      if (hasConnectedOnce) refreshContent();
      hasConnectedOnce = true;
    };
    return () => events.close();
  }, [queryClient]);

  return (
    <PortfolioContext.Provider
      value={{
        content: data?.content ?? null,
        updatedAt: data?.updatedAt ?? null,
        isLoading,
        error,
        retry: () => void refetch(),
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolioContent() {
  const value = useContext(PortfolioContext);
  if (!value) throw new Error("usePortfolioContent must be used within PortfolioProvider");
  return value;
}
