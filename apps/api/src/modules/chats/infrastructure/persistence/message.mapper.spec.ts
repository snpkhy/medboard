import { MessageMapper } from './message.mapper';

function row(overrides: Record<string, unknown> = {}): any {
  return {
    id: 'm-1',
    conversationId: 'conv-1',
    senderId: 's-1',
    body: 'hello',
    readAt: new Date('2021-01-02'),
    createdAt: new Date('2021-01-01'),
    ...overrides,
  };
}

describe('MessageMapper.toDomain', () => {
  it('maps a full row including readAt', () => {
    const msg = MessageMapper.toDomain(row());
    expect(msg.id).toBe('m-1');
    expect(msg.conversationId).toBe('conv-1');
    expect(msg.senderId).toBe('s-1');
    expect(msg.body).toBe('hello');
    expect(msg.readAt).toEqual(new Date('2021-01-02'));
  });

  it('converts a null readAt to undefined', () => {
    const msg = MessageMapper.toDomain(row({ readAt: null }));
    expect(msg.readAt).toBeUndefined();
  });
});
