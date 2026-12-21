import { pipe } from 'effect';
import {
  all,
  catch as catchError,
  type Effect,
  fail,
  flatMap,
  map,
  runPromise,
  sleep,
  succeed,
  sync,
  tapError,
  tryPromise
} from 'effect/Effect';
import { get, makeUnsafe, set } from 'effect/Ref';
import type { Suggestions } from './suggestions';

export type Found<TItem> = { items: TItem[]; unavailable: string[] };

export type SuggestionSource<TItem> = { name: string; search: (input: string) => Effect<TItem[], Error> };

export type SignalerUneSourceIndisponible = (source: string) => void;

type SourceOutcome<TItem> = { items: TItem[] } | { unavailable: string };

const outcomeOf = <TItem>(
  { name, search }: SuggestionSource<TItem>,
  input: string,
  signaler: SignalerUneSourceIndisponible
): Effect<SourceOutcome<TItem>> =>
  pipe(
    search(input),
    map((items): SourceOutcome<TItem> => ({ items })),
    tapError(() => sync(() => signaler(name))),
    catchError(() => succeed<SourceOutcome<TItem>>({ unavailable: name }))
  );

const foundFrom = <TItem>(outcomes: SourceOutcome<TItem>[]): Found<TItem> => ({
  items: outcomes.flatMap((outcome) => ('items' in outcome ? outcome.items : [])),
  unavailable: outcomes.flatMap((outcome) => ('unavailable' in outcome ? [outcome.unavailable] : []))
});

export const searchAcross =
  <TItem>(sources: SuggestionSource<TItem>[], signaler: SignalerUneSourceIndisponible) =>
  (input: string): Effect<Found<TItem>, Error> =>
    pipe(
      all(
        sources.map((source) => outcomeOf(source, input, signaler)),
        { concurrency: 'unbounded' }
      ),
      map(foundFrom),
      flatMap((found) =>
        found.unavailable.length === sources.length
          ? fail(new Error(`Recherche indisponible : ${found.unavailable.join(', ')}`))
          : succeed(found)
      )
    );

export const searchAcrossLoaded =
  <TItem>(sources: () => Promise<SuggestionSource<TItem>[]>, signaler: SignalerUneSourceIndisponible) =>
  (input: string): Effect<Found<TItem>, Error> =>
    pipe(
      tryPromise({ try: sources, catch: (erreur) => (erreur instanceof Error ? erreur : new Error(String(erreur))) }),
      flatMap((loaded) => searchAcross(loaded, signaler)(input))
    );

export type DebounceOptions = {
  minLength?: number;
  delay?: number;
};

const DEFAULT_MIN_LENGTH = 3;
const DEFAULT_DELAY = 300;

const settledSuggestions = <TItem>({ items, unavailable }: Found<TItem>): Suggestions<TItem> =>
  unavailable.length > 0 ? { items, isLoading: false, unavailable } : { items, isLoading: false };

type SearchOutcome<TItem> = Found<TItem> | { error: string };

export const debouncedSuggestions = <TItem>(
  search: (input: string) => Effect<Found<TItem>, Error>,
  { minLength = DEFAULT_MIN_LENGTH, delay = DEFAULT_DELAY }: DebounceOptions = {}
): ((input: string) => Promise<Suggestions<TItem>>) => {
  const latestInputRef = makeUnsafe('');
  const settledInputRef = makeUnsafe('');
  const settledItemsRef = makeUnsafe<TItem[]>([]);

  const staleSuggestions = (): Effect<Suggestions<TItem>> =>
    pipe(
      get(settledItemsRef),
      flatMap((items) =>
        pipe(
          get(latestInputRef),
          flatMap((latest) => get(settledInputRef).pipe(map((settled) => ({ items, isLoading: latest !== settled }))))
        )
      )
    );

  const settle = (input: string, outcome: SearchOutcome<TItem>): Effect<Suggestions<TItem>> =>
    pipe(
      set(settledInputRef, input),
      flatMap(() => ('items' in outcome ? set(settledItemsRef, outcome.items) : set(settledItemsRef, []))),
      map(() => ('items' in outcome ? settledSuggestions(outcome) : { items: [], isLoading: false, error: outcome.error }))
    );

  const runSearch = (input: string): Effect<Suggestions<TItem>> =>
    pipe(
      search(input),
      map((found): SearchOutcome<TItem> => found),
      catchError((error) => succeed<SearchOutcome<TItem>>({ error: error.message })),
      flatMap((outcome) =>
        get(latestInputRef).pipe(flatMap((latest) => (latest === input ? settle(input, outcome) : staleSuggestions())))
      )
    );

  return (input: string): Promise<Suggestions<TItem>> =>
    input.trim().length < minLength
      ? Promise.resolve({ items: [], isLoading: false })
      : runPromise(
          pipe(
            set(latestInputRef, input),
            flatMap(() => sleep(delay)),
            flatMap(() => get(latestInputRef)),
            flatMap((latest) => (latest === input ? runSearch(input) : staleSuggestions()))
          )
        );
};
