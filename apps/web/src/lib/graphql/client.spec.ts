/**
 * @jest-environment jsdom
 */

describe('gqlClient endpoint', () => {
  afterEach(() => jest.resetModules());

  it('is an absolute same-origin URL in the browser', async () => {
    // graphql-request feeds the endpoint to `new URL()`, so a bare "/graphql"
    // throws "Failed to construct 'URL': Invalid URL" on the first request —
    // which broke every client-side query in production.
    const { GRAPHQL_URL } = await import('./client');

    expect(() => new URL(GRAPHQL_URL)).not.toThrow();
    expect(new URL(GRAPHQL_URL).origin).toBe(window.location.origin);
    expect(new URL(GRAPHQL_URL).pathname).toBe('/graphql');
  });

  it('routes through the same origin rather than the API host', async () => {
    process.env.API_INTERNAL_URL = 'https://api.example.com/api';
    const { GRAPHQL_URL } = await import('./client');

    // The browser must not reach the API directly: the auth cookie is host-only
    // and cannot cross to another registrable domain.
    expect(GRAPHQL_URL).not.toContain('api.example.com');
  });
});
