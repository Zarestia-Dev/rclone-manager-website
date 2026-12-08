import {
  ChangeDetectionStrategy,
  Component,
  PendingTasks,
  Type,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { Navbar } from './layout/navbar/navbar';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar, NgComponentOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  private readonly pendingTasks = inject(PendingTasks);

  protected readonly loaded = signal(false);
  protected readonly footerComponent = signal<Type<unknown> | null>(null);
  private footerRequested = false;

  constructor() {
    afterNextRender(() => this.loaded.set(true));
  }

  protected loadFooter(): void {
    if (this.footerRequested) return;
    this.footerRequested = true;
    this.pendingTasks.run(async () => {
      const { Footer } = await import('./layout/footer/footer');
      this.footerComponent.set(Footer);
    });
  }
}
