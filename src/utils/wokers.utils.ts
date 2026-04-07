import { Worker } from 'node:cluster'
import type { IPerson } from "../domain/interfaces/person.interface";
/** Total number of worker processes to spawn */
export const NUMBER_WORKERS = 7;
/**
 * Determines which worker should handle a given key using modulo sharding.
 * @param key - The record key to shard
 * @returns Index of the target worker
 */
export function getShard(key: number): number {
    return key % NUMBER_WORKERS
}
/**
 * Sends a SET request to the appropriate worker based on key sharding.
 * @param key - The record key used to determine the target shard
 * @param value - The person data to store
 * @param workers - Array of active worker processes
 */
export function sendRequest(key: number, value: IPerson, workers: Worker[]) {
    const shardId = getShard(key);
    const worker = workers[shardId] as Worker;
    worker.send({ type: 'SET', key, value });
}
/**
 * 
 * @param key 
 * @param workers 
 */
export function getRequest(key: number, workers: Worker[]) {
    const shardId = getShard(key)
    const worker = workers[shardId] as Worker;
    worker.send({
        type: 'GET',
        key
    });
}