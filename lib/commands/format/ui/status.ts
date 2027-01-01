/**
 * Communicates the status of this command to the user.
 * @protected
 * @module commands/format/ui/status
 * @see module:commands/format/mod
 */

import * as $ from "#utilities";

export async function confirmChange(count: number): Promise<boolean> {
  const response = await $.promptUser(
    $.formatWithEOL([
      `Remove trailing whitespace from ${count} ${count === 1 ? "file" : "files"}?`,
      "This also removes spaces used for Markdown hard line breaks.",
      "Enter y or Y to confirm. Any other response cancels.",
    ]),
  );
  return /^[yY]$/.test(response.trim());
}
