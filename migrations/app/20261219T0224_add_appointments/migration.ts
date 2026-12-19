#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/1cdfa785c3f0419a287eb4066e814eaea2e5cfa5b8fb69869f1624bfc261f4c4/contract';
import endContract from '../../snapshots/1cdfa785c3f0419a287eb4066e814eaea2e5cfa5b8fb69869f1624bfc261f4c4/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/23ae1e1d3b31fed4d69f35d6cf40e9c0afb472e0fa9cc42edd0024c588a0706e/contract';
import startContract from '../../snapshots/23ae1e1d3b31fed4d69f35d6cf40e9c0afb472e0fa9cc42edd0024c588a0706e/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'appointments',
        columns: [
          col('client_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('ends_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('professional_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('service_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('starts_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('scheduled'),
            codecRef: { codecId: 'pg/text@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'appointments',
        index: 'appointments_client_id_idx_1bb5a570',
        columns: ['client_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'appointments',
        index: 'appointments_professional_id_idx_70a95815',
        columns: ['professional_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'appointments',
        index: 'appointments_professional_id_starts_at_idx_3f7225cd',
        columns: ['professional_id', 'starts_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'appointments',
        index: 'appointments_service_id_idx_cd05e196',
        columns: ['service_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'appointments',
        foreignKey: {
          name: 'appointments_professional_id_fkey',
          columns: ['professional_id'],
          references: { schema: 'public', table: 'professionals', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'appointments',
        foreignKey: {
          name: 'appointments_service_id_fkey',
          columns: ['service_id'],
          references: { schema: 'public', table: 'services', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
