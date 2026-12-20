import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import App from "@/App";
import { ThemeProvider } from "@/components/app/theme-provider";
import { AuthProvider } from "@/hooks/use-auth";
import "@/index.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BrowserRouter>
            <App />
            <Toaster
              position="top-right"
              closeButton
              duration={2000}
              toastOptions={{
                classNames: {
                  title: "font-semibold text-sm",
                  description: "text-xs opacity-70",
                  success: "!bg-emerald-50 !border-emerald-300 !text-emerald-900 [&>[data-icon]]:text-emerald-500",
                  error: "!bg-red-50 !border-red-300 !text-red-900 [&>[data-icon]]:text-red-500",
                  warning: "!bg-amber-50 !border-amber-300 !text-amber-900 [&>[data-icon]]:text-amber-500",
                  info: "!bg-blue-50 !border-blue-300 !text-blue-900 [&>[data-icon]]:text-blue-500",
                },
              }}
            />
          </BrowserRouter>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  </StrictMode>
);
