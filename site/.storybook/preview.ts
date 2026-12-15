import "./family-fonts.css";
import "../src/app/globals.css";
export default {
  globalTypes: {
    edition: {
      description: "Atlas edition",
      toolbar: { title: "Edition", items: ["bn", "latin"], dynamicTitle: true },
    },
  },
  initialGlobals: { edition: "bn" },
  parameters: { layout: "padded", nextjs: { appDirectory: true } },
};
