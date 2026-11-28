import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

let checkboxId = 0;

@Component({
  selector: 'app-ui-checkbox',
  templateUrl: './ui-checkbox.component.html',
  styleUrls: ['./ui-checkbox.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiCheckboxComponent {
  @Input() label = '';
  @Input() checked = false;
  @Input() disabled = false;
  @Input() id = `ui-checkbox-${++checkboxId}`;
  @Output() readonly checkedChange = new EventEmitter<boolean>();

  onChange(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.checkedChange.emit(!!target?.checked);
  }
}
