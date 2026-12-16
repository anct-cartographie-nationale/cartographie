import type { z } from 'zod';

export type Model<TSchema extends z.ZodType> = ((input: z.input<TSchema>) => z.output<TSchema>) & {
  readonly schema: TSchema;
};

export type TypeOf<TModel> = TModel extends Model<infer TSchema> ? z.output<TSchema> : never;

export const defineModel = <TSchema extends z.ZodType>(schema: TSchema): Model<TSchema> =>
  Object.assign((input: z.input<TSchema>): z.output<TSchema> => schema.parse(input), { schema });
