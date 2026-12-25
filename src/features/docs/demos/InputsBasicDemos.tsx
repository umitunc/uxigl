import React, { useState } from 'react';
import { Download, Mail, Phone, Sparkles } from 'lucide-react';
import {
  Button,
  Checkbox,
  Input,
  PasswordInput,
  Select,
  Textarea,
} from '../../../components/primitives';

const rowStyle: React.CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 8,
};

const REGION_OPTIONS = [
  { value: 'eu-central', label: 'Frankfurt (eu-central-1)', description: '9ms latency', badge: 'Active' },
  { value: 'tr-west', label: 'Istanbul (tr-west-1)', description: '2ms local edge', badge: '2ms' },
  { value: 'us-east', label: 'Virginia (us-east-1)', description: 'Disaster recovery cluster' },
];

const PLAN_OPTIONS = [
  { value: 'pro', label: 'Pro Workspace', badge: 'Team', badgeTone: 'info' as const },
  { value: 'enterprise', label: 'Enterprise', badge: 'SLA', badgeTone: 'success' as const },
  { value: 'starter', label: 'Starter', disabled: false },
];

export const ButtonAtomicDemo: React.FC = () => {
  const [syncOn, setSyncOn] = useState(true);
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="uxu-doc-demo-stack">
      <div style={rowStyle}>
        <Button variant="filled" leadingIcon={<Sparkles size={15} aria-hidden="true" />}>
          Filled
        </Button>
        <Button variant="tonal">Tonal</Button>
        <Button variant="glass">Glass</Button>
        <Button variant="outlined">Outlined</Button>
        <Button variant="ghost">Ghost</Button>
      </div>
      <div style={rowStyle}>
        <Button variant="success" pill>Success</Button>
        <Button variant="warning" pill>Warning</Button>
        <Button variant="danger" pill>Danger</Button>
      </div>
      <div style={rowStyle}>
        <Button variant="glass" toggleable statusDot pressed={syncOn} onToggle={setSyncOn}>
          Sync
        </Button>
        <Button
          variant="tonal"
          collapsible
          expanded={expanded}
          badgeCount={4}
          onExpandChange={setExpanded}
        >
          Filters
        </Button>
        <Button
          variant="filled"
          leadingIcon={<Download size={14} aria-hidden="true" />}
          splitAction
          splitItems={[
            { id: 'xlsx', label: 'Export Excel (.xlsx)' },
            { id: 'csv', label: 'Export CSV (.csv)' },
          ]}
        >
          Export
        </Button>
      </div>
    </div>
  );
};

export const InputAtomicDemo: React.FC = () => {
  const [email, setEmail] = useState('design@truncgil.com');
  const [phone, setPhone] = useState('5324108892');
  const [subdomain, setSubdomain] = useState('studio');

  return (
    <div className="uxu-doc-demo-stack">
      <Input
        label="Work Email"
        type="email"
        value={email}
        onChange={setEmail}
        leadingIcon={<Mail size={15} aria-hidden="true" />}
        clearable
        showCount
        maxLength={64}
      />
      <Input
        label="Phone"
        mask="phone"
        value={phone}
        onChange={setPhone}
        leadingIcon={<Phone size={15} aria-hidden="true" />}
        placeholder="(5XX) XXX XX XX"
      />
      <Input
        label="Workspace URL"
        surface="tonal"
        prefixText="https://"
        suffixText=".uxigl.com"
        value={subdomain}
        onChange={setSubdomain}
      />
    </div>
  );
};

export const PasswordAtomicDemo: React.FC = () => {
  const [password, setPassword] = useState('UxiGL!2026');
  const [confirm, setConfirm] = useState('UxiGL!2026');
  const matches = confirm.length > 0 && confirm === password;

  return (
    <div className="uxu-doc-demo-stack">
      <PasswordInput
        label="Password"
        value={password}
        onChange={setPassword}
        showStrength
        clearable
        placeholder="Enter a strong password"
        helperText="Use 10+ characters with mixed case, digits, and symbols."
      />
      <PasswordInput
        label="Confirm Password"
        value={confirm}
        onChange={setConfirm}
        placeholder="Re-enter password"
        validationState={confirm.length === 0 ? 'default' : matches ? 'success' : 'error'}
        successText="Passwords match."
        errorText="Passwords do not match."
      />
    </div>
  );
};

export const TextareaAtomicDemo: React.FC = () => {
  const [note, setNote] = useState(
    'Quarterly reconciliation invoice with net-30 settlement terms.'
  );

  return (
    <div className="uxu-doc-demo-stack">
      <Textarea
        label="Invoice Note"
        value={note}
        onChange={setNote}
        rows={3}
        maxLength={180}
        showCount
        clearable
        placeholder="Write a brief note…"
        quickTemplates={['Waybill replacement.', 'Withholding applied.']}
      />
    </div>
  );
};

export const SelectAtomicDemo: React.FC = () => {
  const [region, setRegion] = useState('eu-central');
  const [plan, setPlan] = useState('pro');

  return (
    <div className="uxu-doc-demo-stack">
      <Select
        label="Deployment Region"
        value={region}
        onChange={setRegion}
        options={REGION_OPTIONS}
        searchable
        searchPlaceholder="Search regions…"
      />
      <Select
        label="Subscription Plan"
        surface="tonal"
        value={plan}
        onChange={setPlan}
        options={PLAN_OPTIONS}
        searchable={false}
        clearable
      />
    </div>
  );
};

export const CheckboxAtomicDemo: React.FC = () => {
  const [terms, setTerms] = useState(true);
  const [selectAll, setSelectAll] = useState(false);
  const [digest, setDigest] = useState(true);

  return (
    <div className="uxu-doc-demo-stack">
      <Checkbox
        label="Accept Terms & Privacy Policy"
        description="Required to create a workspace account."
        value={terms}
        onChange={setTerms}
        tone="primary"
      />
      <Checkbox
        label="Selected Records (3 of 12)"
        description="Supports indeterminate mixed state."
        value={selectAll}
        indeterminate={!selectAll}
        onChange={setSelectAll}
        tone="info"
      />
      <Checkbox
        label="Weekly Summary Digest"
        description="Apple HIG capsule presentation."
        variant="capsule"
        value={digest}
        onChange={setDigest}
        tone="success"
      />
    </div>
  );
};
