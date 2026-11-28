import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

let toggleId = 0;

@Component({
  selector: 'app-ui-toggle',
  templateUrl: './ui-toggle.component.html',
  styleUrls: ['./ui-toggle.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiToggleComponent {
  @Input() label = '';
  @Input() checked = false;
  @Input() disabled = false;
  @Input() id = `ui-toggle-${++toggleId}`;
  @Output() readonly checkedChange = new EventEmitter<boolean>();

  onChange(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.checkedChange.emit(!!target?.checked);
  }
}
