import { describe, expect, test } from "bun:test";
import { FileSystemUtilities as FS$ } from "#utilities";

const EMPTY_FILE = {
  fileContent: "",
  fileName: "",
  meta: "",
  path: "",
  yaml: {},
};

describe("suite :: UTILITIES/FILE_SYSTEM/WRITE", () => {
  test("writeQueuedFiles() should write every file in the final batch", async () => {
    for (const length of [100, 101, 200, 201]) {
      const files = Array.from({ length }, (_, i) => ({
        ...EMPTY_FILE,
        path: String(i),
      }));
      const written: string[] = [];
      await FS$.writeQueuedFiles(
        async (_, file) => {
          written.push(file.path);
        },
        { silent: true },
        files,
      );

      expect(written).toEqual(files.map((file) => file.path));
    }
  });

  test("writeQueuedFiles() should wait for sibling writes to settle before returning a write error", async () => {
    let settled = false;
    const files = [
      { ...EMPTY_FILE, path: "fail" },
      { ...EMPTY_FILE, path: "slow" },
    ];

    const result = await FS$.writeQueuedFiles(
      async (_, file) => {
        if (file.path === "fail") {
          throw Error("Write failed");
        }
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
        settled = true;
      },
      { silent: true },
      files,
    );

    expect(result.status).toEqual(FS$.TWriteStatusCodes.WRITE_ERROR);
    expect(result.error?.message).toEqual("Write failed");
    expect(settled).toBe(true);
  });

  test("writeQueuedFiles() should return a result status", async () => {
    // setup
    const options = { silent: true };
    const writeSuccess = async (_x: unknown, _y: unknown) => {};
    const writeFailure = async (_x: unknown, _y: unknown) => {
      throw Error("Surprise!");
    };

    // test
    let result: FS$.TWriteResult;
    result = await FS$.writeQueuedFiles(writeSuccess, options, [EMPTY_FILE]);
    expect(result.status).toEqual(FS$.TWriteStatusCodes.OK);
    expect(result.error).toBeUndefined();

    result = await FS$.writeQueuedFiles(writeFailure, options, [EMPTY_FILE]);
    expect(result.status).toEqual(FS$.TWriteStatusCodes.WRITE_ERROR);
    expect(result.error?.message).toEqual("Surprise!");

    result = await FS$.writeQueuedFiles(writeFailure, options, []);
    expect(result.status).toEqual(FS$.TWriteStatusCodes.EMPTY_WRITE_QUEUE);
    expect(result.error?.message || "").toContain("empty");
  });

  test("writeQueuedFiles() should print a message when starting and finishing writes", async () => {
    // setup
    const originalConsoleLog = console.log;
    const write = async (_x: unknown, _y: unknown) => {};
    const options = { verbose: true, silent: false };

    // test
    let callCount = 0;
    console.log = (msg: unknown) => {
      if (callCount === 0) {
        expect(msg as string).toContain("Modified files:");
      }
      if (callCount === 1) {
        expect(msg as string).toContain("Processed 0 files.");
      }
      if (callCount > 1) {
        throw new Error("Log called too many times in this test.");
      }
      callCount += 1;
    };
    await FS$.writeQueuedFiles(write, options, []);

    // cleanup
    console.log = originalConsoleLog;
  });

  test("writeQueuedFiles() should wait for all queued files to be written", async () => {
    // setup
    const options = { verbose: true, silent: false };
    const originalConsoleLog = console.log;
    let callCount = 0;
    console.log = () => {
      callCount += 1;
    };

    // test
    let writeCount = 0;
    const write = async (_x: unknown, _y: unknown) => {
      expect(callCount).toEqual(1);
      writeCount += 1;
    };

    await FS$.writeQueuedFiles(write, options, [
      EMPTY_FILE,
      EMPTY_FILE,
      EMPTY_FILE,
      EMPTY_FILE,
    ]);
    expect(callCount).toEqual(2);
    expect(writeCount).toEqual(4);

    // cleanup
    console.log = originalConsoleLog;
  });

  test("writeQueuedFiles() should handle a large file queue", async () => {
    // setup
    const options = { silent: true };
    const write = async (_x: unknown, _y: unknown) => {};
    const fileQueue = [];
    for (let i = 0, len = 5000; i < len; i++) {
      fileQueue.push(Object.assign({}, EMPTY_FILE));
    }

    // test
    const writeResult: FS$.TWriteResult = await FS$.writeQueuedFiles(
      write,
      options,
      fileQueue,
    );
    expect(writeResult.status).toEqual(FS$.TWriteStatusCodes.OK);
  });
});
