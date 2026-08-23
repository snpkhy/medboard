import { BadRequestException, NotFoundException, PayloadTooLargeException } from '@nestjs/common';

import { UpdateAvatarUseCase } from './update-avatar.use-case';

describe('UpdateAvatarUseCase', () => {
  let userRepository: { findById: jest.Mock; save: jest.Mock };
  let storage: { uploadPublic: jest.Mock; remove: jest.Mock };
  let useCase: UpdateAvatarUseCase;

  beforeEach(() => {
    userRepository = { findById: jest.fn(), save: jest.fn() };
    storage = { uploadPublic: jest.fn(), remove: jest.fn() };
    useCase = new UpdateAvatarUseCase(userRepository as any, storage as any);
  });

  const mockUser = {
    id: 'u1',
    avatarUrl: null,
    updateAvatarUrl: jest.fn(),
  };

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('uploads valid image and updates user', async () => {
    userRepository.findById.mockResolvedValue(mockUser);
    storage.uploadPublic.mockResolvedValue('https://example.com/avatars/u1.jpg');

    await useCase.execute('u1', {
      base64Image: 'base64data',
      mimeType: 'image/jpeg',
    });

    expect(storage.uploadPublic).toHaveBeenCalledWith(
      expect.stringContaining('u1.'),
      expect.any(Buffer),
      'image/jpeg',
    );
    expect(mockUser.updateAvatarUrl).toHaveBeenCalledWith('https://example.com/avatars/u1.jpg');
    expect(userRepository.save).toHaveBeenCalledWith(mockUser);
  });

  it('throws NotFound when user does not exist', async () => {
    userRepository.findById.mockResolvedValue(null);
    await expect(
      useCase.execute('u1', { base64Image: 'data', mimeType: 'image/jpeg' }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('rejects missing image', async () => {
    userRepository.findById.mockResolvedValue(mockUser);
    await expect(
      useCase.execute('u1', { base64Image: '', mimeType: 'image/jpeg' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects non-image mimeType', async () => {
    userRepository.findById.mockResolvedValue(mockUser);
    await expect(
      useCase.execute('u1', { base64Image: 'data', mimeType: 'application/pdf' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects oversized payload', async () => {
    userRepository.findById.mockResolvedValue(mockUser);
    // Buffer length > 5MB
    const largeBuffer = Buffer.alloc(6 * 1024 * 1024).toString('base64');
    await expect(
      useCase.execute('u1', { base64Image: largeBuffer, mimeType: 'image/jpeg' }),
    ).rejects.toBeInstanceOf(PayloadTooLargeException);
  });
});
