import cluster, { isPrimary, Worker } from 'node:cluster'
import { faker } from '@faker-js/faker'
import { NUMBER_WORKERS, sendRequest } from './utils/wokers.utils';
import type { IPerson } from './domain/interfaces/person.interface';
/** Destructure fork from the cluster default export (Bun compatibility) */
const { fork } = cluster;

/**
 * Entry point. Forks worker processes if running as primary,
 * otherwise sets up the worker's message handler to handle SET operations.
 */
function main() {
    if (isPrimary) {
        const workers: Worker[] = []
        for (let i = 0; i < NUMBER_WORKERS; i++) {
            workers.push(fork())
        }
        
        for (let i = 0; i < 10000; i++) {
            sendRequest(i, {
                name: faker.person.fullName(),
                country: faker.location.country(),
                phone: faker.phone.number(),
                date: faker.date.birthdate().toISOString()
            }, workers);
        }
    } else {
        let counter = 0;
        const database: Map<number, IPerson> = new Map();

        process.on('message', (message: any) => {
            if (message.type === 'SET') {
                counter++;
                database.set(message.key, message.value)
                process.send?.({
                    status: 'OK',
                    key: message.key,
                    workerId: ((cluster.worker) as Worker).id
                });
                if (counter % 1000 === 0) {
                    console.log(`Worker ${cluster.worker?.id} processed ${counter}`);
                }
            }
            if (message.type === 'GET') {
                const value = database.get(message.key);
                process.send?.({
                    type: 'GET_RESPONSE',
                    key: message.key,
                    value,
                    workerId: cluster.worker?.id
                });
            }
        })
    }
}

main()
