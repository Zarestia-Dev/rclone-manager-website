import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Community } from './community';
import { RCLONE_MANAGER_REPO_ID } from '../shared/github/repos';

const CONTRIBUTORS_URL = `https://api.github.com/repositories/${RCLONE_MANAGER_REPO_ID}/contributors`;
const CONTRIBUTORS = [
  {
    login: 'octocat',
    avatar_url: 'https://example.com/avatar.png',
    html_url: 'https://github.com/octocat',
    contributions: 42,
  },
];

describe('Community', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Community],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('shows placeholders before revealing contributors from GitHub', async () => {
    const fixture = TestBed.createComponent(Community);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.placeholders')).not.toBeNull();
    expect(element.querySelector('.resource-list a')).not.toBeNull();
    TestBed.inject(HttpTestingController).expectOne(CONTRIBUTORS_URL).flush(CONTRIBUTORS);

    await fixture.whenStable();
    fixture.detectChanges();

    expect(element.querySelector('.placeholders')).toBeNull();
    expect(element.querySelector('.reveal-contributors')?.textContent).toContain('octocat');
    expect(element.textContent).toContain('42 contributions');
    expect(element.querySelector('.contributor-card')?.getAttribute('target')).toBe('_blank');
    expect(element.querySelector('a[href="/docs/troubleshooting"]')?.hasAttribute('target')).toBe(
      false,
    );
  });

  it('keeps the list without replaying its reveal when revisiting the page', async () => {
    const fixture = TestBed.createComponent(Community);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(CONTRIBUTORS_URL).flush(CONTRIBUTORS);
    await fixture.whenStable();
    fixture.destroy();

    const returned = TestBed.createComponent(Community);
    returned.detectChanges();

    const element = returned.nativeElement as HTMLElement;
    expect(element.querySelector('.contributor-card')?.textContent).toContain('octocat');
    expect(element.querySelector('.placeholders, .reveal-contributors')).toBeNull();
    http.expectNone(CONTRIBUTORS_URL);
  });

  it('keeps a pending request alive after leaving the page', async () => {
    const fixture = TestBed.createComponent(Community);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    const request = http.expectOne(CONTRIBUTORS_URL);
    fixture.destroy();
    request.flush(CONTRIBUTORS);

    const returned = TestBed.createComponent(Community);
    await returned.whenStable();
    returned.detectChanges();

    const element = returned.nativeElement as HTMLElement;
    expect(element.querySelector('.reveal-contributors')?.textContent).toContain('octocat');
    http.expectNone(CONTRIBUTORS_URL);
  });

  it('offers a retry when GitHub fails', async () => {
    const fixture = TestBed.createComponent(Community);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(CONTRIBUTORS_URL).flush(null, { status: 503, statusText: 'Unavailable' });
    await fixture.whenStable();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.directory-state')?.textContent).toContain('unavailable');
    element.querySelector<HTMLButtonElement>('.directory-state button')?.click();
    fixture.detectChanges();
    expect(element.querySelector('.placeholders')).not.toBeNull();
    http.expectOne(CONTRIBUTORS_URL).flush(CONTRIBUTORS);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(element.querySelector('.reveal-contributors')?.textContent).toContain('octocat');
  });

  it('shows an empty state when there are no contributors', async () => {
    const fixture = TestBed.createComponent(Community);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);

    http.expectOne(CONTRIBUTORS_URL).flush([]);

    await fixture.whenStable();
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('No contributors found.');
  });
});
