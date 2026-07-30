import { getErrorMessage } from './errors';

describe('getErrorMessage', () => {
  it('extracts the first GraphQL error message from response.errors', () => {
    const err = {
      response: { errors: [{ message: 'Email already in use' }, { message: 'second' }] },
    };
    expect(getErrorMessage(err)).toBe('Email already in use');
  });

  it('prefers the GraphQL message even when err is also an Error', () => {
    const err = Object.assign(new Error('low-level transport error'), {
      response: { errors: [{ message: 'Validation failed' }] },
    });
    expect(getErrorMessage(err)).toBe('Validation failed');
  });

  it('falls back to Error.message when there is no GraphQL message', () => {
    expect(getErrorMessage(new Error('Boom happened'))).toBe('Boom happened');
  });

  it('ignores fetch-failed style messages and uses the default', () => {
    expect(getErrorMessage(new Error('fetch failed'))).toBe(
      'Something went wrong. Please try again.',
    );
    expect(getErrorMessage(new Error('TypeError: fetch is not defined'))).toBe(
      'Something went wrong. Please try again.',
    );
  });

  it('drops technical infrastructure messages and uses the fallback', () => {
    expect(getErrorMessage(new Error('connect ECONNREFUSED 127.0.0.1:3001'), 'Friendly')).toBe(
      'Friendly',
    );
    expect(getErrorMessage(new Error('Request timed out'), 'Friendly')).toBe('Friendly');
    expect(
      getErrorMessage(
        { response: { errors: [{ message: 'Received status code 500' }] } },
        'Friendly',
      ),
    ).toBe('Friendly');
    expect(
      getErrorMessage({ response: { errors: [{ message: 'Internal server error' }] } }, 'Friendly'),
    ).toBe('Friendly');
    expect(getErrorMessage(new Error('Cannot read properties of undefined'), 'Friendly')).toBe(
      'Friendly',
    );
  });

  it('never surfaces raw authorization errors from the API', () => {
    // Nest sends these as plain English GraphQL messages; showing them verbatim
    // leaked "Forbidden resource" into the applications page.
    expect(
      getErrorMessage({ response: { errors: [{ message: 'Forbidden resource' }] } }, 'Friendly'),
    ).toBe('Friendly');
    expect(
      getErrorMessage({ response: { errors: [{ message: 'Unauthorized' }] } }, 'Friendly'),
    ).toBe('Friendly');
    expect(getErrorMessage(new Error('Access denied'), 'Friendly')).toBe('Friendly');
  });

  it('falls back on an auth error code even when the wording reads like plain English', () => {
    // The real guard reply: innocuous-looking text that no regex would catch.
    expect(
      getErrorMessage(
        {
          response: {
            errors: [
              {
                message: 'No sb-access-token cookie found',
                extensions: { code: 'UNAUTHENTICATED' },
              },
            ],
          },
        },
        'Friendly',
      ),
    ).toBe('Friendly');

    expect(
      getErrorMessage(
        { response: { errors: [{ message: 'anything', extensions: { code: 'FORBIDDEN' } }] } },
        'Friendly',
      ),
    ).toBe('Friendly');
  });

  it('still surfaces a business message that carries a harmless code', () => {
    expect(
      getErrorMessage(
        {
          response: {
            errors: [{ message: 'Email already in use', extensions: { code: 'BAD_USER_INPUT' } }],
          },
        },
        'Friendly',
      ),
    ).toBe('Email already in use');
  });

  it('still surfaces genuine business messages', () => {
    expect(
      getErrorMessage({ response: { errors: [{ message: 'Email already in use' }] } }, 'Friendly'),
    ).toBe('Email already in use');
  });

  it('uses the default fallback for unknown shapes', () => {
    expect(getErrorMessage(undefined)).toBe('Something went wrong. Please try again.');
    expect(getErrorMessage(null)).toBe('Something went wrong. Please try again.');
    expect(getErrorMessage('a plain string')).toBe('Something went wrong. Please try again.');
    expect(getErrorMessage({})).toBe('Something went wrong. Please try again.');
  });

  it('honors a custom fallback string', () => {
    expect(getErrorMessage(undefined, 'Custom fallback')).toBe('Custom fallback');
    expect(getErrorMessage(new Error('fetch failed'), 'Custom fallback')).toBe('Custom fallback');
  });

  it('falls back when response.errors is empty', () => {
    expect(getErrorMessage({ response: { errors: [] } })).toBe(
      'Something went wrong. Please try again.',
    );
  });
});
