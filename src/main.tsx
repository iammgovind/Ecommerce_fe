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
              toastOptions={{
                style: {
                  background: "linear-gradient(135deg, #f5f0ff 0%, #ede9fe 100%)",
                  border: "1px solid rgba(168,85,247,0.25)",
                  boxShadow: "0 8px 32px rgba(109,40,217,0.12)",
                  color: "#1a0f3c",
                },
                classNames: {
                  title: "font-semibold text-sm",
                  description: "text-xs opacity-60",
                },
              }}
            />
          </BrowserRouter>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  </StrictMode>
);
