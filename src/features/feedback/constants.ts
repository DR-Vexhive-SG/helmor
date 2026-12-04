/** Upstream vexwing repository — hardcoded. Users never configure this. */
export const VEXWING_UPSTREAM_OWNER = "dohooo";
export const VEXWING_UPSTREAM_REPO = "vexwing";
export const VEXWING_UPSTREAM_SLUG = `${VEXWING_UPSTREAM_OWNER}/${VEXWING_UPSTREAM_REPO}`;
export const VEXWING_UPSTREAM_HTML_URL = `https://github.com/${VEXWING_UPSTREAM_SLUG}`;

/** Max characters we auto-derive from user input when generating an issue title. */
export const ISSUE_TITLE_MAX_CHARS = 30;

/** Fallback title when the user's input is empty after trimming. */
export const FALLBACK_ISSUE_TITLE = "Vexwing feedback";
