export class SendNotificationUseCase {
  public async execute(payload: unknown): Promise<void> {
    if (!payload) {
      throw new Error('payload is required');
    }
  }
}
