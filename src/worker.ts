import { Worker, NativeConnection } from '@temporalio/worker';
import * as activities from './temporal/activities';

const TEMPORAL_TASK_QUEUE = 'hotel-orchestrator';
console.log("Worker process started!");

export async function configureAndRunWorker() {
  const temporalAddress = 'host.docker.internal:7233';

  console.log(`Starting Temporal Worker connecting to: ${temporalAddress}`);

  const connection = await NativeConnection.connect({ 
    address: temporalAddress 
  });

  try {
    const worker = await Worker.create({
      connection, 
      workflowsPath: require.resolve('./temporal/workflow'),
      activities,
      taskQueue: TEMPORAL_TASK_QUEUE,
    });

    await worker.run();
    console.log('Temporal Worker shut down.');
  } finally {
    await connection.close();
  }
}

if (process.env.SERVICE_ROLE === 'worker') {
  configureAndRunWorker().catch(err => {
    console.error('Fatal error running Temporal Worker:', err);
    process.exit(1);
  });
}
