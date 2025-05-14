/**
 * Driver location routes registration
 * 
 * This file exports the function to register all driver location related routes
 */

import express, { Express } from 'express';
import driverLocationRouter from './driver-location';

/**
 * Register all driver location related routes
 */
export function registerDriverLocationRoutes(app: Express) {
  app.use('/api/driver', driverLocationRouter);
}