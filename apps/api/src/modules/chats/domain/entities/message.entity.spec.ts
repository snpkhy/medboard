import { DomainException } from '../../../../shared/domain/domain.exception';

import { Message, MESSAGE_BODY_MAX_LENGTH } from './message.entity';

function create(body: string): Message {
  return Message.create({ id: 'm-1', conversationId: 'c-1', senderId: 's-1', body });
}

describe('Message entity', () => {
  describe('create()', () => {
    it('trims surrounding whitespace from the body', () => {
      const msg = create('  hello world  ');
      expect(msg.body).toBe('hello world');
      expect(msg.conversationId).toBe('c-1');
      expect(msg.senderId).toBe('s-1');
      expect(msg.createdAt).toBeInstanceOf(Date);
      expect(msg.readAt).toBeUndefined();
    });

    it('throws on an empty body', () => {
      expect(() => create('')).toThrow(DomainException);
    });

    it('throws on a whitespace-only body', () => {
      expect(() => create('    ')).toThrow(DomainException);
    });

    it('accepts a body exactly at the max length', () => {
      const body = 'a'.repeat(MESSAGE_BODY_MAX_LENGTH);
      expect(() => create(body)).not.toThrow();
    });

    it('throws when the body exceeds the max length', () => {
      const body = 'a'.repeat(MESSAGE_BODY_MAX_LENGTH + 1);
      expect(() => create(body)).toThrow(DomainException);
    });
  });
});
