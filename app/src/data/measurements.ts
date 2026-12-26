import { db } from './db';
import { insert, remove, replace, type Saved } from './store';
import type { Measurement, MeasurementContent } from './types';
import { useLive } from './useLive';

export const addMeasurement = (content: MeasurementContent): Promise<Saved> =>
  insert<MeasurementContent>(db.measurements, content);
export const updateMeasurement = (id: string, content: MeasurementContent): Promise<Saved> =>
  replace<MeasurementContent>(db.measurements, id, content);
export const deleteMeasurement = (id: string): Promise<Saved> => remove(db.measurements, id);

/** All of them, newest first. */
export const useMeasurements = (): Measurement[] | undefined => useLive(async () => {
  const found = await db.measurements.orderBy('date').reverse().toArray();
  return found.filter((measurement) => measurement.deleted_at === null);
}, []);
