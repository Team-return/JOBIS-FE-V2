import { StrictMode } from "react";
import * as ReactDOM from "react-dom/client";
import App from "./App";
import { JOBISDesignSystem } from "@jobis/design-system";
import { QueryProvider, config } from "@jobis/api";
import { init } from "@jobis/sentry";

const root = ReactDOM.createRoot(
  document.getElementById("root") as HTMLElement
);

const SENTRY_DSN = import.meta.env.SENTRY_DSN;
if (SENTRY_DSN) {
  init({
    dsn: SENTRY_DSN,
    release: `jobis-company@${import.meta.env.VERSION}`,
    environment: import.meta.env.MODE
  });
}

// 이미 그 화면이면 다시 불러오지 않는다. 계속 실패하는 요청이 있으면 새로고침이 반복된다
const moveTo = (path: string) => {
  if (window.location.pathname !== path) window.location.href = path;
};

config.onTokenExpired = () => moveTo("/login");
config.onServerError = () => moveTo("/server-check");

root.render(
  <StrictMode>
    <QueryProvider>
      <JOBISDesignSystem>
        <App />
      </JOBISDesignSystem>
    </QueryProvider>
  </StrictMode>
);
