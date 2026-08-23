import { NotFoundException } from '@nestjs/common';

import { DeleteAvatarUseCase } from './delete-avatar.use-case';

describe('DeleteAvatarUseCase', () => {
  let userRepository: { findById: jest.Mock; save: jest.Mock };
  let storage: { remove: jest.Mock };
  let useCase: DeleteAvatarUseCase;

  beforeEach(() => {
    userRepository = { findById: jest.fn(), save: jest.fn() };
    storage = { remove: jest.fn() };
    useCase = new DeleteAvatarUseCase(userRepository as any, storage as any);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const mockUserWithAvatar = {
    id: 'u1',
    avatarUrl: 'https://example.com/avatars/u1.jpg',
    updateAvatarUrl: jest.fn(),
  };

  const mockUserWithoutAvatar = {
    id: 'u2',
    avatarUrl: null,
    updateAvatarUrl: jest.fn(),
  };

  it('throws NotFound when user does not exist', async () => {
    userRepository.findById.mockResolvedValue(null);
    await expect(useCase.execute('u1')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('clears avatarUrl and removes from storage when avatar exists', async () => {
    userRepository.findById.mockResolvedValue(mockUserWithAvatar);
    storage.remove.mockResolvedValue(undefined);

    await useCase.execute('u1');

    // Should try to remove multiple possible extensions
    expect(storage.remove).toHaveBeenCalledWith('u1');
    expect(storage.remove).toHaveBeenCalledWith('u1.jpg');
    expect(storage.remove).toHaveBeenCalledWith('u1.png');
    expect(storage.remove).toHaveBeenCalledWith('u1.webp');

    expect(mockUserWithAvatar.updateAvatarUrl).toHaveBeenCalledWith(null);
    expect(userRepository.save).toHaveBeenCalledWith(mockUserWithAvatar);
  });

  it('is a no-op when avatar does not exist', async () => {
    userRepository.findById.mockResolvedValue(mockUserWithoutAvatar);

    await useCase.execute('u2');

    expect(storage.remove).not.toHaveBeenCalled();
    expect(mockUserWithoutAvatar.updateAvatarUrl).not.toHaveBeenCalled();
    expect(userRepository.save).not.toHaveBeenCalled();
  });
});
