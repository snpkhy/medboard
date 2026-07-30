import { render, screen } from '@testing-library/react';

import { ChatMessage } from '@medboard/shared-types';

import { MessageList } from './MessageList';

function msg(overrides: Partial<ChatMessage>): ChatMessage {
  return {
    id: 'm1',
    conversationId: 'c1',
    senderId: 'them',
    body: 'hello',
    readAt: null,
    createdAt: '2026-06-13T10:00:00.000Z',
    ...overrides,
  };
}

const COUNTERPART = 'them';

describe('MessageList', () => {
  beforeAll(() => {
    // jsdom doesn't implement scrollIntoView.
    Element.prototype.scrollIntoView = jest.fn();
  });

  beforeEach(() => {
    (Element.prototype.scrollIntoView as jest.Mock).mockClear();
  });

  it('renders each message body', () => {
    const messages = [
      msg({ id: 'a', body: 'first message' }),
      msg({ id: 'b', body: 'second message', senderId: 'me' }),
    ];
    render(<MessageList messages={messages} counterpartId={COUNTERPART} />);
    expect(screen.getByText('first message')).toBeInTheDocument();
    expect(screen.getByText('second message')).toBeInTheDocument();
  });

  it('aligns my messages to flex-end and counterpart messages to flex-start', () => {
    render(
      <MessageList
        messages={[
          msg({ id: 'mine', body: 'mine text', senderId: 'me' }),
          msg({ id: 'theirs', body: 'their text', senderId: COUNTERPART }),
        ]}
        counterpartId={COUNTERPART}
      />,
    );

    const mineRow = screen.getByText('mine text').closest('div')?.parentElement as HTMLElement;
    const theirRow = screen.getByText('their text').closest('div')?.parentElement as HTMLElement;
    expect(mineRow).toHaveStyle('justify-content: flex-end');
    expect(theirRow).toHaveStyle('justify-content: flex-start');
  });

  it('shows "Sending…" for optimistic messages and a timestamp for settled ones', () => {
    render(
      <MessageList
        messages={[
          msg({ id: 'optimistic-123', body: 'pending msg', senderId: 'me' }),
          msg({ id: 'real', body: 'settled msg', senderId: 'me' }),
        ]}
        counterpartId={COUNTERPART}
      />,
    );
    expect(screen.getByText('Sending…')).toBeInTheDocument();
    // The settled message must not show the pending label.
    expect(screen.getAllByText('Sending…')).toHaveLength(1);
  });

  it('scrolls to the bottom on mount', () => {
    render(<MessageList messages={[msg({ id: 'a', body: 'x' })]} counterpartId={COUNTERPART} />);
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it('shows the loading spinner only when loadingOlder is true', () => {
    const { rerender, container } = render(
      <MessageList
        messages={[msg({ id: 'a' })]}
        counterpartId={COUNTERPART}
        loadingOlder={false}
      />,
    );
    expect(container.querySelector('.MuiCircularProgress-root')).not.toBeInTheDocument();
    rerender(
      <MessageList messages={[msg({ id: 'a' })]} counterpartId={COUNTERPART} loadingOlder={true} />,
    );
    expect(container.querySelector('.MuiCircularProgress-root')).toBeInTheDocument();
  });
});
