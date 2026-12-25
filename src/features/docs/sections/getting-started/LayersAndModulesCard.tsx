import React from 'react';
import { Card } from '../../../../components/composites';

export interface LayersAndModulesCardProps {
  isTR: boolean;
}

export const LayersAndModulesCard: React.FC<LayersAndModulesCardProps> = ({
  isTR,
}) => (
  <Card
    variant="tonal"
    padding="md"
    title={isTR ? 'Katmanlar & Modül Yapısı' : 'Architecture Layers'}
    subtitle="Contracts → Tokens & Services → Primitives → Composites"
  >
    <div id="doc-sec-solid" className="uxu-props-table-scroll">
      <table className="uxu-props-table">
        <thead>
          <tr>
            <th>{isTR ? 'Katman' : 'Layer'}</th>
            <th>{isTR ? 'Dizin' : 'Directory'}</th>
            <th>{isTR ? 'Sorumluluk' : 'Responsibility'}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code className="uxu-prop-name">Contracts</code></td>
            <td><code>src/core/contracts/*</code></td>
            <td>{isTR ? 'Tema, navigasyon, bildirim ve bileşen tipleri.' : 'TypeScript contracts for theme, nav, and components.'}</td>
          </tr>
          <tr>
            <td><code className="uxu-prop-name">Tokens &amp; Services</code></td>
            <td><code>src/core/tokens/*, services/*</code></td>
            <td>{isTR ? 'Paletler, fontlar, CSS motoru ve routing.' : 'Palettes, fonts, CSS engine, and routing.'}</td>
          </tr>
          <tr>
            <td><code className="uxu-prop-name">Primitives</code></td>
            <td><code>src/components/primitives/*</code></td>
            <td>{isTR ? 'Button, Input, Select, Switch, Badge vb. atomlar.' : 'Atomic form controls, badges, chips, and icons.'}</td>
          </tr>
          <tr>
            <td><code className="uxu-prop-name">Composites</code></td>
            <td><code>src/components/composites/*</code></td>
            <td>{isTR ? 'Card, Modal, Sidebar, DataTable, SheetGL, FileManGL.' : 'Cards, modals, shell, DataTable, SheetGL, FileManGL.'}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </Card>
);
