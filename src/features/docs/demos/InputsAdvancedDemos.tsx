import React, { useState } from 'react';
import { Sun, Volume2 } from 'lucide-react';
import {
  CurrencyInput,
  DateTimePickerInput,
  FileUploadDropzone,
  MultiSelectTagInput,
  Slider,
  Switch,
  type CurrencyCode,
  type UploadedFileItem,
} from '../../../components/primitives';

export const SwitchAtomicDemo: React.FC = () => {
  const [glassMode, setGlassMode] = useState(true);
  const [autoSave, setAutoSave] = useState(true);
  const [maintenance, setMaintenance] = useState(false);

  return (
    <div className="uxu-doc-demo-stack">
      <Switch
        label="Adaptive Liquid Glass"
        description="Enables hardware-accelerated blur surfaces."
        value={glassMode}
        onChange={setGlassMode}
        tone="primary"
      />
      <Switch
        label="Auto-Save Drafts"
        description="Syncs changes every 10 seconds."
        value={autoSave}
        onChange={setAutoSave}
        tone="success"
      />
      <Switch
        label="Read-Only Maintenance"
        description="Temporarily locks editing for all members."
        value={maintenance}
        onChange={setMaintenance}
        disabled
      />
    </div>
  );
};

export const SliderAtomicDemo: React.FC = () => {
  const [brightness, setBrightness] = useState(75);
  const [volume, setVolume] = useState(40);

  return (
    <div className="uxu-doc-demo-stack">
      <Slider
        label="Display Brightness"
        value={brightness}
        onChange={setBrightness}
        min={0}
        max={100}
        step={5}
        showTicks
        valueSuffix="%"
        leadingIcon={<Sun size={15} aria-hidden="true" />}
      />
      <Slider
        label="System Volume"
        value={volume}
        onChange={setVolume}
        min={0}
        max={100}
        step={10}
        tone="info"
        valueSuffix="%"
        leadingIcon={<Volume2 size={15} aria-hidden="true" />}
      />
    </div>
  );
};

export const CurrencyAtomicDemo: React.FC = () => {
  const [amount, setAmount] = useState<number>(148500);
  const [currency, setCurrency] = useState<CurrencyCode>('TRY');

  return (
    <div className="uxu-doc-demo-stack">
      <CurrencyInput
        label="Invoice Amount"
        value={amount}
        onChange={setAmount}
        currency={currency}
        onCurrencyChange={setCurrency}
        vatRate={20}
        showVatBreakdown
        helperText="Live VAT calculation updates as you type."
      />
    </div>
  );
};

export const DatePickerAtomicDemo: React.FC = () => {
  const [date, setDate] = useState('2026-11-15');
  const [time, setTime] = useState('14:30');

  return (
    <div className="uxu-doc-demo-stack">
      <DateTimePickerInput
        label="Due Date & Time"
        dateValue={date}
        timeValue={time}
        onDateChange={setDate}
        onTimeChange={setTime}
        includeTime
        showPresets
        helperText="Use quick chips to jump 15 or 30 days ahead."
      />
    </div>
  );
};

export const TagsAtomicDemo: React.FC = () => {
  const [tags, setTags] = useState<string[]>([
    'e-Invoice',
    'SOC2-Type-II',
    'Priority SLA',
  ]);

  return (
    <div className="uxu-doc-demo-stack">
      <MultiSelectTagInput
        label="Account Tags"
        tags={tags}
        onChange={setTags}
        maxTags={8}
        placeholder="Type a tag and press Enter…"
        suggestions={['ISO-27001', 'VIP', 'VAT Exempt', 'Enterprise']}
      />
    </div>
  );
};

export const DropzoneAtomicDemo: React.FC = () => {
  const [files, setFiles] = useState<UploadedFileItem[]>([
    {
      id: 'doc-1',
      name: 'Invoice_Envelope_2026.xml',
      sizeKb: 312,
      type: 'xml',
      progress: 100,
      status: 'completed',
    },
    {
      id: 'doc-2',
      name: 'Master_SLA_Agreement.pdf',
      sizeKb: 1420,
      type: 'pdf',
      progress: 100,
      status: 'completed',
    },
  ]);

  return (
    <div className="uxu-doc-demo-stack">
      <FileUploadDropzone
        label="Attachments"
        files={files}
        onChange={setFiles}
        acceptLabel="PDF, UBL-TR XML, PNG, XLSX"
        maxSizeMb={25}
      />
    </div>
  );
};
