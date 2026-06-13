import { Message } from '../../domain/entities/message.entity';

import { toMessageReadModel } from './message.read-model.mapper';

describe('toMessageReadModel', () => {
  it('maps every field from the domain message', () => {
    const readAt = new Date('2021-01-02');
    const msg = Message.restore('m1', {
      conversationId: 'c1',
      senderId: 's1',
      body: 'hello',
      readAt,
      createdAt: new Date('2021-01-01'),
    });

    const rm = toMessageReadModel(msg);

    expect(rm).toEqual({
      id: 'm1',
      conversationId: 'c1',
      senderId: 's1',
      body: 'hello',
      readAt,
      createdAt: new Date('2021-01-01'),
    });
  });

  it('carries undefined readAt through', () => {
    const msg = Message.create({ id: 'm1', conversationId: 'c1', senderId: 's1', body: 'hi' });
    expect(toMessageReadModel(msg).readAt).toBeUndefined();
  });
});
