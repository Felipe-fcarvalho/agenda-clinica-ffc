#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/21f2c67a082870a08e9e27e8f6c906ca9d5e6006c953004a391853641fd6d050/contract';
import endContract from '../../snapshots/21f2c67a082870a08e9e27e8f6c906ca9d5e6006c953004a391853641fd6d050/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'clinics',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('slug', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('timezone', 'text', {
            notNull: true,
            default: lit('America/Sao_Paulo'),
            codecRef: { codecId: 'pg/text@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'professionals',
        columns: [
          col('active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('clinic_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('specialty', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'services',
        columns: [
          col('clinic_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('duration_minutes', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('price_cents', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'working_hours',
        columns: [
          col('end_minute', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('professional_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('start_minute', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('weekday', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'clinics',
        constraint: 'clinics_slug_key',
        columns: ['slug'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'professionals',
        index: 'professionals_clinic_id_idx_4265e318',
        columns: ['clinic_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'services',
        index: 'services_clinic_id_idx_4265e318',
        columns: ['clinic_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'working_hours',
        index: 'working_hours_professional_id_idx_70a95815',
        columns: ['professional_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'working_hours',
        index: 'working_hours_professional_id_weekday_idx_ea6b476e',
        columns: ['professional_id', 'weekday'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'professionals',
        foreignKey: {
          name: 'professionals_clinic_id_fkey',
          columns: ['clinic_id'],
          references: { schema: 'public', table: 'clinics', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'services',
        foreignKey: {
          name: 'services_clinic_id_fkey',
          columns: ['clinic_id'],
          references: { schema: 'public', table: 'clinics', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'working_hours',
        foreignKey: {
          name: 'working_hours_professional_id_fkey',
          columns: ['professional_id'],
          references: { schema: 'public', table: 'professionals', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
