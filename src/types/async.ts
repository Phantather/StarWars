/**
 * Lifecycle of a fetch.
 *  idle    — nothing requested yet (no selection made)
 *  loading — request in flight
 *  ready   — data present
 *  error   — request failed for a reason other than cleanup abort
 */
export type AsyncStatus = 'idle' | 'loading' | 'ready' | 'error'
