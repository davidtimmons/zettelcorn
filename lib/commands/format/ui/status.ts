/** @module commands/format/ui/status */

import * as $ from "#utilities";

export async function confirmChange(count: number): Promise<boolean> {
  const response = await $.promptUser($.formatWithEOL([
    `Trim trailing whitespace from ${count} ${count === 1 ? "file" : "files"}?`,
    "This also removes spaces used for Markdown hard line breaks.",
    "Enter y or Y to confirm. Any other response cancels.",
  ]));
  return /^[yY]$/.test(response.trim());
}
