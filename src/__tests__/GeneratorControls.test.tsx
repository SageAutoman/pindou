import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GeneratorControls } from '../components/GeneratorControls';
import type { GenerationSettings } from '../domain/project';

it('disables generation until an image is loaded', () => {
  render(
    <GeneratorControls
      settings={{ targetWidth: 48, targetHeight: 48, maxColors: 12, paletteBrand: 'Perler' }}
      disabled={true}
      onChange={() => undefined}
      onGenerate={() => undefined}
    />
  );

  expect(screen.getByRole('button', { name: '生成图纸' })).toBeDisabled();
});

it('emits updated bead width settings', async () => {
  const user = userEvent.setup();

  function Harness() {
    const [settings, setSettings] = useState<GenerationSettings>({
      targetWidth: 48,
      targetHeight: 48,
      maxColors: 12,
      paletteBrand: 'Perler'
    });
    return <GeneratorControls settings={settings} disabled={false} onChange={setSettings} onGenerate={() => undefined} />;
  }

  render(<Harness />);

  const widthInput = screen.getByLabelText('宽度（豆）');
  await user.clear(widthInput);
  await user.type(widthInput, '32');

  expect(widthInput).toHaveValue(32);
});
