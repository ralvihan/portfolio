import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function redirectBaseWithoutTrailingSlash(server) {
  server.middlewares.use((req, res, next) => {
    const requestUrl = req.url || "";
    if (requestUrl === "/portfolio" || requestUrl.startsWith("/portfolio?")) {
      res.statusCode = 308;
      res.setHeader("Location", `/portfolio/${requestUrl.slice("/portfolio".length)}`);
      res.end();
      return;
    }

    next();
  });
}

const basePathRedirect = {
  name: "redirect-base-path-without-trailing-slash",
  configureServer: redirectBaseWithoutTrailingSlash,
  configurePreviewServer: redirectBaseWithoutTrailingSlash,
};

export default defineConfig({
  plugins: [basePathRedirect, react(), tailwindcss()],
  base: '/portfolio/',
})