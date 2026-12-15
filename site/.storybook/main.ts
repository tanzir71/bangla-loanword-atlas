import type { StorybookConfig } from "@storybook/nextjs";

const config: StorybookConfig = {
  // The project site lives in a subdirectory on GitHub Pages.
  env: (env) => ({
    ...env,
    NEXT_PUBLIC_BASE_PATH: process.env.NEXT_PUBLIC_BASE_PATH || "",
  }),
  stories: ["../src/**/*.stories.tsx"],
  addons: ["@storybook/addon-essentials", "@storybook/addon-a11y"],
  framework: "@storybook/nextjs",
  staticDirs: ["../public"],
};
export default config;
