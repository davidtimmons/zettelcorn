import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import * as FS from "node:fs";
import * as OS from "node:os";
import * as Path from "node:path";

describe("suite :: COMMANDS/FORMAT", () => {
  let directory: string;
  const note = (...parts: string[]) => Path.join(directory, ...parts);
  const format = (flags: string[], reply = "") =>
    Bun.spawnSync({
      cmd: [process.execPath, "lib/zettelcorn.ts", "format", directory, ...flags],
      stdin: Buffer.from(reply),
    });

  beforeEach(() => {
    directory = FS.mkdtempSync(Path.join(OS.tmpdir(), "zettelcorn-format-"));
  });

  afterEach(() => {
    FS.rmSync(directory, { recursive: true, force: true });
  });

  test("only trims Markdown hard breaks after confirmation", () => {
    const path = note("example.md");
    FS.writeFileSync(path, "one  \ntwo\n");
    const declined = format([], "maybe\n");
    expect(declined.stdout.toString()).toContain("Markdown");
    expect(FS.readFileSync(path, "utf8")).toBe("one  \ntwo\n");
    const accepted = format(["--verbose"], "Y\n");
    expect(accepted.exitCode).toBe(0);
    expect(accepted.stdout.toString()).toContain("example.md");
    expect(FS.readFileSync(path, "utf8")).toBe("one\ntwo\n");
    expect(format([]).stdout.toString()).toContain("No files need formatting");
  });

  test("trims trailing whitespace without reserializing YAML or changing newlines", () => {
    const path = note("note.md");
    FS.writeFileSync(path, "\uFEFF---  \r\ntitle: 'Title' # note\t\r\n---\r\n  body  \n \t\nend\t");
    const result = format(["--silent", "--verbose"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout.toString()).toBe("");
    expect(FS.readFileSync(path, "utf8")).toBe(
      "\uFEFF---\r\ntitle: 'Title' # note\r\n---\r\n  body\n\nend",
    );
  });

  test("respects --markdown and --recursive and skips unchanged or non-text files", () => {
    FS.mkdirSync(note("nested"));
    FS.writeFileSync(note("nested", "note.md"), "line  \n");
    FS.writeFileSync(note("other.txt"), "plain\t");
    FS.writeFileSync(note("image.png"), "data ");
    FS.writeFileSync(note("invalid.md"), Uint8Array.of(0xff, 0x20));
    FS.writeFileSync(note("clean.md"), "clean\n");
    FS.utimesSync(note("clean.md"), 1000, 1000);
    const before = FS.statSync(note("clean.md")).mtimeMs;

    expect(format(["--silent"]).exitCode).toBe(0);
    expect(FS.readFileSync(note("nested", "note.md"), "utf8")).toBe("line  \n");
    expect(FS.readFileSync(note("other.txt"), "utf8")).toBe("plain");
    FS.writeFileSync(note("other.txt"), "still plain  ");
    expect(format(["--silent", "--markdown", "--recursive"]).exitCode).toBe(0);
    expect(FS.readFileSync(note("other.txt"), "utf8")).toBe("still plain  ");
    expect(FS.readFileSync(note("nested", "note.md"), "utf8")).toBe("line\n");
    expect(FS.readFileSync(note("image.png"), "utf8")).toBe("data ");
    expect([...FS.readFileSync(note("invalid.md"))]).toEqual([0xff, 0x20]);
    expect(FS.statSync(note("clean.md")).mtimeMs).toBe(before);
  });
});
