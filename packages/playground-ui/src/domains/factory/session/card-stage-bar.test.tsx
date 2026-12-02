// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CardStageBar } from './card-stage-bar';
import type { CardStagePhase } from './card-stage-bar';
import { TooltipProvider } from '@/ds/components/Tooltip';

afterEach(cleanup);

const drafting: CardStagePhase = {
  id: 'drafting',
  name: 'Drafting',
  description: 'Parks it until someone moves it on',
};
const writing: CardStagePhase = { id: 'writing', name: 'Writing' };
const proofing: CardStagePhase = {
  id: 'proofing',
  name: 'Proofing',
  description: 'Factory works on it in the Proofing session',
};
const shelved: CardStagePhase = { id: 'shelved', name: 'Shelved', description: 'Stops all work on this card' };

function renderBar(onMove = vi.fn()) {
  render(
    <TooltipProvider>
      <CardStageBar
        current={writing}
        track={[drafting, writing, proofing]}
        stop={[shelved]}
        previous={drafting}
        next={proofing}
        onMove={onMove}
      />
    </TooltipProvider>,
  );
  return onMove;
}

describe('CardStageBar', () => {
  it('asks before moving the card to the next phase', async () => {
    const user = userEvent.setup();
    const onMove = renderBar();

    await user.click(screen.getByRole('button', { name: 'Move to Proofing' }));

    const dialog = await screen.findByRole('alertdialog');
    expect(within(dialog).getByRole('heading', { name: 'Move from Writing to Proofing?' })).toBeDefined();
    expect(within(dialog).getByText('Factory works on it in the Proofing session')).toBeDefined();
    expect(onMove).not.toHaveBeenCalled();

    await user.click(within(dialog).getByRole('button', { name: 'Move to Proofing' }));

    expect(onMove).toHaveBeenCalledExactlyOnceWith('proofing');
  });

  it('leaves the card where it is when the move back is cancelled', async () => {
    const user = userEvent.setup();
    const onMove = renderBar();

    await user.click(screen.getByRole('button', { name: 'Move back to Drafting' }));
    const dialog = await screen.findByRole('alertdialog');
    expect(within(dialog).getByRole('heading', { name: 'Move from Writing to Drafting?' })).toBeDefined();

    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));

    expect(onMove).not.toHaveBeenCalled();
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('asks before moving the card to a phase picked from the menu', async () => {
    const user = userEvent.setup();
    const onMove = renderBar();

    await user.click(screen.getByRole('button', { name: 'Change stage from Writing' }));
    await user.click(await screen.findByRole('menuitemradio', { name: 'Move to Shelved' }));

    const dialog = await screen.findByRole('alertdialog');
    expect(within(dialog).getByText('Stops all work on this card')).toBeDefined();
    expect(onMove).not.toHaveBeenCalled();

    await user.click(within(dialog).getByRole('button', { name: 'Move to Shelved' }));

    expect(onMove).toHaveBeenCalledExactlyOnceWith('shelved');
  });
});
