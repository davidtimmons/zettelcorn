/**
 * Utilities for reading and transforming data from the file system.
 * @protected
 * @module utilities/file_system/read
 * @see module:utilities/file_system/mod
 * @see module:utilities/mod
 */

import * as FS from "node:fs";
import * as Path from "node:path";
import { MetaData } from "#config-files";
import { HelpersUtilities as H$, ParsersUtilities as P$ } from "../mod.ts";

/// TYPES ///

export interface TRunOptions {
  readonly [key: string]: any;
  readonly directory: string;
  readonly getFileContent?: boolean;
  readonly recursive: boolean;
  readonly requireMarkdown?: boolean;
  readonly requireMeta?: boolean;
  readonly requireYaml?: boolean;
  readonly metaTransformation?: TTransform;
  readonly yamlTransformation?: TTransformYAML;
}

export interface TReadResult {
  readonly fileContent: string;
  readonly fileName: string;
  readonly meta: any;
  readonly path: string;
  readonly yaml: { [key: string]: any };
}

export interface TTransformOptions {
  readonly extension: string;
  readonly fileContent: string;
  readonly isDirectory: boolean;
  readonly name: string;
  readonly path: string;
  readonly fileYAML: { [key: string]: any };
}

interface TTransform {
  (options: TTransformOptions): any;
}

interface TTransformYAML {
  (options: TTransformOptions): { [key: string]: any };
}

interface TWalkEntry {
  readonly path: string;
  readonly name: string;
  readonly isDirectory: boolean;
}

type TFileName = string;
type TFileData = string;
type TConfigFile = [TFileName, TFileData] | [];

/// LOGIC ///

export async function buildFileQueue(
  options: TRunOptions,
): Promise<TReadResult[]> {
  // TODO: Use a generator to avoid walking all files until user confirms intent.
  // TODO: Explore using byte arrays to work with textual file content.
  const rootDirectory: string = FS.realpathSync(options.directory);
  const walkResults: TReadResult[] = [];

  const metaTransformation: TTransform = options.metaTransformation ||
    (() => null);
  const yamlTransformation: TTransformYAML = options.yamlTransformation ||
    (({ fileYAML }) => fileYAML);

  for await (const entity of _walkDirectory(rootDirectory)) {
    const { path: entryPath, name, isDirectory } = entity;
    const extension = Path.extname(entryPath);

    if (isDirectory) continue;
    if (options.requireMarkdown && extension !== ".md") continue;

    const thisPath = FS.realpathSync(entryPath);
    const inStartingDirectory = rootDirectory === Path.dirname(thisPath);

    if (options.recursive || inStartingDirectory) {
      const fileContent = await readTextFile(thisPath);
      const fileYAML = P$.parseFrontmatter(fileContent);

      const transformationOptions: TTransformOptions = {
        extension,
        fileContent,
        fileYAML,
        isDirectory,
        name,
        path: entryPath,
      };

      const walkResult = {
        fileContent: options.getFileContent ? fileContent : "",
        fileName: name,
        path: thisPath,
        meta: metaTransformation(transformationOptions),
        yaml: yamlTransformation(transformationOptions),
      };

      const noRequirements = !(options.requireMeta || options.requireYaml);
      const hasMeta = !H$.isEmpty(walkResult.meta);
      const hasYAML = !H$.isEmpty(walkResult.yaml);

      if (noRequirements) {
        walkResults.push(walkResult);
      } else if (options.requireMeta && hasMeta) {
        walkResults.push(walkResult);
      } else if (options.requireYaml && hasYAML) {
        walkResults.push(walkResult);
      }
    }
  }
  return walkResults;
}

export async function readTextFile(filePath: string): Promise<string> {
  if (filePath.length === 0) return "";
  const contents = await FS.promises.readFile(filePath, "utf8");
  return contents;
}

export async function doesFileOrDirectoryExist(
  targetPath: string,
): Promise<boolean> {
  let exists = true;
  try {
    await FS.promises.lstat(targetPath);
  } catch (_error) {
    exists = false;
  }
  return exists;
}

export async function getLocalConfigFile(
  fileNameSubstring: string,
  localDirectory = MetaData.localDirectory,
): Promise<TConfigFile> {
  const baseReadPath = Path.join(process.cwd(), localDirectory);
  const configExists = await doesFileOrDirectoryExist(baseReadPath);
  if (configExists) {
    for (
      const dirEntry of FS.readdirSync(baseReadPath, { withFileTypes: true })
    ) {
      const name = dirEntry.name;
      const isConfigFile = name.indexOf(fileNameSubstring) >= 0;
      if (isConfigFile) {
        const data = FS.readFileSync(Path.join(baseReadPath, name), "utf8");
        return [name, data];
      }
    }
  }
  return [];
}

async function* _walkDirectory(root: string): AsyncGenerator<TWalkEntry> {
  const entries = await FS.promises.readdir(root, { withFileTypes: true });
  for (const entry of entries) {
    const entryPath = Path.join(root, entry.name);
    const isDirectory = entry.isDirectory();
    yield { path: entryPath, name: entry.name, isDirectory };
    if (isDirectory) {
      yield* _walkDirectory(entryPath);
    }
  }
}
