import { describe, expect, it, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';
import { RoadmapBoard } from './roadmap-board';
import { RoadmapService } from './roadmap.service';
import { RoadmapData } from './roadmap.models';

const ROADMAP: RoadmapData = {
  items: [
    {
      title: 'Active work',
      description: 'In **progress**',
      status: 'in-progress',
      priority: 'high',
      category: 'Feature',
      timeline: 'Short-Term',
    },
    {
      title: 'Planned work',
      description: 'Coming soon',
      status: 'todo',
      priority: 'medium',
      category: 'Backend',
    },
    {
      title: 'Shipped work',
      description: 'Done',
      status: 'done',
      priority: 'low',
      category: 'Design',
    },
  ],
};

describe('RoadmapBoard', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoadmapBoard],
      providers: [{ provide: RoadmapService, useValue: { fetchRoadmap: () => of(ROADMAP) } }],
    }).compileComponents();
  });

  it('filters the board and announces the selected status', async () => {
    const fixture = TestBed.createComponent(RoadmapBoard);
    await fixture.whenStable();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const filters = element.querySelectorAll<HTMLButtonElement>('.status-filter');
    expect(element.querySelectorAll('.roadmap-item')).toHaveLength(1);
    expect(element.querySelector('.roadmap-item')?.textContent).toContain('Active work');

    filters[1].click();
    fixture.detectChanges();
    expect(filters[1].getAttribute('aria-pressed')).toBe('true');
    expect(element.querySelector('.roadmap-item')?.textContent).toContain('Planned work');

    filters[2].click();
    fixture.detectChanges();
    expect(element.querySelector('.roadmap-item')?.textContent).toContain('Shipped work');
  });

  it('renders inline markdown in descriptions', async () => {
    const fixture = TestBed.createComponent(RoadmapBoard);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(
      (fixture.nativeElement as HTMLElement).querySelector('.roadmap-item strong')?.textContent,
    ).toBe('progress');
  });

  it('shows the error state when loading fails', async () => {
    TestBed.overrideProvider(RoadmapService, {
      useValue: {
        fetchRoadmap: () =>
          throwError(() => new Error('GitHub unavailable')) as Observable<RoadmapData>,
      },
    });
    await TestBed.compileComponents();

    const fixture = TestBed.createComponent(RoadmapBoard);
    await fixture.whenStable();
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'The project board could not be loaded.',
    );
  });
});
