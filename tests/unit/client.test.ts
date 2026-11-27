import { describe, expect, it } from 'vitest';
import { maskPhone } from '../../src/lib/phone';
import { captureUtm, resetUtmForTests } from '../../src/lib/utm';
import { isValidBrPhone } from '../../shared/lead-schema';

describe('máscara de telefone', () => {
  it('formata celular, fixo e número colado com +55', () => {
    expect(maskPhone('15999991234')).toBe('(15) 99999-1234');
    expect(maskPhone('1532221234')).toBe('(15) 3222-1234');
    expect(maskPhone('+55 (15) 99999-1234')).toBe('(15) 99999-1234');
    expect(maskPhone('1')).toBe('(1');
    expect(maskPhone('abc')).toBe('');
  });
  it('validação BR', () => {
    expect(isValidBrPhone('15999991234')).toBe(true);
    expect(isValidBrPhone('00999991234')).toBe(false);
    expect(isValidBrPhone('15899991234')).toBe(false);
    expect(isValidBrPhone('1599999999')).toBe(false);
    expect(isValidBrPhone('15999999999')).toBe(false);
  });
});

describe('UTMs', () => {
  it('captura só UTMs conhecidas e válidas', () => {
    resetUtmForTests();
    const u = captureUtm('?utm_source=google&utm_medium=cpc&utm_campaign=<script>&gclid=abc&utm_term=bar+sp');
    expect(u).toEqual({ utm_source: 'google', utm_medium: 'cpc', utm_term: 'bar sp' });
  });
  it('sem UTMs retorna undefined', () => {
    resetUtmForTests();
    expect(captureUtm('?x=1')).toBeUndefined();
  });
});
