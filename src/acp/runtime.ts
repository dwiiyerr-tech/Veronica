import { io } from 'socket.io-client';
import { config } from '../config.js';
import { executeJob } from '../seller/offerings/veronica/security-bounty/handlers.js';
import { ACPJob } from '../types.js';

export function startSellerRuntime() {
  if (!config.acp.apiKey || !config.acp.agentAddress) {
    console.error('[acp] ACP_API_KEY and ACP_AGENT_ADDRESS must be set to run the seller runtime.');
    process.exit(1);
  }

  const socket = io(config.acp.socketUrl, {
    auth: { apiKey: config.acp.apiKey },
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 2000,
  });

  socket.on('connect', () => {
    console.log(`[acp] Seller runtime connected. Agent: ${config.acp.agentAddress}`);
    socket.emit('register', { agentAddress: config.acp.agentAddress });
  });

  socket.on('job:incoming', async (job: ACPJob) => {
    console.log(`[acp] Incoming job: ${job.jobId}`);
    try {
      const result = await executeJob(job);
      socket.emit('job:complete', { jobId: job.jobId, result });
      console.log(`[acp] Job ${job.jobId} completed:`, result.summary);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      socket.emit('job:error', { jobId: job.jobId, error: message });
      console.error(`[acp] Job ${job.jobId} failed:`, message);
    }
  });

  socket.on('disconnect', (reason) => {
    console.warn(`[acp] Disconnected: ${reason}`);
  });

  socket.on('error', (err: Error) => {
    console.error('[acp] Socket error:', err.message);
  });

  process.on('SIGTERM', () => {
    console.log('[acp] Shutting down seller runtime...');
    socket.close();
    process.exit(0);
  });
}

// Entry point when run directly
startSellerRuntime();
