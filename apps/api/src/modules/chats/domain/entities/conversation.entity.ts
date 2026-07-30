import { AggregateRoot } from '../../../../shared/domain/aggregate-root.base';
import { DomainException } from '../../../../shared/domain/domain.exception';

export interface ConversationProps {
  applicationId: string;
  doctorId: string;
  employerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export class Conversation extends AggregateRoot<string> {
  private constructor(
    id: string,
    private props: ConversationProps,
  ) {
    super(id);
  }

  static create(args: {
    id: string;
    applicationId: string;
    doctorId: string;
    employerId: string;
  }): Conversation {
    const now = new Date();
    return new Conversation(args.id, { ...args, createdAt: now, updatedAt: now });
  }

  static restore(id: string, props: ConversationProps): Conversation {
    return new Conversation(id, props);
  }

  isParticipant(userId: string): boolean {
    return userId === this.props.doctorId || userId === this.props.employerId;
  }

  assertParticipant(userId: string): void {
    if (!this.isParticipant(userId)) {
      throw new DomainException('User is not a participant of this conversation');
    }
  }

  counterpartOf(userId: string): string {
    this.assertParticipant(userId);
    return userId === this.props.doctorId ? this.props.employerId : this.props.doctorId;
  }

  get applicationId(): string {
    return this.props.applicationId;
  }
  get doctorId(): string {
    return this.props.doctorId;
  }
  get employerId(): string {
    return this.props.employerId;
  }
  get createdAt(): Date {
    return this.props.createdAt;
  }
  get updatedAt(): Date {
    return this.props.updatedAt;
  }
}
