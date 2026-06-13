import { ConversationMapper } from './conversation.mapper';

function row(overrides: Record<string, unknown> = {}): any {
  return {
    id: 'conv-1',
    applicationId: 'app-1',
    createdAt: new Date('2020-01-01'),
    updatedAt: new Date('2020-06-01'),
    application: { doctorId: 'doc-1', job: { employerId: 'emp-1' } },
    ...overrides,
  };
}

describe('ConversationMapper.toDomain', () => {
  it('derives participants from the nested application/job relation', () => {
    const conv = ConversationMapper.toDomain(row());
    expect(conv.id).toBe('conv-1');
    expect(conv.applicationId).toBe('app-1');
    expect(conv.doctorId).toBe('doc-1');
    expect(conv.employerId).toBe('emp-1');
    expect(conv.isParticipant('doc-1')).toBe(true);
    expect(conv.isParticipant('emp-1')).toBe(true);
  });
});
