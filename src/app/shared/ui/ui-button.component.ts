import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-ui-button',
  templateUrl: './ui-button.component.html',
  styleUrls: ['./ui-button.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiButtonComponent {
  @Input() label = 'Submit';
  @Input() loading = false;
  @Input() loadingLabel = 'Loading...';
  @Input() disabled = false;
  @Input() type: 'button' | 'submit' = 'button';
}
