#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/23ae1e1d3b31fed4d69f35d6cf40e9c0afb472e0fa9cc42edd0024c588a0706e/contract';
import endContract from '../../snapshots/23ae1e1d3b31fed4d69f35d6cf40e9c0afb472e0fa9cc42edd0024c588a0706e/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/4d0638a3720f6f294313eefa19e794764410a6697a7221fca21a38818376ffe0/contract';
import startContract from '../../snapshots/4d0638a3720f6f294313eefa19e794764410a6697a7221fca21a38818376ffe0/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'professional_services',
        columns: [
          col('professional_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('service_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['professional_id', 'service_id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'professional_services',
        index: 'professional_services_professional_id_idx_70a95815',
        columns: ['professional_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'professional_services',
        index: 'professional_services_service_id_idx_cd05e196',
        columns: ['service_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'professional_services',
        foreignKey: {
          name: 'professional_services_professional_id_fkey',
          columns: ['professional_id'],
          references: { schema: 'public', table: 'professionals', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'professional_services',
        foreignKey: {
          name: 'professional_services_service_id_fkey',
          columns: ['service_id'],
          references: { schema: 'public', table: 'services', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
