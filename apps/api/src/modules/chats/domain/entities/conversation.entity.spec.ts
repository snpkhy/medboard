import { DomainException } from '../../../../shared/domain/domain.exception';

import { Conversation } from './conversation.entity';

function makeConversation(): Conversation {
  return Conversation.create({
    id: 'conv-1',
    applicationId: 'app-1',
    doctorId: 'doc-1',
    employerId: 'emp-1',
  });
}

describe('Conversation entity', () => {
  it('exposes its participants and stamps timestamps', () => {
    const conv = makeConversation();
    expect(conv.applicationId).toBe('app-1');
    expect(conv.doctorId).toBe('doc-1');
    expect(conv.employerId).toBe('emp-1');
    expect(conv.createdAt).toBeInstanceOf(Date);
    expect(conv.updatedAt).toBeInstanceOf(Date);
  });

  describe('isParticipant()', () => {
    it('recognizes the doctor and the employer', () => {
      const conv = makeConversation();
      expect(conv.isParticipant('doc-1')).toBe(true);
      expect(conv.isParticipant('emp-1')).toBe(true);
    });

    it('rejects an unrelated user', () => {
      expect(makeConversation().isParticipant('stranger')).toBe(false);
    });
  });

  describe('assertParticipant()', () => {
    it('passes for a participant', () => {
      expect(() => makeConversation().assertParticipant('doc-1')).not.toThrow();
    });

    it('throws for a non-participant', () => {
      expect(() => makeConversation().assertParticipant('stranger')).toThrow(DomainException);
    });
  });

  describe('counterpartOf()', () => {
    it('returns the employer for the doctor and vice versa', () => {
      const conv = makeConversation();
      expect(conv.counterpartOf('doc-1')).toBe('emp-1');
      expect(conv.counterpartOf('emp-1')).toBe('doc-1');
    });

    it('throws for a non-participant', () => {
      expect(() => makeConversation().counterpartOf('stranger')).toThrow(DomainException);
    });
  });
});
