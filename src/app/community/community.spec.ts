import { describe, expect, it, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { Community } from './community';
import { RCLONE_MANAGER_REPO } from '../shared/github/repos';

const CONTRIBUTORS_URL = `https://api.github.com/repos/${RCLONE_MANAGER_REPO}/contributors`;

describe('Community', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Community] }).compileComponents();
  });

  it('renders contributors from GitHub', async () => {
    const fixture = TestBed.createComponent(Community);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);

    http.expectOne(CONTRIBUTORS_URL).flush([
      {
        login: 'octocat',
        avatar_url: 'https://example.com/avatar.png',
        html_url: 'https://github.com/octocat',
        contributions: 42,
      },
    ]);

    await fixture.whenStable();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('octocat');
    expect(element.textContent).toContain('42 commits');
    expect(element.querySelector('.badge')?.textContent).toContain('1 People');
    http.verify();
  });

  it('shows an empty state when there are no contributors', async () => {
    const fixture = TestBed.createComponent(Community);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);

    http.expectOne(CONTRIBUTORS_URL).flush([]);

    await fixture.whenStable();
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'No contributors found.',
    );
  });
});
