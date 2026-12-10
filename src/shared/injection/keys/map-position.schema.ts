import { z } from 'zod';

const optionalNumber = z
  .string()
  .transform((val) => Number.parseFloat(val))
  .pipe(z.number().finite())
  .optional()
  .catch(undefined);

export const mapPositionSchema = z.object({
  latitude: optionalNumber,
  longitude: optionalNumber,
  zoom: optionalNumber
});
