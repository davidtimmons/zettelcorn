#!/usr/bin/env bun
/**
 * Zettelcorn CLI entry point that exposes all public commands to the user.
 * @module zettelcorn
 */

import { CLI } from "#cli";
import Format from "#command-format";
import Init from "#command-init";
import InjectId from "#command-inject-id";
import InjectKeywords from "#command-inject-keywords";
import InjectTitle from "#command-inject-title";
import NewZettel from "#command-new-zettel";
import RenameFiles from "#command-rename-files";
import Commands from "#commands";
import Env from "../env.ts";

CLI.init({
  appVersion: Env.ZETTELCORN_VERSION,
  appName: Env.ZETTELCORN_APP_NAME,
  format: Commands(Format),
  init: Commands(Init),
  injectId: Commands(InjectId),
  injectKeywords: Commands(InjectKeywords),
  injectTitle: Commands(InjectTitle),
  newZettel: Commands(NewZettel),
  renameFiles: Commands(RenameFiles),
});
