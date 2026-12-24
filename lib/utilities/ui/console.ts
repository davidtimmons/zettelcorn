/**
 * Utilities for working with the user interface.
 * @protected
 * @module utilities/ui/console
 * @see module:utilities/ui/mod
 * @see module:utilities/mod
 */

import * as OS from "node:os";
import * as Readline from "node:readline/promises";
import Colors from "picocolors";

/// TYPES ///

export enum TUIStyles {
  BOLD,
  CYAN,
  GREEN,
  RED,
  YELLOW,
}

interface TLogOptions {
  padTop?: boolean;
  padBottom?: boolean;
  style?: TUIStyles;
}

/// LOGIC ///

export { EOL } from "node:os";

export function formatWithEOL(
  message: string | any[],
  print?: boolean,
): string {
  let formatted = "";
  if (Array.isArray(message)) {
    formatted = _formatEOL(message.join("\n"), OS.EOL);
  } else {
    formatted = _formatEOL(message, OS.EOL);
  }
  if (print) console.log(formatted);
  return formatted;
}

export function notifyUserOfChange(
  firstValue: any,
  lastValue: any,
  options?: TLogOptions,
) {
  const message = [
    "",
    firstValue,
    lastValue,
  ];
  notifyUser(message, options);
}

export async function promptUser(text: string): Promise<string> {
  notifyUser(text);

  const rl = Readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    return await rl.question("");
  } finally {
    rl.close();
  }
}

export function maybeNotifyUser(
  shouldNotify: boolean,
  value: any,
  options?: TLogOptions,
) {
  if (shouldNotify) {
    notifyUser(value, options);
  }
}

export function notifyUser(value: any, options?: TLogOptions) {
  let message = value;

  if (options) {
    message = [_paint(options.style)(value)];
    if (options.padTop) message.unshift("");
    if (options.padBottom) message.push("");
  }

  formatWithEOL(message, true);
}

function _formatEOL(content: string, eol: string): string {
  return content.replace(/\r?\n/g, eol);
}

function _paint(style?: TUIStyles): (text: string) => string {
  switch (style) {
    case TUIStyles.BOLD:
      return (x: string) => Colors.bold(x);
    case TUIStyles.CYAN:
      return (x: string) => Colors.cyan(x);
    case TUIStyles.GREEN:
      return (x: string) => Colors.green(x);
    case TUIStyles.RED:
      return (x: string) => Colors.red(x);
    case TUIStyles.YELLOW:
      return (x: string) => Colors.yellow(x);
    default:
      return (x: string) => x;
  }
}

export const __private__ = {
  _paint,
};
