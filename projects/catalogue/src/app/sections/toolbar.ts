import { Component, input } from '@angular/core';
import { CATALOGUE_STYLES } from '../catalogue-styles';
import {
  BxButton,
  BxIconButton,
  BxInput,
  BxSelect,
  BxToggle,
  BxToolbar,
  BxToolbarGroup,
  BxToolbarOverflow,
} from '@voidbrain/bricks/components';

@Component({
  selector: 'cat-toolbar-section',
  imports: [
    BxButton,
    BxInput,
    BxSelect,
    BxToolbar,
    BxToolbarGroup,
    BxToolbarOverflow,
    BxToggle,
    BxIconButton,
  ],
  styles: [':host { display: contents; }', CATALOGUE_STYLES],
  template: `
  <h3>Toolbar</h3>
  <!-- F-051-T01: groups on one row apart by a separator; a group moves whole to the next line when out of room. -->
  <bx-toolbar [label]="'Workshop toolbar (' + key() + ')'" data-testid="toolbar-demo">
    <bx-toolbar-group label="Views">
      @for (view of workshopViews; track view.icon) {
        <bx-icon-button [icon]="view.icon" [label]="view.label" size="sm" kind="toggle" [on]="view.icon === 'graph'" />
      }
    </bx-toolbar-group>
    <bx-toolbar-group label="Show">
      <bx-icon-button icon="collapse-all" label="Collapse all" size="sm" />
      <bx-icon-button icon="expand-all" label="Expand all" size="sm" />
      <bx-toggle>Show done</bx-toggle>
    </bx-toolbar-group>
    <bx-toolbar-group label="Filters">
      <label>Zoom <bx-select [options]="toolbarZoom" /></label>
      <label>Find <bx-input placeholder="Relay name" /></label>
    </bx-toolbar-group>
    <bx-toolbar-group label="Actions">
      <bx-button size="sm">Commit</bx-button>
    </bx-toolbar-group>
  </bx-toolbar>

  <h4>Overflow (F-006-T22)</h4>
  <!-- F-006-T22: a phone row keeps Find, Zoom and ⋯; the rest sits behind ⋯. -->
  <bx-toolbar [label]="'River toolbar (' + key() + ')'" data-testid="toolbar-overflow">
    <bx-toolbar-group label="Find">
      <bx-icon-button icon="search" label="Find a step" size="sm" />
    </bx-toolbar-group>
    <bx-toolbar-group label="Zoom">
      <label>Zoom <bx-select [options]="toolbarZoom" /></label>
    </bx-toolbar-group>
    <bx-toolbar-overflow label="More tools">
      <bx-button size="sm">Stack all</bx-button>
      <bx-toggle>Lines</bx-toggle>
      <bx-button size="sm">+ Queue</bx-button>
    </bx-toolbar-overflow>
  </bx-toolbar>
  `,
})
export class CatToolbarSection {
  readonly key = input.required<string>();
  protected readonly toolbarZoom = [
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
  ];
  protected readonly workshopViews = [
    { icon: 'graph', label: 'Graph' },
    { icon: 'tree', label: 'Tree' },
    { icon: 'kanban', label: 'Kanban' },
    { icon: 'treemap', label: 'Treemap' },
    { icon: 'list', label: 'List' },
    { icon: 'timeline', label: 'Timeline' },
  ];
}
