import { describe, expect, it } from "vitest";

import {
  escapeJsonForHtml,
  getGitHubPagesBase,
  validateBusinessSchemaPlaceholder,
} from "../../vite.config";

describe("GitHub Pages base", () => {
  it("uses the root base outside GitHub Pages", () => {
    expect(getGitHubPagesBase({ GITHUB_PAGES: "false" })).toBe("/");
  });

  it("uses the repository path for a project Pages site", () => {
    expect(
      getGitHubPagesBase({
        GITHUB_PAGES: "true",
        GITHUB_REPOSITORY: "owner/project",
      }),
    ).toBe("/project/");
  });

  it("uses the root base for a user or organization Pages site", () => {
    expect(
      getGitHubPagesBase({
        GITHUB_PAGES: "true",
        GITHUB_REPOSITORY: "owner/owner.github.io",
      }),
    ).toBe("/");
  });

  it("uses the root base when repository metadata is unavailable", () => {
    expect(getGitHubPagesBase({ GITHUB_PAGES: "true" })).toBe("/");
  });
});

describe("business JSON-LD", () => {
  it("escapes script-breaking and line-separator characters", () => {
    expect(escapeJsonForHtml({ text: "</script>\u2028\u2029>" })).toBe(
      '{"text":"\\u003c/script\\u003e\\u2028\\u2029\\u003e"}',
    );
  });

  it("rejects an index template without the schema placeholder", () => {
    expect(() => validateBusinessSchemaPlaceholder("<html></html>")).toThrow(
      "Missing %BUSINESS_SCHEMA% placeholder",
    );
  });

  it("accepts an index template with the schema placeholder", () => {
    expect(() =>
      validateBusinessSchemaPlaceholder("<script>%BUSINESS_SCHEMA%</script>"),
    ).not.toThrow();
  });
});
