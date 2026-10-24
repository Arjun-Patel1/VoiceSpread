import { PgBoss } from 'pg-boss';

const globalForBoss = globalThis as unknown as {
  pgBoss: PgBoss | undefined;
};

export function getPgBoss(): PgBoss {
  if (globalForBoss.pgBoss) {
    return globalForBoss.pgBoss;
  }

  // Connect pg-boss directly via Supabase DIRECT_URL (session port 5432) or DATABASE_URL
  const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;

  const boss = new PgBoss({
    connectionString,
    application_name: 'go-online-worker',
    // In production Supabase, schema 'pgboss' isolates queue tables cleanly
    schema: 'pgboss',
  });

  if (process.env.NODE_ENV !== 'production') {
    globalForBoss.pgBoss = boss;
  }

  return boss;
}

/**
 * Enqueue a job with a deterministic singleton key to prevent duplicate processing.
 */
export async function enqueueJob(
  queueName: string,
  payload: Record<string, unknown>,
  options: { singletonKey?: string; startAfter?: number } = {}
): Promise<string | null> {
  const isDummy =
    !process.env.DATABASE_URL ||
    process.env.DATABASE_URL.includes('dummyprojectid') ||
    process.env.DATABASE_URL.includes('dummy');

  // Handle BigInt serialization safely
  const sanitizedPayload = JSON.parse(
    JSON.stringify(payload, (_key, value) =>
      typeof value === 'bigint' ? value.toString() : value
    )
  );

  if (isDummy) {
    // Return mock job ID in offline/dummy mode
    return `job-dummy-${Date.now()}`;
  }

  try {
    const boss = getPgBoss();
    await boss.start();
    const jobId = await boss.send(
      queueName,
      sanitizedPayload,
      {
        singletonKey: options.singletonKey,
        startAfter: options.startAfter,
      }
    );
    return jobId;
  } catch (err) {
    console.error(`[QueueBoss] Failed to enqueue to ${queueName}:`, err);
    return null;
  }
}
