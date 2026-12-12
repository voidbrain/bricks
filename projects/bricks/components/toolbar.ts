import { Component, input } from '@angular/core';

/** F-051-T01: a toolbar of groups of controls. */
@Component({
  selector: 'bx-toolbar',
  template: `<ng-content />`,
})
export class BxToolbar {
  readonly label = input.required<string>();
}

/** F-051-T01: a group of controls in a `bx-toolbar`. */
@Component({
  selector: 'bx-toolbar-group',
  template: `<ng-content />`,
})
export class BxToolbarGroup {
  readonly label = input('');
}
