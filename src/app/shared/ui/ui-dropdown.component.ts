import { ChangeDetectionStrategy, Component, ElementRef, EventEmitter, HostListener, Input, Output, inject } from '@angular/core';
import { UiDropdownOption } from './ui-dropdown.types';

let dropdownId = 0;

@Component({
  selector: 'app-ui-dropdown',
  templateUrl: './ui-dropdown.component.html',
  styleUrls: ['./ui-dropdown.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.full-width]': 'fullWidth'
  }
})
export class UiDropdownComponent {
  private readonly elementRef = inject(ElementRef<HTMLElement>);

  @Input() label = '';
  @Input() value = '';
  @Input() options: UiDropdownOption[] = [];
  @Input() fullWidth = false;
  @Input() disabled = false;
  @Input() id = `ui-dropdown-${++dropdownId}`;
  @Output() readonly valueChange = new EventEmitter<string>();
  open = false;
  focusedIndex = 0;

  get selectedLabel(): string {
    return this.options.find((option) => option.value === this.value)?.label ?? 'Select';
  }

  get selectedOption(): UiDropdownOption | undefined {
    return this.options.find((option) => option.value === this.value);
  }

  toggleOpen(): void {
    if (this.disabled) {
      return;
    }
    this.open = !this.open;
    if (this.open) {
      const selectedIndex = this.options.findIndex((option) => option.value === this.value);
      this.focusedIndex = selectedIndex >= 0 ? selectedIndex : 0;
    }
  }

  selectValue(value: string): void {
    if (this.disabled) {
      return;
    }
    this.valueChange.emit(value);
    this.open = false;
  }

  setFocusedIndex(index: number): void {
    this.focusedIndex = index;
  }

  onTriggerKeydown(event: KeyboardEvent): void {
    if (this.disabled) {
      return;
    }

    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!this.open) {
        this.open = true;
      }
      return;
    }

    if (event.key === 'Escape') {
      this.open = false;
    }
  }

  onListKeydown(event: KeyboardEvent): void {
    if (!this.open) {
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.focusedIndex = (this.focusedIndex + 1) % this.options.length;
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.focusedIndex = (this.focusedIndex - 1 + this.options.length) % this.options.length;
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.selectValue(this.options[this.focusedIndex]?.value ?? this.value);
        break;
      case 'Escape':
      case 'Tab':
        this.open = false;
        break;
      default:
        break;
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as Node;
    if (this.open && !this.elementRef.nativeElement.contains(target)) {
      this.open = false;
    }
  }

  onOptionIconError(event: Event): void {
    const target = event.target as HTMLImageElement | null;
    if (!target) return;
    target.style.display = 'none';
  }
}
