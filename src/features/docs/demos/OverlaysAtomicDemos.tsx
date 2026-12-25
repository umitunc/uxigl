import React, { useState } from 'react';
import { Bell, Command, Home, Info, Palette, Settings, Sparkles } from 'lucide-react';
import { Alert, Button, Popover, Tooltip } from '../../../components/primitives';
import {
  CommandPalette,
  Drawer,
  Modal,
  SegmentedControl,
  type DrawerPlacement,
} from '../../../components/composites';
import { useOptionalToast } from '../../../providers/ToastProvider';

export const ModalAtomicDemo: React.FC = () => {
  const [open, setOpen] = useState(false);
  return (
    <div className="uxu-doc-demo-stack" style={{ alignItems: 'center' }}>
      <Button variant="filled" onClick={() => setOpen(true)}>
        Open Modal
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        variant="glass"
        size="sm"
        title="Publish changes?"
        subtitle="Version 2.4 will deploy to production."
        closeOnBackdrop
        closeOnEscape
        footer={
          <>
            <Button variant="outlined" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="filled" size="sm" onClick={() => setOpen(false)}>Publish</Button>
          </>
        }
      >
        <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.5, color: 'var(--uxu-text-secondary)' }}>
          All checks passed. Users will receive updated tokens on next reload.
        </p>
      </Modal>
    </div>
  );
};

export const DrawerAtomicDemo: React.FC = () => {
  const [placement, setPlacement] = useState<DrawerPlacement>('right');
  const [open, setOpen] = useState(false);
  return (
    <div className="uxu-doc-demo-stack" style={{ alignItems: 'center' }}>
      <SegmentedControl<DrawerPlacement>
        value={placement}
        onChange={setPlacement}
        aria-label="Drawer placement"
        options={[
          { value: 'left', label: 'Left' },
          { value: 'right', label: 'Right' },
          { value: 'bottom', label: 'Bottom' },
        ]}
      />
      <Button variant="tonal" onClick={() => setOpen(true)}>
        Open {placement} Drawer
      </Button>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        placement={placement}
        size="sm"
        title="Inspector Panel"
        subtitle={`placement="${placement}"`}
        footer={<Button variant="filled" size="sm" onClick={() => setOpen(false)}>Done</Button>}
      >
        <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.5, color: 'var(--uxu-text-secondary)' }}>
          Slide-over surface with Escape dismissal and sticky footer actions.
        </p>
      </Drawer>
    </div>
  );
};

export const PopoverAtomicDemo: React.FC = () => {
  const [open, setOpen] = useState(false);
  return (
    <div className="uxu-doc-demo-stack" style={{ alignItems: 'center' }}>
      <Popover
        open={open}
        onOpenChange={setOpen}
        placement="bottom"
        variant="glass"
        size="sm"
        showCloseButton
        title="Workspace Preferences"
        subtitle="Quick appearance controls"
        icon={<Settings size={15} aria-hidden="true" />}
        trigger={<Button variant="tonal">Toggle Popover</Button>}
        content={
          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--uxu-text-secondary)' }}>
            Anchored to the trigger with click-outside and Escape handling.
          </p>
        }
        footer={
          <Button variant="filled" size="sm" onClick={() => setOpen(false)}>
            Apply
          </Button>
        }
      />
    </div>
  );
};

export const TooltipAtomicDemo: React.FC = () => (
  <div className="uxu-doc-demo-stack" style={{ alignItems: 'center' }}>
    <Tooltip
      placement="top"
      variant="glass"
      title="Quick Search"
      shortcut="⌘K"
      content="Jump to any component, token, or demo."
    >
      <Button variant="outlined" leadingIcon={<Info size={15} aria-hidden="true" />}>
        Hover or focus me
      </Button>
    </Tooltip>
  </div>
);

export const CommandAtomicDemo: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [lastAction, setLastAction] = useState<string>('None yet');
  return (
    <div className="uxu-doc-demo-stack" style={{ alignItems: 'center' }}>
      <Button
        variant="tonal"
        leadingIcon={<Command size={15} aria-hidden="true" />}
        onClick={() => setOpen(true)}
      >
        Open Command Palette
      </Button>
      <span style={{ fontSize: '0.82rem', color: 'var(--uxu-text-secondary)' }}>
        Last command: <strong style={{ color: 'var(--uxu-text-primary)' }}>{lastAction}</strong>
      </span>
      <CommandPalette
        open={open}
        onClose={() => setOpen(false)}
        placeholder="Search commands..."
        actions={[
          { id: 'home', title: 'Go to Overview', category: 'Navigation', icon: <Home size={15} aria-hidden="true" />, shortcut: 'G O', onSelect: () => setLastAction('Go to Overview') },
          { id: 'theme', title: 'Toggle Theme', category: 'Appearance', icon: <Palette size={15} aria-hidden="true" />, shortcut: 'T', onSelect: () => setLastAction('Toggle Theme') },
          { id: 'ai', title: 'Generate Tokens', category: 'Tools', icon: <Sparkles size={15} aria-hidden="true" />, onSelect: () => setLastAction('Generate Tokens') },
        ]}
      />
    </div>
  );
};

export const AlertAtomicDemo: React.FC = () => {
  const [tone, setTone] = useState<'info' | 'success' | 'warning' | 'danger'>('info');
  return (
    <div className="uxu-doc-demo-stack">
      <SegmentedControl<'info' | 'success' | 'warning' | 'danger'>
        value={tone}
        onChange={setTone}
        fullWidth
        aria-label="Alert tone"
        options={[
          { value: 'info', label: 'Info' },
          { value: 'success', label: 'Success' },
          { value: 'warning', label: 'Warning' },
          { value: 'danger', label: 'Danger' },
        ]}
      />
      <Alert
        tone={tone}
        variant="tonal"
        title={`Status: ${tone}`}
        description="Inline semantic feedback that adapts cleanly to Light and Dark themes."
      />
    </div>
  );
};

export const ToastAtomicDemo: React.FC = () => {
  const toast = useOptionalToast();
  const [lastTone, setLastTone] = useState<string | null>(null);

  const trigger = (tone: 'success' | 'info' | 'warning' | 'danger', title: string) => {
    setLastTone(title);
    toast?.notify({
      title,
      description: 'Triggered via useToast().notify()',
      tone,
      durationMs: 2800,
    });
  };

  return (
    <div className="uxu-doc-demo-stack" style={{ alignItems: 'center' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
        <Button size="sm" variant="filled" leadingIcon={<Bell size={14} aria-hidden="true" />} onClick={() => trigger('success', 'Changes saved')}>
          Success Toast
        </Button>
        <Button size="sm" variant="tonal" onClick={() => trigger('info', 'Sync scheduled')}>
          Info Toast
        </Button>
        <Button size="sm" variant="outlined" onClick={() => trigger('warning', 'Rate limit near')}>
          Warning Toast
        </Button>
      </div>
      {lastTone && (
        <span style={{ fontSize: '0.8rem', color: 'var(--uxu-text-secondary)' }}>
          {toast ? 'Dispatched:' : 'Preview (wrap app in ToastProvider):'}{' '}
          <strong style={{ color: 'var(--uxu-text-primary)' }}>{lastTone}</strong>
        </span>
      )}
    </div>
  );
};
