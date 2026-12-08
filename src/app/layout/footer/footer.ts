import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { NAV_LINKS, PROJECT_LINKS } from '../../shared/navigation';

@Component({
  selector: 'app-footer',
  imports: [MatIconModule, RouterLink, RouterLinkActive],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Footer {
  protected readonly currentYear = new Date().getFullYear();
  protected readonly navLinks = NAV_LINKS.filter((link) => link.path);
  protected readonly projectLinks = PROJECT_LINKS;
}
