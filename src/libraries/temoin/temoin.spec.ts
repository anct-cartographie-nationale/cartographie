import { firstValueFrom, lastValueFrom, take } from 'rxjs';
import { within } from 'storybook/test';
import { describe, expect, it } from 'vitest';
import { actionTemoin, recus, temoin } from './temoin';

describe('temoin', () => {
  it('should start with no received value', async () => {
    expect(await firstValueFrom(temoin<string>().recus$)).toStrictEqual([]);
  });

  it('should keep the initial values then the received ones, in order', async () => {
    const adresses = temoin('Brest');
    adresses.recevoir('Quimper');

    expect(await lastValueFrom(adresses.recus$.pipe(take(3)))).toStrictEqual(['Brest', 'Quimper']);
  });

  it('should give the initial value as the last one before anything is received', async () => {
    expect(await firstValueFrom(temoin('Brest').dernier$)).toBe('Brest');
  });
});

describe('actionTemoin', () => {
  it('should answer with the given response and record the input', async () => {
    const envoi = actionTemoin<string, { succes: boolean }>({ succes: true });

    expect(await envoi.action('Bonjour')).toStrictEqual({ succes: true });
    expect(await firstValueFrom(envoi.dernier$)).toBe('Bonjour');
  });

  it('should answer at once without delay', async () => {
    const { action } = actionTemoin<string, string>('envoyé');

    expect(await Promise.race([action('Bonjour'), Promise.resolve('en cours')])).toBe('envoyé');
  });

  it('should keep the sender waiting before a delayed answer', async () => {
    const { action } = actionTemoin<string, string>('envoyé', 10);

    expect(await Promise.race([action('Bonjour'), Promise.resolve('en cours')])).toBe('en cours');
  });

  it('should give the response after the delay', async () => {
    expect(await actionTemoin<string, string>('envoyé', 10).action('Bonjour')).toBe('envoyé');
  });
});

describe('recus', () => {
  it('should read the values written in the labelled output', () => {
    document.body.innerHTML = '<output aria-label="Envois">["Bonjour","Merci"]</output>';

    expect(recus(within(document.body), 'Envois')).toStrictEqual(['Bonjour', 'Merci']);
  });
});
