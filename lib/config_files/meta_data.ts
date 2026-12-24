/**
 * Meta data concerning the configuration files and where to expect them on the local system.
 * @protected
 * @module config_files/meta_data
 * @see module:config_files/mod
 */

import * as $ from "#utilities";

/// TYPES ///

interface TTokens {
  [token: string]: {
    id: string;
    create: (date?: Date) => string | number;
  };
}

interface TData {
  fileCount: number;
  localDirectory: string;
  tokens: TTokens;
}

/// LOGIC ///

export const data: TData = {
  fileCount: 2, // Number of files to be copied to the local hard drive.
  localDirectory: ".zettelcorn",
  tokens: {
    "{id}": {
      id: "id",
      create: $.getTimestamp,
    },
  },
};
