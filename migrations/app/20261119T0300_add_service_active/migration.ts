#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/21f2c67a082870a08e9e27e8f6c906ca9d5e6006c953004a391853641fd6d050/contract';
import startContract from '../../snapshots/21f2c67a082870a08e9e27e8f6c906ca9d5e6006c953004a391853641fd6d050/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/4d0638a3720f6f294313eefa19e794764410a6697a7221fca21a38818376ffe0/contract';
import endContract from '../../snapshots/4d0638a3720f6f294313eefa19e794764410a6697a7221fca21a38818376ffe0/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'services',
        column: col('active', 'bool', {
          notNull: true,
          default: lit(true),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
