import * as migration_20261128_134150_english_names from './20261128_134150_english_names';
import * as migration_20261128_150111_payload_3_94 from './20261128_150111_payload_3_94';
import * as migration_20261229_151205_cla_sign_in from './20261229_151205_cla_sign_in';

export const migrations = [
  {
    up: migration_20261128_134150_english_names.up,
    down: migration_20261128_134150_english_names.down,
    name: '20261128_134150_english_names',
  },
  {
    up: migration_20261128_150111_payload_3_94.up,
    down: migration_20261128_150111_payload_3_94.down,
    name: '20261128_150111_payload_3_94',
  },
  {
    up: migration_20261229_151205_cla_sign_in.up,
    down: migration_20261229_151205_cla_sign_in.down,
    name: '20261229_151205_cla_sign_in'
  },
];
